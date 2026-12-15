import { File, Paths } from 'expo-file-system';
import { randomIds } from '../../src/core/infrastructure/randomIds';
import { openSqlDatabase } from '../../src/core/infrastructure/database/openDatabase';
import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { PrivateImageFiles } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { createLibraryModule } from '../../src/features/library/module';
import { createOcrWorker } from '../../src/features/ocr/module';
import { createSearchModule } from '../../src/features/search/module';
import { FakeOcrEngine, type FakeStep } from '../ocr/FakeOcrEngine';
import { storagePng } from './storageFixture';
import type { Result } from '../../src/core/contracts/result';

const databaseName = 'verification-ocr-search.db';
const root = 'verification-ocr-search';
const fixtureTable = 'verification_ocr_search_fixture';
// A safe step number makes a failed probe diagnosable without leaking any value.
let step = 0;
function check(value: unknown): asserts value { step += 1; if (!value) throw new Error(`OcrSearchProbe${step}`); }
function value<T, E>(result: Result<T, E>): T {
  step += 1;
  if (!result.ok) {
    const code = typeof result.error === 'object' && result.error && 'code' in result.error ? String((result.error as { code: unknown }).code) : 'Unknown';
    throw new Error(`OcrSearchProbe${step}:${code.replace(/[^A-Za-z]/g, '')}`);
  }
  return result.value;
}

async function open() {
  const database = await openSqlDatabase(databaseName), writes = new WriteCoordinator();
  const migrated = await migrateDatabase(database, writes);
  if (!migrated.ok) throw new Error(`OcrSearchProbe0:${migrated.error.code}`);
  const files = new PrivateImageFiles(randomIds, root);
  const library = createLibraryModule({ database, writes, files, now: Date.now, ids: randomIds });
  const search = createSearchModule({ queries: library.queries, subjectQueries: library.subjectQueries });
  return { database, writes, files, library, search };
}

async function draft(files: PrivateImageFiles) {
  const source = new File(Paths.cache, 'verification-ocr-search-source.png');
  if (!source.exists) source.create();
  await source.write(storagePng);
  return files.stage(source.uri, { width: 1, height: 1, mimeType: 'image/png' });
}

/**
 * Gate D: the real Save → worker → persisted FTS projection → Search → same
 * Preview document workflow on device SQLite, with the labelled Fake engine.
 * No product SQL is duplicated here; only the engine is a test double.
 */
export async function runOcrSearchSmoke() {
  const s = await open();
  step = 0;
  const owner = randomIds.next();
  let passed = 0;
  const scripts = new Map<string, FakeStep[]>();
  const engine = new FakeOcrEngine(scripts);
  const worker = createOcrWorker({ engine, work: s.library.ocrWork, changes: s.library.ocrChanges, owner });
  try {
    // This database is exclusively owned by the probe: drop earlier rows so a
    // previous failed run can never be claimed by this run's worker.
    await s.database.exec(`CREATE TABLE IF NOT EXISTS ${fixtureTable}(document_id TEXT NOT NULL, image_key TEXT NOT NULL);`);
    await s.database.run('DELETE FROM documents');
    await s.database.run(`DELETE FROM ${fixtureTable}`);
    const savedResult = await s.library.commands.save({ id: randomIds.next(), image: await draft(s.files), title: 'Synthetic điện tử notes', source: 'gallery', subjectId: null });
    // A safe error code is reported instead of a generic step, without any path or value.
    if (!savedResult.ok) throw new Error(`OcrSearchSave:${savedResult.error.code}`);
    const saved = savedResult.value;
    const documentId = saved.document.id;
    scripts.set(saved.document.image.key, [{ kind: 'success', text: 'Điện tử công suất' }]);
    await s.database.run(`INSERT INTO ${fixtureTable} VALUES(?,?)`, [documentId, saved.document.image.key]);

    // While OCR is pending the saved photo and the title are already usable.
    const pending = value(await s.library.queries.get(documentId));
    check(pending.ocrState === 'pending');
    const pendingLease = await s.files.lease(pending.image); pendingLease.release(); passed++;
    check(value(await s.search.documents.execute({ query: 'cong suat', scope: { kind: 'all' }, from: null, to: null, order: 'newest' })).items.length === 0);
    const titleHit = value(await s.search.documents.execute({ query: 'synthetic', scope: { kind: 'all' }, from: null, to: null, order: 'newest' })).items;
    check(titleHit.length === 1 && titleHit[0].id === documentId && titleHit[0].snippet === null); passed++;

    // One foreground drain performs the actual claim, recognition and atomic commit.
    await worker.runner.start({ initiallyActive: true });
    await worker.runner.settled();
    const processed = value(await s.library.queries.get(documentId));
    // Only the safe state name is reported, never the text.
    if (processed.ocrState !== 'completed' || processed.ocrText !== 'Điện tử công suất') throw new Error(`OcrSearchProbe${step + 1}:state-${processed.ocrState}`);
    check(processed.ocrState === 'completed' && processed.ocrText === 'Điện tử công suất');
    const indexed = value(await s.search.documents.execute({ query: 'cong suat', scope: { kind: 'all' }, from: null, to: null, order: 'newest' })).items;
    check(indexed.length === 1 && indexed[0].id === documentId);
    check(indexed[0].snippet?.match === 'công suất'); passed++;
    const preview = value(await s.library.queries.get(indexed[0].id));
    check(preview.id === documentId && preview.image.key === saved.document.image.key && preview.ocrText === 'Điện tử công suất');
    const previewLease = await s.files.lease(preview.image); previewLease.release(); passed++;

    // Empty result: no fabricated text, the document stays findable by title.
    const emptySaved = value(await s.library.commands.save({ id: randomIds.next(), image: await draft(s.files), title: 'Synthetic blank page', source: 'gallery', subjectId: null }));
    scripts.set(emptySaved.document.image.key, [{ kind: 'success', text: '   ' }]);
    await worker.runner.start({ initiallyActive: true }); await worker.runner.settled();
    check(value(await s.library.queries.get(emptySaved.document.id)).ocrState === 'no_text'); passed++;

    // Failure, then an explicit user Retry succeeds with the same document identity.
    const failedSaved = value(await s.library.commands.save({ id: randomIds.next(), image: await draft(s.files), title: 'Synthetic retry page', source: 'gallery', subjectId: null }));
    scripts.set(failedSaved.document.image.key, [{ kind: 'failure', code: 'RecognitionFailed' }, { kind: 'success', text: 'Phục hồi sau thử lại' }]);
    await worker.runner.start({ initiallyActive: true }); await worker.runner.settled();
    check(value(await s.library.queries.get(failedSaved.document.id)).ocrState === 'failed');
    check(value(await s.search.documents.execute({ query: 'synthetic retry', scope: { kind: 'all' }, from: null, to: null, order: 'newest' })).items.length === 1);
    const duplicateRetry = await Promise.all([s.library.ocrWork.requeue(failedSaved.document.id), s.library.ocrWork.requeue(failedSaved.document.id)]);
    check(duplicateRetry.filter((result) => result.ok).length === 1); passed++;
    await worker.runner.start({ initiallyActive: true }); await worker.runner.settled();
    const retried = value(await s.library.queries.get(failedSaved.document.id));
    if (retried.ocrState !== 'completed' || retried.ocrText !== 'Phục hồi sau thử lại') throw new Error(`OcrSearchProbe${step + 1}:retry-${retried.ocrState}`);
    check(retried.ocrState === 'completed' && retried.ocrText === 'Phục hồi sau thử lại'); passed++;
    check(value(await s.search.documents.execute({ query: 'phuc hoi', scope: { kind: 'all' }, from: null, to: null, order: 'newest' })).items.some((item) => item.id === failedSaved.document.id));

    // A stale callback cannot overwrite the newer terminal result.
    const claim = value(await s.library.ocrWork.claimNext(owner));
    check(claim === null || claim.documentId !== documentId);
    await worker.runner.stop();

    // New-process reopen: same file, new owner, recovery is bounded and reads survive.
    await s.database.close();
    const reopened = await open();
    try {
      const again = value(await reopened.search.documents.execute({ query: 'cong suat', scope: { kind: 'all' }, from: null, to: null, order: 'newest' })).items;
      check(again.length === 1 && again[0].id === documentId && again[0].ocrText === 'Điện tử công suất');
      const restarted = createOcrWorker({ engine: new FakeOcrEngine(new Map()), work: reopened.library.ocrWork, changes: reopened.library.ocrChanges, owner: randomIds.next() });
      await restarted.runner.start({ initiallyActive: true }); await restarted.runner.settled(); await restarted.runner.stop();
      const lease = await reopened.files.lease(again[0].image); lease.release(); passed++;
      return { passed, total: 8 };
    } finally { await reopened.database.close(); }
  } finally { try { await worker.runner.stop(); } catch { /* Already stopped. */ } try { await s.database.close(); } catch { /* Reopened above. */ } }
}

/** Read-only assertions after a real force-stop/relaunch. Never seeds missing data. */
export async function verifyOcrSearchRestart() {  const s = await open();
  step = 0;
  try {
    const fixture = await s.database.get<{ document_id: string; image_key: string }>(`SELECT * FROM ${fixtureTable} LIMIT 1`);
    check(fixture);
    const detail = value(await s.library.queries.get(fixture.document_id));
    check(detail.ocrState === 'completed' && detail.ocrText === 'Điện tử công suất');
    const found = value(await s.search.documents.execute({ query: 'cong suat', scope: { kind: 'all' }, from: null, to: null, order: 'newest' })).items;
    check(found.length === 1 && found[0].id === fixture.document_id);
    const lease = await s.files.lease(detail.image); lease.release();
    return { passed: 3, total: 3 };
  } finally { await s.database.close(); }
}
