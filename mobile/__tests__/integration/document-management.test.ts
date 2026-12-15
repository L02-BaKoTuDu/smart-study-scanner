import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { PrivateImageFiles } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { ok } from '../../src/core/contracts/result';
import { SqliteLibrary } from '../../src/features/library/data/SqliteLibrary';
import { SqliteDocumentManagement } from '../../src/features/library/data/SqliteDocumentManagement';
import { SqliteOcrWork } from '../../src/features/library/data/SqliteOcrWork';
import { SaveDocument, saveIdentity } from '../../src/features/library/domain/SaveDocument';
import { NodeSqlDatabase } from '../support/NodeSqlDatabase';
import { files, resetFiles } from '../support/FakeFiles';
import { createLibraryModule } from '../../src/features/library/module';
import { createOcrWorker } from '../../src/features/ocr/module';

jest.mock('expo-file-system', () => jest.requireActual('../support/FakeFiles'));

const id = '20000000-0000-4000-8000-000000000001';
const other = '20000000-0000-4000-8000-000000000002';
const subject = '30000000-0000-4000-8000-000000000001';
const owner = '40000000-0000-4000-8000-000000000001';
const input = { id, title: 'Old title', subjectId: null, source: 'gallery' as const,
  image: { kind: 'draft' as const, key: 'draft', width: 1, height: 1, mimeType: 'image/png' as const } };
const image = { ...input.image, key: 'real-image', kind: 'stored' as const };

async function setup() {
  const database = new NodeSqlDatabase(), writes = new WriteCoordinator();
  expect((await migrateDatabase(database, writes)).ok).toBe(true);
  const repo = new SqliteLibrary(database, writes);
  await database.run("INSERT INTO subjects (id,display_name,normalized_name,created_at,updated_at,revision) VALUES (?,'Physics','physics',1,1,1)", [subject]);
  const doc = { id, title: input.title, image, imageBytes: 12, imageRevision: 1, source: input.source,
    subjectId: null, capturedAt: null, createdAt: 1, updatedAt: 1, revision: 1 };
  expect((await repo.commit(doc, saveIdentity(input))).ok).toBe(true);
  expect((await repo.commit({ ...doc, id: other, image: { ...image, key: 'control-image' } }, 'control')).ok).toBe(true);
  await database.run("UPDATE ocr_records SET text='Điện tử',engine_id='fake',finished_at=1,state='completed' WHERE document_id=?", [id]);
  await database.run("UPDATE search_projection SET ocr_folded='dien tu' WHERE document_id=?", [id]);
  const collect = jest.fn(async (_key: string, referenced: () => Promise<boolean>) => !await referenced());
  const management = new SqliteDocumentManagement(repo, () => 2, collect);
  return { database, writes, repo, collect, management };
}

test('metadata edit updates current title search and subject counts while preserving image, OCR and receipt', async () => {
  const s = await setup();
  try {
    const notified = jest.fn();
    s.repo.subscribe(notified);
    expect(await s.management.edit({ id, revision: 1, title: ' Old title ', subjectId: null })).toEqual(ok(undefined));
    expect(notified).not.toHaveBeenCalled();
    expect(await s.management.edit({ id, revision: 1, title: ' Tên bài mới ', subjectId: subject })).toEqual(ok(undefined));
    expect(notified).toHaveBeenCalledTimes(1);
    expect(await s.repo.get(id)).toMatchObject({ value: { title: 'Tên bài mới', image, ocrText: 'Điện tử', revision: 2, subjectId: subject } });
    expect(await s.repo.search({ scope: { kind: 'subject', id: subject }, match: '"ten"* AND "dien"*' })).toMatchObject({ value: { items: [{ id }] } });
    expect(await s.repo.search({ scope: { kind: 'subject', id: subject }, match: '"old"*' })).toMatchObject({ value: { items: [] } });
    expect(await s.repo.subjects()).toMatchObject({ value: { items: [{ count: 1 }] } });
    expect(await s.repo.receipt(id)).toEqual({ disposition: 'saved', identity: saveIdentity(input) });
    expect(await s.management.edit({ id, revision: 1, title: 'stale', subjectId: null })).toEqual({ ok: false, error: { code: 'Conflict' } });
    expect(await s.management.delete({ id, revision: 1 })).toEqual({ ok: false, error: { code: 'Conflict' } });
  } finally { await s.database.close(); }
});

test('a failed projection write rolls back metadata and leaves the original query intact', async () => {
  const s = await setup();
  try {
    await s.database.exec("CREATE TRIGGER refuse_index BEFORE UPDATE ON search_projection BEGIN SELECT RAISE(ABORT,'failure'); END;");
    expect(await s.management.edit({ id, revision: 1, title: 'new', subjectId: subject })).toEqual({ ok: false, error: { code: 'DatabaseUnavailable' } });
    expect(await s.repo.get(id)).toMatchObject({ value: { revision: 1, title: 'Old title', subjectId: null } });
    expect(await s.repo.subjects()).toMatchObject({ value: { items: [{ count: 0 }] } });
    expect(await s.repo.search({ scope: { kind: 'all' }, match: '"old"*' })).toMatchObject({ value: { items: expect.arrayContaining([expect.objectContaining({ id })]) } });
  } finally { await s.database.close(); }
});

test('delete persists GC intent until lease release, rejects late OCR and prevents replay resurrection', async () => {
  const s = await setup();
  try {
    await s.database.run("UPDATE ocr_records SET state='pending',text=NULL,engine_id=NULL,finished_at=NULL WHERE document_id=?", [id]);
    const ocr = new SqliteOcrWork(s.database, s.writes, { next: () => owner }, () => 2, () => undefined);
    const claim = await ocr.claimNext(owner);
    if (!claim.ok || !claim.value || claim.value.documentId !== id) throw new Error('Missing OCR fixture claim');
    s.collect.mockResolvedValueOnce(false);
    expect(await s.management.delete({ id, revision: 1 })).toEqual(ok(undefined));
    await s.writes.idle();
    expect(await s.repo.get(id)).toMatchObject({ ok: false, error: { code: 'NotFound' } });
    expect(await s.repo.get(other)).toMatchObject({ ok: true, value: { id: other } });
    expect(await ocr.finish(claim.value, { text: 'late text', engineId: 'fake' })).toBe('stale');
    expect(await s.database.get('SELECT image_key FROM file_gc WHERE image_key=?', [image.key])).toEqual({ image_key: image.key });
    expect(await s.repo.search({ scope: { kind: 'all' }, match: '"late"* OR "dien"*' })).toMatchObject({ value: { items: [] } });
    const images = { finalize: jest.fn(), discardDraft: jest.fn(), removeUnreferenced: jest.fn() };
    const save = new SaveDocument(s.repo, images, () => 3);
    expect(await save.execute(input)).toEqual({ ok: false, error: { code: 'AlreadyDeleted' } });
    expect(images.finalize).not.toHaveBeenCalled();
    const collectorAfterRestart = new SqliteDocumentManagement(s.repo, () => 3, s.collect);
    await collectorAfterRestart.collect();
    expect(await s.database.get('SELECT image_key FROM file_gc WHERE image_key=?', [image.key])).toBeNull();
    expect(s.collect.mock.calls.map(([key]) => key)).toEqual([image.key, image.key]);
    expect(await s.repo.receipt(id)).toMatchObject({ disposition: 'deleted' });
  } finally { await s.database.close(); }
});

test('public Save wakes an already-idle OCR worker and deletion waits for a private image reader', async () => {
  resetFiles();
  const database = new NodeSqlDatabase(), writes = new WriteCoordinator();
  let sequence = 0;
  const ids = { next: () => `90000000-0000-4000-8000-${String(++sequence).padStart(12, '0')}` };
  const privateFiles = new PrivateImageFiles(ids, 'verification-management', async () => ({ width: 1, height: 1 }));
  expect((await migrateDatabase(database, writes)).ok).toBe(true);
  const library = createLibraryModule({ database, writes, files: privateFiles, now: () => 2, ids });
  const engine = { descriptor: { id: 'fake', version: '1' }, recognize: jest.fn(async () => ok({ text: 'Mạch điện' })) };
  const { runner } = createOcrWorker({ engine, work: library.ocrWork, changes: library.ocrChanges, owner });
  try {
    await runner.start({ initiallyActive: true });
    await runner.settled();
    expect(engine.recognize).not.toHaveBeenCalled();
    const source = 'file:///fixture.png';
    files.set(source, new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0]));
    const draft = await privateFiles.stage(source, { width: 1, height: 1, mimeType: 'image/png' });
    const saved = await library.commands.save({ ...input, image: draft });
    if (!saved.ok) throw new Error('Missing Save fixture');
    await runner.settled();
    expect(engine.recognize).toHaveBeenCalledTimes(1);
    expect(await library.queries.get(id)).toMatchObject({ value: { ocrState: 'completed', ocrText: 'Mạch điện' } });
    const lease = await privateFiles.lease(saved.value.document.image);
    expect(await library.management.delete({ id, revision: 1 })).toEqual(ok(undefined));
    await library.management.collect();
    expect(files.has(lease.uri)).toBe(true);
    lease.release();
    await library.management.collect();
    expect(files.has(lease.uri)).toBe(false);
    expect(files.has(source)).toBe(true);
  } finally { await runner.stop(); await library.management.collect(); await database.close(); }
});
