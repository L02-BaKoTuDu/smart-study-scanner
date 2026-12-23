import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NodeSqlDatabase } from '../support/NodeSqlDatabase';
import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { SqliteLibrary } from '../../src/features/library/data/SqliteLibrary';
import { SqliteOcrWork } from '../../src/features/library/data/SqliteOcrWork';
import { SearchDocuments } from '../../src/features/search/domain/SearchDocuments';
import { emptyCriteria, dateBounds, dayStart, nextDayStart } from '../../src/features/search/domain/SearchCriteria';
import { buildSnippet } from '../../src/features/search/domain/BuildSnippet';
import { matchExpression, queryTerms } from '../../src/core/text/searchQuery';
import { foldText } from '../../src/core/text/foldText';

const id = (n: number) => `50000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ids = (() => { let n = 0; return { next: () => id(++n) }; })();

async function setup(file?: string) {
  const database = new NodeSqlDatabase(file), writes = new WriteCoordinator();
  expect((await migrateDatabase(database, writes)).ok).toBe(true);
  const library = new SqliteLibrary(database, writes);
  const work = new SqliteOcrWork(database, writes, ids, () => 1000, library.publish.bind(library));
  const search = new SearchDocuments(library);
  async function add(n: number, options: { title: string; text?: string; state?: 'pending' | 'failed' | 'no_text'; createdAt?: number; capturedAt?: number | null; subjectId?: string | null }) {
    const documentId = id(n), created = options.createdAt ?? n;
    await database.run(`INSERT INTO documents(id,title,subject_id,image_key,image_width,image_height,image_mime,image_bytes,image_revision,source,captured_at,created_at,updated_at,revision)
      VALUES(?,?,?,?,10,20,'image/png',128,1,'gallery',?,?,?,1)`, [documentId, options.title, options.subjectId ?? null, `image-${n}`, options.capturedAt ?? null, created, created]);
    const state = options.state ?? (options.text ? 'completed' : 'pending');
    // Each terminal state has its own CHECK constraints, so fixtures must stay realistic.
    if (state === 'failed') await database.run("INSERT INTO ocr_records(document_id,image_revision,state,failure_code,finished_at) VALUES(?,1,'failed','RecognitionFailed',?)", [documentId, created]);
    else if (state === 'no_text') await database.run("INSERT INTO ocr_records(document_id,image_revision,state,text,engine_id,finished_at) VALUES(?,1,'no_text','','fake',?)", [documentId, created]);
    else if (state === 'completed') await database.run("INSERT INTO ocr_records(document_id,image_revision,state,text,engine_id,finished_at) VALUES(?,1,'completed',?,'fake',?)", [documentId, options.text ?? 'saved text', created]);
    else await database.run("INSERT INTO ocr_records(document_id,image_revision,state) VALUES(?,1,'pending')", [documentId]);
    await database.run('INSERT INTO search_projection(document_id,title_folded,ocr_folded) VALUES(?,?,?)', [documentId, foldText(options.title), options.text ? foldText(options.text) : '']);
    return documentId;
  }
  return { database, library, work, search, add };
}

test('folding is shared: accents, đ and case normalize to one form', () => {
  expect(foldText('Điện Tử Công Suất')).toBe('dien tu cong suat');
  expect(foldText('ĐIỆN')).toBe(foldText('dien'));
  expect(queryTerms('  Điện-tử!! "công"  ')).toEqual(['dien', 'tu', 'cong']);
  // FTS operators and quotes are literal words, never syntax.
  expect(matchExpression('AND OR NOT NEAR* "quoted"')).toBe('"and"* AND "or"* AND "not"* AND "near"* AND "quoted"*');
  expect(matchExpression('!!! ...')).toBeNull();
  expect(matchExpression('   ')).toBeNull();
});

test('one result per document even when title and OCR both match', async () => {
  const s = await setup();
  try {
    const documentId = await s.add(1, { title: 'Điện tử', text: 'Điện tử công suất' });
    const result = await s.search.execute({ ...emptyCriteria(), query: 'dien tu' });
    expect(result).toMatchObject({ ok: true, value: { items: [{ id: documentId }], next: null } });
  } finally { await s.database.close(); }
});

test('pending, failed and no-text documents still match by title', async () => {
  const s = await setup();
  try {
    const pending = await s.add(1, { title: 'Vật lý lượng tử' });
    const failed = await s.add(2, { title: 'Vật lý hạt nhân', state: 'failed' });
    const noText = await s.add(3, { title: 'Vật lý thiên văn', state: 'no_text' });
    const result = await s.search.execute({ ...emptyCriteria(), query: 'vat ly' });
    if (!result.ok) throw new Error('Expected search result');
    expect(result.value.items.map((item) => item.id).sort()).toEqual([pending, failed, noText].sort());
    expect(result.value.items.every((item) => item.snippet === null)).toBe(true);
  } finally { await s.database.close(); }
});

test('prefix matching works per token and requires every token (AND)', async () => {
  const s = await setup();
  try {
    const a = await s.add(1, { title: 'Giải tích', text: 'đạo hàm riêng' });
    await s.add(2, { title: 'Giải tích', text: 'tích phân' });
    const result = await s.search.execute({ ...emptyCriteria(), query: 'gia dao' });
    expect(result).toMatchObject({ ok: true, value: { items: [{ id: a }] } });
    const both = await s.search.execute({ ...emptyCriteria(), query: 'giai' });
    expect(both.ok && both.value.items).toHaveLength(2);
  } finally { await s.database.close(); }
});

test('punctuation-only query behaves as a filtered browse and keeps filters', async () => {
  const s = await setup();
  try {
    await s.add(1, { title: 'Alpha' });
    await s.add(2, { title: 'Beta' });
    const result = await s.search.execute({ ...emptyCriteria(), query: '?!...' });
    expect(result.ok && result.value.items).toHaveLength(2);
    const scoped = await s.search.execute({ ...emptyCriteria({ kind: 'uncategorized' }), query: '"' });
    expect(scoped.ok && scoped.value.items).toHaveLength(2);
  } finally { await s.database.close(); }
});

test('subject scope is exact and independent from the keyword', async () => {
  const s = await setup();
  const subject = '60000000-0000-4000-8000-000000000001';
  try {
    await s.database.run("INSERT INTO subjects(id,display_name,normalized_name,created_at,updated_at,revision) VALUES(?,?,?,0,0,1)", [subject, 'Biology', 'biology']);
    const inside = await s.add(1, { title: 'Tế bào', subjectId: subject });
    await s.add(2, { title: 'Tế bào', subjectId: null });
    const result = await s.search.execute({ ...emptyCriteria({ kind: 'subject', id: subject }), query: 'te bao' });
    expect(result).toMatchObject({ ok: true, value: { items: [{ id: inside, subjectName: 'Biology' }] } });
    const uncategorized = await s.search.execute({ ...emptyCriteria({ kind: 'uncategorized' }), query: '' });
    expect(uncategorized.ok && uncategorized.value.items.map((item) => item.id)).toEqual([id(2)]);
  } finally { await s.database.close(); }
});

test('date range is local-calendar inclusive and converted to an end-exclusive UTC bound', async () => {
  const s = await setup();
  try {
    const day = { year: 2026, month: 11, day: 15 };
    const start = dayStart(day), end = nextDayStart(day);
    const inside = await s.add(1, { title: 'Inside', createdAt: start });
    const lastMoment = await s.add(2, { title: 'Last moment', createdAt: end - 1 });
    await s.add(3, { title: 'Next day', createdAt: end });
    const result = await s.search.execute({ ...emptyCriteria(), query: '', from: day, to: day });
    expect(result.ok && result.value.items.map((item) => item.id).sort()).toEqual([inside, lastMoment].sort());
    expect(dateBounds({ from: day, to: day })).toEqual({ from: start, to: end });
  } finally { await s.database.close(); }
});

test('effective date uses capturedAt before createdAt for filtering and ordering', async () => {
  const s = await setup();
  try {
    const day = { year: 2026, month: 0, day: 10 };
    const captured = await s.add(1, { title: 'Captured', createdAt: 5, capturedAt: dayStart(day) });
    await s.add(2, { title: 'Created', createdAt: dayStart(day) });
    const result = await s.search.execute({ ...emptyCriteria(), query: '', from: day, to: day });
    expect(result.ok && result.value.items.map((item) => item.id)).toContain(captured);
  } finally { await s.database.close(); }
});

test('newest-first default with ID tie-break, and an explicit oldest-first', async () => {
  const s = await setup();
  try {
    await s.add(1, { title: 'Same', createdAt: 500 });
    await s.add(2, { title: 'Same', createdAt: 500 });
    await s.add(3, { title: 'Newer', createdAt: 900 });
    const newest = await s.search.execute({ ...emptyCriteria(), query: '' });
    expect(newest.ok && newest.value.items.map((item) => item.id)).toEqual([id(3), id(2), id(1)]);
    const oldest = await s.search.execute({ ...emptyCriteria(), query: '', order: 'oldest' });
    expect(oldest.ok && oldest.value.items.map((item) => item.id)).toEqual([id(1), id(2), id(3)]);
  } finally { await s.database.close(); }
});

test('bounded pages use a keyset cursor with a stable order', async () => {
  const s = await setup();
  try {
    for (let n = 1; n <= 5; n += 1) await s.add(n, { title: `Doc ${n}`, createdAt: n });
    const first = await s.search.execute({ ...emptyCriteria(), query: '' }, { limit: 2 });
    if (!first.ok || !first.value.next) throw new Error('Expected cursor');
    expect(first.value.items.map((item) => item.id)).toEqual([id(5), id(4)]);
    const second = await s.search.execute({ ...emptyCriteria(), query: '' }, { limit: 2, after: first.value.next });
    expect(second.ok && second.value.items.map((item) => item.id)).toEqual([id(3), id(2)]);
    const invalid = await s.search.execute({ ...emptyCriteria(), query: '' }, { limit: 101 });
    expect(invalid).toEqual({ ok: false, error: { code: 'Validation', field: 'query' } });
  } finally { await s.database.close(); }
});

test('an OCR terminal update changes searchability atomically', async () => {
  const s = await setup();
  try {
    const documentId = await s.add(1, { title: 'Notes' });
    expect(await s.search.execute({ ...emptyCriteria(), query: 'dien' })).toMatchObject({ ok: true, value: { items: [] } });
    const claim = await s.work.claimNext('10000000-0000-4000-8000-000000000001');
    if (!claim.ok || !claim.value) throw new Error('Expected claim');
    expect(await s.work.finish(claim.value, { text: 'Điện áp', engineId: 'fake' })).toBe('applied');
    expect(await s.search.execute({ ...emptyCriteria(), query: 'dien' })).toMatchObject({ ok: true, value: { items: [{ id: documentId }] } });
    // Retry does not clear a completed result, and a failed retry keeps the title searchable.
    expect(await s.work.requeue(documentId)).toEqual({ ok: false, error: { code: 'Conflict' } });
  } finally { await s.database.close(); }
});

test('persisted search survives close and reopen', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'scanner-search-')), file = join(directory, 'library.db');
  try {
    const first = await setup(file);
    await first.add(1, { title: 'Kỹ thuật', text: 'máy điện' });
    await first.database.close();
    const reopened = await setup(file);
    try {
      expect(await reopened.search.execute({ ...emptyCriteria(), query: 'may dien' })).toMatchObject({ ok: true, value: { items: [{ id: id(1) }] } });
    } finally { await reopened.database.close(); }
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('snippets keep original accented text and never split a code point', () => {
  const text = `${'mở đầu '.repeat(10)}Điện tử công suất rất quan trọng ${'kết thúc '.repeat(10)}`;
  const snippet = buildSnippet(text, 'dien tu');
  expect(snippet).not.toBeNull();
  expect(snippet!.match).toBe('Điện tử');
  expect(text).toContain(snippet!.before + snippet!.match + snippet!.after);
  // The context window is the fixed radius, and the match starts where the original text has it.
  expect(snippet!.before).toHaveLength(40);
  expect(text.slice(text.indexOf(snippet!.match) - 40, text.indexOf(snippet!.match))).toBe(snippet!.before);
  expect(snippet!.truncatedStart).toBe(true);
  expect(snippet!.truncatedEnd).toBe(true);
  // A surrogate pair is never cut in half.
  const emoji = buildSnippet(`${'a '.repeat(60)}😀 điện ${'b '.repeat(60)}`, 'dien');
  expect(emoji!.before + emoji!.match + emoji!.after).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/);
  expect(buildSnippet('', 'x')).toBeNull();
  expect(buildSnippet(null, 'x')).toBeNull();
  // A title-only hit has no OCR text to quote.
  expect(buildSnippet('   ', 'x')).toBeNull();
});

test('a keyword/date query finds a stored document outside the first 30 Library items',async()=>{
 const s=await setup();
 try{
  const day={year:2026,month:10,day:12},captured=dayStart(day)+60000;
  for(let n=1;n<=35;n++)await s.add(n,{title:`Recent ${n}`,createdAt:captured+86400000+n});
  const target=await s.add(99,{title:'Older lecture',text:'Điện tử ngoại tuyến',createdAt:captured-86400000,capturedAt:captured});
  const initial=await s.search.execute(emptyCriteria(),{limit:30});
  expect(initial.ok).toBe(true);if(!initial.ok)throw Error('Expected initial page');
  expect(initial.value.items).toHaveLength(30);expect(initial.value.items.some(item=>item.id===target)).toBe(false);
  const filtered=await s.search.execute({...emptyCriteria(),query:'dien ngoai',from:day,to:day},{limit:30});
  expect(filtered.ok).toBe(true);if(!filtered.ok)throw Error('Expected filtered page');
  expect(filtered.value.items.map(item=>item.id)).toEqual([target]);
 }finally{await s.database.close();}
});
