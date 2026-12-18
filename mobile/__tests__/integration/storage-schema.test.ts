import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { NodeSqlDatabase } from '../support/NodeSqlDatabase';
import { migrateDatabase, migrations } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import type { SqlExecutor } from '../../src/core/infrastructure/database/SqlDatabase';

let db: NodeSqlDatabase;
let directory: string;
beforeEach(() => {
  directory = mkdtempSync(path.join(tmpdir(), 'sss-sql-'));
  db = new NodeSqlDatabase(path.join(directory, 'test.db'), path.join(directory, 'backup.db'));
});
afterEach(async () => {
  await db.close();
  if (path.dirname(directory) !== path.resolve(tmpdir()) || !path.basename(directory).startsWith('sss-sql-')) throw new Error('Unsafe host fixture');
  rmSync(directory, { recursive: true, force: true });
});
const insert = (id = 'doc', title = 'Lecture') => db.run(`INSERT INTO documents
  (id,title,image_key,image_width,image_height,image_mime,image_bytes,image_revision,source,created_at,updated_at,revision)
  VALUES (?,?,?,1,1,'image/png',68,1,'gallery',1,1,1)`, [id, title, `image_${id}`]);

test('fresh migration, FTS and FK/uniqueness checks run against actual host SQL', async () => {
  expect(await migrateDatabase(db, new WriteCoordinator())).toEqual({ ok: true, value: migrations.length });
  expect(await db.get('PRAGMA foreign_keys')).toEqual({ foreign_keys: 1 });
  await insert();
  await db.run('INSERT INTO search_projection(document_id,title_folded) VALUES (?,?)', ['doc', 'ky thuat dien tu']);
  expect(await db.all('SELECT rowid FROM document_search WHERE document_search MATCH ?', ['"dien"*'])).toHaveLength(1);
  await expect(db.run('INSERT INTO search_projection(document_id,title_folded) VALUES (?,?)', ['doc', 'duplicate'])).rejects.toThrow();
  await expect(db.run('INSERT INTO search_projection(document_id,title_folded) VALUES (?,?)', ['missing', 'bad'])).rejects.toThrow();
  await expect(insert('invalid', '   ')).rejects.toThrow();
  await expect(db.run("INSERT INTO ocr_records(document_id,image_revision,state) VALUES ('doc',1,'processing')")).rejects.toThrow();
  await db.run("INSERT INTO ocr_records(document_id,image_revision,state) VALUES ('doc',1,'pending')");
  await db.run("UPDATE search_projection SET title_folded='toan hoc' WHERE document_id='doc'");
  expect(await db.all('SELECT rowid FROM document_search WHERE document_search MATCH ?', ['dien'])).toHaveLength(0);
  expect(await db.all('SELECT rowid FROM document_search WHERE document_search MATCH ?', ['toan'])).toHaveLength(1);
  await db.run("DELETE FROM documents WHERE id='doc'");
  expect(await db.all('SELECT * FROM ocr_records')).toHaveLength(0);
  expect(await db.all('SELECT rowid FROM document_search WHERE document_search MATCH ?', ['toan'])).toHaveLength(0);
});

test('transaction failure rolls back source and FTS projection together', async () => {
  await migrateDatabase(db, new WriteCoordinator());
  await expect(db.exclusive(async (tx) => {
    await insert();
    await tx.run('INSERT INTO search_projection(document_id,title_folded) VALUES (?,?)', ['doc', 'sentinel']);
    throw new Error('controlled commit boundary');
  })).rejects.toThrow('controlled');
  expect(await db.all('SELECT * FROM documents')).toHaveLength(0);
  expect(await db.all("SELECT rowid FROM document_search WHERE document_search MATCH 'sentinel'")).toHaveLength(0);
});

test('upgrade snapshots WAL-aware data and failed migration retains rows/version', async () => {
  await migrateDatabase(db, new WriteCoordinator());
  await insert();
  const failing = [...migrations, { version: migrations.length + 1, apply: async (tx: SqlExecutor) => {
    await tx.exec('CREATE TABLE upgrade_probe(value INTEGER);');
    await tx.run('DELETE FROM documents');
    throw new Error('controlled upgrade failure');
  } }];
  expect(await migrateDatabase(db, new WriteCoordinator(), failing)).toEqual({ ok: false, error: { code: 'MigrationFailed' } });
  expect(db.backups).toBe(1);
  expect(await db.get('PRAGMA user_version')).toEqual({ user_version: migrations.length });
  expect(await db.get('SELECT title FROM documents')).toEqual({ title: 'Lecture' });
  expect(await db.get("SELECT name FROM sqlite_master WHERE name='upgrade_probe'")).toBeNull();
  const snapshot = new NodeSqlDatabase(path.join(directory, 'backup.db'));
  try { expect(await snapshot.get('SELECT title FROM documents')).toEqual({ title: 'Lecture' }); }
  finally { await snapshot.close(); }
});

test('controlled successful upgrade retains existing rows and FTS while advancing the version', async () => {
  await migrateDatabase(db, new WriteCoordinator());
  await insert();
  await db.run('INSERT INTO search_projection(document_id,title_folded) VALUES (?,?)', ['doc', 'retained']);
  const upgraded = [...migrations, { version: migrations.length + 1, apply: (tx: SqlExecutor) => tx.exec('ALTER TABLE documents ADD COLUMN verification_note TEXT;') }];
  expect(await migrateDatabase(db, new WriteCoordinator(), upgraded)).toEqual({ ok: true, value: migrations.length + 1 });
  expect(await db.get('PRAGMA user_version')).toEqual({ user_version: migrations.length + 1 });
  expect(await db.get('SELECT title,verification_note FROM documents')).toEqual({ title: 'Lecture', verification_note: null });
  expect(await db.all("SELECT rowid FROM document_search WHERE document_search MATCH 'retained'")).toHaveLength(1);
  expect(db.backups).toBe(1);
});

test('invalid migration numbering and newer databases are refused without resetting', async () => {
  expect(await migrateDatabase(db, new WriteCoordinator(), [{ version: 2, apply: async () => undefined }])).toEqual({ ok: false, error: { code: 'InvalidMigrationRegistry' } });
  await db.exec('CREATE TABLE keep_me(value TEXT); INSERT INTO keep_me VALUES (\'preserved\'); PRAGMA user_version=9;');
  expect(await migrateDatabase(db, new WriteCoordinator())).toEqual({ ok: false, error: { code: 'SchemaTooNew' } });
  expect(await db.get('SELECT value FROM keep_me')).toEqual({ value: 'preserved' });
});

test('serialized writes wait for completion and recover after rejection', async () => {
  const writes = new WriteCoordinator();
  const order: number[] = [];
  let resume!: () => void;
  const blocked = new Promise<void>((resolve) => { resume = resolve; });
  const first = writes.run(async () => { order.push(1); await blocked; order.push(2); throw new Error('injected'); });
  const failure = expect(first).rejects.toThrow('injected');
  const next = writes.run(async () => { order.push(3); return 'committed'; });
  await Promise.resolve();
  expect(order).toEqual([1]);
  resume();
  await failure;
  expect(await next).toBe('committed');
  await writes.idle();
  expect(order).toEqual([1, 2, 3]);
});
