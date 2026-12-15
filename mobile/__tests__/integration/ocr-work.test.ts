import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NodeSqlDatabase } from '../support/NodeSqlDatabase';
import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { SqliteOcrWork } from '../../src/features/library/data/SqliteOcrWork';
import type { OcrChange } from '../../src/features/library';
import { foldText } from '../../src/core/text/foldText';

const owner = '10000000-0000-4000-8000-000000000001';
const otherOwner = '10000000-0000-4000-8000-000000000002';
let counter = 0;
const nextId = () => `90000000-0000-4000-8000-${String(++counter).padStart(12, '0')}`;
const docId = (index: number) => `20000000-0000-4000-8000-${String(index).padStart(12, '0')}`;

async function setup(file?: string) {
  const database = new NodeSqlDatabase(file);
  const writes = new WriteCoordinator();
  expect((await migrateDatabase(database, writes)).ok).toBe(true);
  const published = jest.fn();
  const work = new SqliteOcrWork(database, writes, { next: nextId }, () => 1000, published);
  const changes: OcrChange[] = [];
  work.subscribe((change) => changes.push(change));
  return { database, writes, work, changes, published };
}
async function addDocument(database: NodeSqlDatabase, index: number, options: { createdAt?: number; title?: string } = {}) {
  const id = docId(index);
  await database.run(`INSERT INTO documents(id,title,image_key,image_width,image_height,image_mime,image_bytes,image_revision,source,created_at,updated_at,revision)
    VALUES(?,?,?,10,20,'image/png',128,1,'gallery',?,?,1)`, [id, options.title ?? `Lecture ${index}`, `image-${index}`, options.createdAt ?? index, options.createdAt ?? index]);
  await database.run("INSERT INTO ocr_records(document_id,image_revision,state) VALUES(?,1,'pending')", [id]);
  await database.run('INSERT INTO search_projection(document_id,title_folded) VALUES(?,?)', [id, foldText(options.title ?? `Lecture ${index}`)]);
  return id;
}

test('claim is atomic, single-row and conditional: a second claim moves to the next document only', async () => {
  const s = await setup();
  try {
    const first = await addDocument(s.database, 1), second = await addDocument(s.database, 2);
    const a = await s.work.claimNext(owner);
    expect(a).toMatchObject({ ok: true, value: { documentId: first, imageRevision: 1, image: { kind: 'stored', key: 'image-1' } } });
    // Concurrent claims never return the same row.
    const [b, c] = await Promise.all([s.work.claimNext(owner), s.work.claimNext(owner)]);
    expect([b, c].filter((result) => result.ok && result.value).map((result) => result.ok && result.value && result.value.documentId).sort()).toEqual([second]);
    expect(await s.database.get("SELECT COUNT(*) AS n FROM ocr_records WHERE state='processing'")).toEqual({ n: 2 });
    expect(await s.work.claimNext(owner)).toEqual({ ok: true, value: null });
  } finally { await s.database.close(); }
});

test('finish commits text, status and FTS projection together and rejects stale attempts', async () => {
  const s = await setup();
  try {
    const id = await addDocument(s.database, 1, { title: 'Kỹ thuật điện tử' });
    const claim = await s.work.claimNext(owner); if (!claim.ok || !claim.value) throw new Error('Expected claim');
    const stale = { ...claim.value, attemptId: '30000000-0000-4000-8000-000000000099' };
    expect(await s.work.finish(stale, { text: 'Ghost', engineId: 'fake' })).toBe('stale');
    expect(await s.database.get('SELECT state FROM ocr_records WHERE document_id=?', [id])).toEqual({ state: 'processing' });
    expect(await s.work.finish(claim.value, { text: 'Điện tử công suất', engineId: 'fake', engineVersion: '1' })).toBe('applied');
    expect(await s.database.get('SELECT state,text,engine_id,ocr_revision,attempt_id,processing_owner FROM ocr_records WHERE document_id=?', [id]))
      .toEqual({ state: 'completed', text: 'Điện tử công suất', engine_id: 'fake', ocr_revision: 1, attempt_id: null, processing_owner: null });
    // The projection is updated, so folded OCR text is searchable.
    expect(await s.database.all("SELECT p.document_id FROM document_search JOIN search_projection p ON p.rowid=document_search.rowid WHERE document_search MATCH ?", ['"dien"*']))
      .toEqual([{ document_id: id }]);
    // A replayed completion cannot apply twice.
    expect(await s.work.finish(claim.value, { text: 'Again', engineId: 'fake' })).toBe('stale');
    expect(s.changes).toEqual([{ documentId: id, reason: 'terminal' }]);
  } finally { await s.database.close(); }
});

test('whitespace results persist no_text with empty text, and a title-only document stays searchable', async () => {
  const s = await setup();
  try {
    const id = await addDocument(s.database, 1, { title: 'Giải tích' });
    const claim = await s.work.claimNext(owner); if (!claim.ok || !claim.value) throw new Error('Expected claim');
    expect(await s.work.finish(claim.value, { text: ' \n\t ', engineId: 'fake' })).toBe('applied');
    expect(await s.database.get('SELECT state,text FROM ocr_records WHERE document_id=?', [id])).toEqual({ state: 'no_text', text: '' });
    expect(await s.database.all("SELECT p.document_id FROM document_search JOIN search_projection p ON p.rowid=document_search.rowid WHERE document_search MATCH ?", ['"giai"*'])).toEqual([{ document_id: id }]);
  } finally { await s.database.close(); }
});

test('an invalid outcome is rejected without a write, and fail records only a safe code', async () => {
  const s = await setup();
  try {
    const id = await addDocument(s.database, 1);
    const claim = await s.work.claimNext(owner); if (!claim.ok || !claim.value) throw new Error('Expected claim');
    expect(await s.work.finish(claim.value, { text: 'x', engineId: 'bad engine!' })).toBe('stale');
    expect(await s.work.finish(claim.value, { text: 'x'.repeat(1_000_001), engineId: 'fake' })).toBe('stale');
    expect(await s.work.fail(claim.value, 'Unavailable')).toBe('applied');
    expect(await s.database.get('SELECT state,failure_code,text FROM ocr_records WHERE document_id=?', [id])).toEqual({ state: 'failed', failure_code: 'Unavailable', text: null });
    expect(s.changes).toEqual([{ documentId: id, reason: 'terminal' }]);
  } finally { await s.database.close(); }
});

test('deletion wins the guard: a late callback cannot recreate the OCR row', async () => {
  const s = await setup();
  try {
    await addDocument(s.database, 1);
    const claim = await s.work.claimNext(owner); if (!claim.ok || !claim.value) throw new Error('Expected claim');
    await s.database.run('DELETE FROM documents WHERE id=?', [claim.value.documentId]);
    expect(await s.work.finish(claim.value, { text: 'late', engineId: 'fake' })).toBe('stale');
    expect(await s.database.get('SELECT COUNT(*) AS n FROM ocr_records')).toEqual({ n: 0 });
    expect(s.changes).toEqual([]);
  } finally { await s.database.close(); }
});

test('an image revision change invalidates the claim', async () => {
  const s = await setup();
  try {
    const id = await addDocument(s.database, 1);
    const claim = await s.work.claimNext(owner); if (!claim.ok || !claim.value) throw new Error('Expected claim');
    await s.database.run('UPDATE documents SET image_revision=2 WHERE id=?', [id]);
    expect(await s.work.finish(claim.value, { text: 'old image', engineId: 'fake' })).toBe('stale');
    expect(await s.work.fail(claim.value, 'RecognitionFailed')).toBe('stale');
  } finally { await s.database.close(); }
});

test('explicit retry is accepted once from a terminal state and publishes the retry fact', async () => {
  const s = await setup();
  try {
    const id = await addDocument(s.database, 1);
    const claim = await s.work.claimNext(owner); if (!claim.ok || !claim.value) throw new Error('Expected claim');
    await s.work.fail(claim.value, 'RecognitionFailed');
    // Concurrent taps: exactly one is accepted.
    const results = await Promise.all([s.work.requeue(id), s.work.requeue(id)]);
    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(results.filter((result) => !result.ok)).toEqual([{ ok: false, error: { code: 'Conflict' } }]);
    expect(s.changes.filter((change) => change.reason === 'explicit_retry')).toHaveLength(1);
    const next = await s.work.claimNext(owner); if (!next.ok || !next.value) throw new Error('Expected re-claim');
    expect(await s.work.requeue(id)).toEqual({ ok: false, error: { code: 'Conflict' } }); // processing is not retryable
    await s.work.finish(next.value, { text: 'ok', engineId: 'fake' });
    expect(await s.work.requeue(id)).toEqual({ ok: false, error: { code: 'Conflict' } }); // completed is final
    expect(await s.work.requeue(docId(9))).toEqual({ ok: false, error: { code: 'NotFound' } });
    expect(await s.work.requeue('bad-id')).toEqual({ ok: false, error: { code: 'Validation', field: 'id' } });
  } finally { await s.database.close(); }
});

test('recovery only touches another process claim and is bounded before persisting Interrupted', async () => {
  const s = await setup();
  try {
    const id = await addDocument(s.database, 1);
    const claim = await s.work.claimNext(otherOwner); if (!claim.ok || !claim.value) throw new Error('Expected claim');
    // A live in-flight task of this process is never expired.
    expect(await s.work.recoverInterrupted(owner)).toEqual({ ok: true, value: 1 });
    expect(await s.database.get('SELECT state,recovery_count FROM ocr_records WHERE document_id=?', [id])).toEqual({ state: 'pending', recovery_count: 1 });
    const again = await s.work.claimNext(otherOwner); if (!again.ok || !again.value) throw new Error('Expected claim');
    expect(await s.work.recoverInterrupted(owner)).toEqual({ ok: true, value: 1 });
    const third = await s.work.claimNext(otherOwner); if (!third.ok || !third.value) throw new Error('Expected claim');
    expect(await s.work.recoverInterrupted(owner)).toEqual({ ok: true, value: 1 });
    // Third crash: a poison image stops looping and becomes a retryable failure.
    expect(await s.database.get('SELECT state,failure_code,recovery_count,text FROM ocr_records WHERE document_id=?', [id]))
      .toEqual({ state: 'failed', failure_code: 'Interrupted', recovery_count: 3, text: null });
    expect(await s.work.recoverInterrupted(owner)).toEqual({ ok: true, value: 0 });
    // The document and its image reference are untouched by recovery.
    expect(await s.database.get('SELECT image_key,image_revision FROM documents WHERE id=?', [id])).toEqual({ image_key: 'image-1', image_revision: 1 });
  } finally { await s.database.close(); }
});

test('a same-owner claim is not recovered within the process', async () => {
  const s = await setup();
  try {
    await addDocument(s.database, 1);
    await s.work.claimNext(owner);
    expect(await s.work.recoverInterrupted(owner)).toEqual({ ok: true, value: 0 });
    expect(await s.database.get('SELECT state FROM ocr_records')).toEqual({ state: 'processing' });
  } finally { await s.database.close(); }
});

test('a failed projection write rolls back text and status together', async () => {
  const s = await setup();
  try {
    const id = await addDocument(s.database, 1);
    const claim = await s.work.claimNext(owner); if (!claim.ok || !claim.value) throw new Error('Expected claim');
    await s.database.exec("CREATE TRIGGER reject_projection BEFORE UPDATE ON search_projection BEGIN SELECT RAISE(ABORT,'private sentinel'); END;");
    await expect(s.work.finish(claim.value, { text: 'Lost', engineId: 'fake' })).rejects.toThrow();
    expect(await s.database.get('SELECT state,text FROM ocr_records WHERE document_id=?', [id])).toEqual({ state: 'processing', text: null });
  } finally { await s.database.close(); }
});

test('claim/finish survive close and reopen in a new process with recovery', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'scanner-ocr-')), file = join(directory, 'library.db');
  try {
    const first = await setup(file);
    const id = await addDocument(first.database, 1);
    await first.work.claimNext(owner);
    await first.database.close();
    // New process: a fresh owner, the old claim is recovered, then finished normally.
    const reopened = await setup(file);
    try {
      expect(await reopened.work.recoverInterrupted(otherOwner)).toEqual({ ok: true, value: 1 });
      const claim = await reopened.work.claimNext(otherOwner); if (!claim.ok || !claim.value) throw new Error('Expected claim');
      expect(await reopened.work.finish(claim.value, { text: 'After restart', engineId: 'fake' })).toBe('applied');
      expect(await reopened.database.get('SELECT state,text FROM ocr_records WHERE document_id=?', [id])).toEqual({ state: 'completed', text: 'After restart' });
    } finally { await reopened.database.close(); }
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
