import { File, Paths } from 'expo-file-system';
import * as SQLite from 'expo-sqlite';
import { isImageRef, type StoredImageRef } from '../../src/core/contracts/images';
import { openSqlDatabase } from '../../src/core/infrastructure/database/openDatabase';
import { migrateDatabase, migrations } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import type { SqlDatabase, SqlExecutor } from '../../src/core/infrastructure/database/SqlDatabase';
import { PrivateImageFiles, safeFileFailure } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { randomIds } from '../../src/core/infrastructure/randomIds';
import { createPrivateImageStore } from '../../src/features/library/data/PrivateImageStore';
import { storagePng } from './storageFixture';

const databaseName = 'verification-storage.db';
const root = 'verification-storage';
const documentId = '22222222-2222-4222-8222-222222222222';
function check(value: unknown): asserts value { if (!value) throw new Error('StorageProbeFailed'); }
function stored(value: string): StoredImageRef {
  const image: unknown = JSON.parse(value);
  check(isImageRef(image, 'stored'));
  return image;
}

async function verifyFreshDatabase() {
  const name = `verification-fresh-${randomIds.next()}.db`;
  let fresh: SqlDatabase | null = await openSqlDatabase(name);
  let ownedEmptyFixture = false;
  try {
    check((await fresh.get<{ user_version: number }>('PRAGMA user_version'))?.user_version === 0);
    check((await fresh.all("SELECT name FROM sqlite_master WHERE name NOT LIKE 'sqlite_%'")).length === 0);
    ownedEmptyFixture = true;
    const migrated = await migrateDatabase(fresh, new WriteCoordinator());
    check(migrated.ok && migrated.value === migrations.length);
    check((await fresh.all('SELECT * FROM documents')).length === 0);
    await fresh.close(); fresh = null;
    fresh = await openSqlDatabase(name);
    check((await fresh.get<{ user_version: number }>('PRAGMA user_version'))?.user_version === migrations.length);
    check(await fresh.get("SELECT name FROM sqlite_master WHERE name='document_search'"));
  } finally {
    await fresh?.close();
    // Only this generated, previously empty fixture; never the persistent probe/library.
    if (ownedEmptyFixture) await SQLite.deleteDatabaseAsync(name);
  }
}

/** Synthetic platform probes only, not a parallel product Save implementation. */
export async function runStorageSmoke() {
  const db = await openSqlDatabase(databaseName);
  const writes = new WriteCoordinator();
  let passed = 0;
  try {
    await verifyFreshDatabase();
    check((await migrateDatabase(db, writes)).ok);
    check((await db.get<{ journal_mode: string }>('PRAGMA journal_mode'))?.journal_mode === 'wal');
    passed += 1;
    const foreignKeys = await writes.run(() => db.exclusive((tx) => tx.get<{ foreign_keys: number }>('PRAGMA foreign_keys')));
    check(foreignKeys?.foreign_keys === 1);
    let rejected = false;
    try { await writes.run(() => db.exclusive((tx) => tx.run('INSERT INTO search_projection(document_id,title_folded) VALUES (?,?)', ['missing-probe-document', 'invalid']))); }
    catch { rejected = true; }
    check(rejected); passed += 1;

    const files = new PrivateImageFiles(randomIds, root);
    await writes.run(() => db.exclusive((tx) => tx.exec('CREATE TABLE IF NOT EXISTS verification_rows(key TEXT PRIMARY KEY,value TEXT NOT NULL);')));
    let saved = await db.get<{ value: string }>('SELECT value FROM verification_rows WHERE key=?', ['image']);
    if (!saved) {
      const input = new File(Paths.cache, 'verification-storage-input.png');
      if (!input.exists) input.create();
      await input.write(storagePng);
      const draft = await files.stage(input.uri, { width: 1, height: 1, mimeType: 'image/png' });
      const promotion = await createPrivateImageStore(files).finalize(draft, documentId, 1);
      check(promotion.ok);
      try {
        check(!(await files.removeStored(promotion.value.image, async () => false)));
        await writes.run(() => db.exclusive(async (tx) => {
          await tx.run(`INSERT INTO documents(id,title,image_key,image_width,image_height,image_mime,image_bytes,image_revision,source,created_at,updated_at,revision)
            VALUES (?,?,?,1,1,'image/png',?,1,'gallery',1,1,1)`, [documentId, 'Synthetic storage fixture', promotion.value.image.key, promotion.value.bytes]);
          await tx.run('INSERT INTO verification_rows(key,value) VALUES (?,?)', ['image', JSON.stringify(promotion.value.image)]);
        }));
        check(files.discardDraft(draft));
      } finally { promotion.value.release(); }
      saved = await db.get<{ value: string }>('SELECT value FROM verification_rows WHERE key=?', ['image']);
    }
    check(saved);
    const image = stored(saved.value);
    const lease = await files.lease(image);
    try {
      check(new File(lease.uri).size === storagePng.length);
      check(!(await files.removeStored(image, async () => false)));
    } finally { lease.release(); }
    check(!(await files.removeStored(image, async () => true)));
    passed += 1;

    await writes.run(() => db.exclusive((tx) => tx.run(`INSERT INTO search_projection(document_id,title_folded,ocr_folded) VALUES (?,?,'')
      ON CONFLICT(document_id) DO UPDATE SET title_folded=excluded.title_folded`, [documentId, 'kiem chung luu tru'])));
    check((await db.all('SELECT rowid FROM document_search WHERE document_search MATCH ?', ['"kiem"* AND "tru"*'])).length === 1);
    passed += 1;

    let rollbackRejected = false;
    try {
      await writes.run(() => db.exclusive(async (tx) => {
        await tx.run('UPDATE search_projection SET title_folded=? WHERE document_id=?', ['rollback sentinel', documentId]);
        await tx.exec('INSERT INTO verification_missing_table VALUES (1)');
      }));
    } catch { rollbackRejected = true; }
    check(rollbackRejected);
    check((await db.all('SELECT rowid FROM document_search WHERE document_search MATCH ?', ['kiem'])).length === 1);
    check((await db.all('SELECT rowid FROM document_search WHERE document_search MATCH ?', ['sentinel'])).length === 0);
    passed += 1;

    const upgrade = [...migrations, { version: migrations.length + 1, apply: async (tx: SqlExecutor) => {
      await tx.exec('CREATE TABLE verification_partial(value INTEGER); DELETE FROM verification_rows;');
      throw new Error('ControlledMigrationFailure');
    } }];
    const failed = await migrateDatabase(db, writes, upgrade);
    check(!failed.ok && failed.error.code === 'MigrationFailed');
    check((await db.get<{ user_version: number }>('PRAGMA user_version'))?.user_version === migrations.length);
    check((await db.get<{ value: string }>('SELECT value FROM verification_rows WHERE key=?', ['image']))?.value === saved.value);
    check(!(await db.get("SELECT name FROM sqlite_master WHERE name='verification_partial'")));
    const snapshot = await SQLite.openDatabaseAsync(`${databaseName}.preupgrade`, { useNewConnection: true });
    try { check((await snapshot.getFirstAsync<{ value: string }>('SELECT value FROM verification_rows WHERE key=?', ['image']))?.value === saved.value); }
    finally { await snapshot.closeAsync(); }
    passed += 1;

    let unavailable = false;
    try { const missing = await files.lease({ ...image, key: 'missing_generated_probe' }); missing.release(); }
    catch (error) { unavailable = safeFileFailure(error).code === 'FileUnavailable'; }
    check(unavailable); passed += 1;
  } catch { throw new Error(`StorageProbe${passed + 1}`); }
  finally { await db.close(); }
  const reopened = await verifyStorageRestart();
  check(reopened.passed === reopened.total);
  passed += 1;
  return { passed, total: 8 };
}

/** Read-only assertions after a real force-stop/relaunch. Never seeds missing data. */
export async function verifyStorageRestart() {
  const db = await openSqlDatabase(databaseName);
  try {
    check((await db.get<{ user_version: number }>('PRAGMA user_version'))?.user_version === migrations.length);
    const row = await db.get<{ value: string }>('SELECT value FROM verification_rows WHERE key=?', ['image']);
    check(row);
    const files = new PrivateImageFiles(randomIds, root);
    const lease = await files.lease(stored(row.value));
    try { check(new File(lease.uri).size === storagePng.length); } finally { lease.release(); }
    check((await db.all('SELECT rowid FROM document_search WHERE document_search MATCH ?', ['kiem'])).length === 1);
    return { passed: 3, total: 3 };
  } finally { await db.close(); }
}
