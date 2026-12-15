import { File, Paths } from 'expo-file-system';
import { randomIds } from '../../src/core/infrastructure/randomIds';
import { openSqlDatabase } from '../../src/core/infrastructure/database/openDatabase';
import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { PrivateImageFiles } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { createLibraryModule } from '../../src/features/library/module';
import { createSearchModule } from '../../src/features/search/module';
import { storagePng } from './storageFixture';

const databaseName = 'verification-search-latency.db';
const root = 'verification-search-latency';
/** Declared fixture size; the report states it so the numbers are not over-claimed. */
export const LATENCY_DOCUMENTS = 300;
export const LATENCY_SAMPLES = 15;
const round = (value: number) => Math.round(value * 10) / 10;

/**
 * AC-12.3 native query latency on the real SQLite/FTS stack.
 *
 * Scope and honesty limits: this measures the Library query plus snippet
 * mapping on this device for a synthetic corpus. It is not a human retrieval
 * claim, not an OCR duration and not a production percentile.
 */
export async function runSearchLatency() {
  const database = await openSqlDatabase(databaseName), writes = new WriteCoordinator();
  try {
    const migrated = await migrateDatabase(database, writes);
    if (!migrated.ok) throw new Error('LatencyProbe0');
    const files = new PrivateImageFiles(randomIds, root);
    const library = createLibraryModule({ database, writes, files, now: Date.now, ids: randomIds });
    const search = createSearchModule({ queries: library.queries, subjectQueries: library.subjectQueries });
    await database.run('DELETE FROM documents');
    const source = new File(Paths.cache, 'verification-search-latency-source.png');
    if (!source.exists) source.create();
    await source.write(storagePng);
    for (let index = 0; index < LATENCY_DOCUMENTS; index += 1) {
      const image = await files.stage(source.uri, { width: 1, height: 1, mimeType: 'image/png' });
      const saved = await library.commands.save({ id: randomIds.next(), image, title: `Synthetic lecture ${index} điện tử`, source: 'gallery', subjectId: null });
      if (!saved.ok) throw new Error(`LatencyProbe1:${saved.error.code}`);
    }
    const criteria = { query: 'dien tu', scope: { kind: 'all' as const }, from: null, to: null, order: 'newest' as const };
    const measure = async () => {
      const started = performance.now();
      const result = await search.documents.execute(criteria, { limit: 30 });
      const elapsed = performance.now() - started;
      if (!result.ok) throw new Error(`LatencyProbe2:${result.error.code}`);
      return { elapsed, hits: result.value.items.length };
    };
    // Cold: the first query after seeding, with no warm page cache for this plan.
    const cold = await measure();
    const warm: number[] = [];
    for (let sample = 0; sample < LATENCY_SAMPLES; sample += 1) warm.push((await measure()).elapsed);
    warm.sort((a, b) => a - b);
    const percentile = (fraction: number) => warm[Math.min(warm.length - 1, Math.floor(fraction * warm.length))];
    return {
      documents: LATENCY_DOCUMENTS, samples: LATENCY_SAMPLES, hits: cold.hits,
      coldMs: round(cold.elapsed), p50Ms: round(percentile(0.5)), p95Ms: round(percentile(0.95)),
      engine: 'native SQLite FTS5',
    };
  } finally { await writes.idle(); await database.close(); }
}

/**
 * EMU-016 proxy: the same query after a real process restart, against the
 * corpus the first run left on disk. Read-only, so a missing corpus fails.
 */
export async function verifySearchLatencyRestart() {
  const database = await openSqlDatabase(databaseName), writes = new WriteCoordinator();
  try {
    const files = new PrivateImageFiles(randomIds, root);
    const library = createLibraryModule({ database, writes, files, now: Date.now, ids: randomIds });
    const search = createSearchModule({ queries: library.queries, subjectQueries: library.subjectQueries });
    const rows = await database.get<{ count: number }>('SELECT COUNT(*) AS count FROM documents');
    if (!rows || rows.count < LATENCY_DOCUMENTS) throw new Error('LatencyRestart:corpus');
    const criteria = { query: 'dien tu', scope: { kind: 'all' as const }, from: null, to: null, order: 'newest' as const };
    const started = performance.now();
    const result = await search.documents.execute(criteria, { limit: 30 });
    const elapsed = performance.now() - started;
    if (!result.ok) throw new Error(`LatencyRestart:${result.error.code}`);
    return { documents: rows.count, hits: result.value.items.length, coldMs: round(elapsed), engine: 'native SQLite FTS5' };
  } finally { await writes.idle(); await database.close(); }
}
