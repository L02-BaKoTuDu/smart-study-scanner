import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { BatchImport } from '../../src/features/capture/domain/BatchImport';
import { SqliteBatchStore } from '../../src/features/capture/data/SqliteBatchStore';
import { ImageFileFailure, PrivateImageFiles } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { migrateDatabase, migrations } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { createLibraryModule } from '../../src/features/library/module';
import { createOcrWorker } from '../../src/features/ocr/module';
import { FakeOcrEngine, type FakeStep } from '../../test-support/ocr/FakeOcrEngine';
import { FakeTelemetry } from '../../test-support/monitoring/FakeTelemetry';
import { NodeSqlDatabase } from '../support/NodeSqlDatabase';
import { files, resetFiles } from '../support/FakeFiles';
import type { DraftImageRef } from '../../src/core/contracts/images';
import type { DocumentCommands } from '../../src/features/library';
import { deferred } from '../../test-support/testing/deferred';
import { err } from '../../src/core/contracts/result';

jest.mock('expo-file-system', () => jest.requireActual('../support/FakeFiles'));
const png = new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,0]);
const source = 'file:///gallery/m4.png';
const info = { width: 1, height: 1, mimeType: 'image/png' as const };

let directory: string;
let sequence: number;
let database: NodeSqlDatabase;
const ids = { next: () => `70000000-0000-4000-8000-${String(++sequence).padStart(12,'0')}` };
beforeEach(() => {
  resetFiles(); files.set(source, png);
  sequence = 0;
  directory = mkdtempSync(path.join(tmpdir(), 'sss-batch-'));
});
afterEach(async () => {
  await database.close();
  if (path.dirname(directory) !== path.resolve(tmpdir()) || !path.basename(directory).startsWith('sss-batch-')) throw new Error('Unsafe host fixture');
  rmSync(directory, { recursive: true, force: true });
});
async function setup() {
  database = new NodeSqlDatabase(path.join(directory, 'batch.db'), path.join(directory, 'backup.db'));
  const writes = new WriteCoordinator();
  expect((await migrateDatabase(database, writes)).ok).toBe(true);
  const images = new PrivateImageFiles(ids, 'verification-batch-test', async () => ({ width: 1, height: 1 }));
  const telemetry = new FakeTelemetry();
  const library = createLibraryModule({ database, writes, files: images, ids, now: () => 1, telemetry });
  const store = new SqliteBatchStore(database, writes);
  const selection: DraftImageRef[] = [];
  const media = {
    async pickBatch(limit: number) {
      const picked = selection.splice(0, limit);
      return { images: picked, selected: picked.length, error: null };
    },
    collectBatchDrafts: images.collectBatchDrafts.bind(images),
  };
  const create = (commands: DocumentCommands = library.commands) => new BatchImport(store, media, commands, ids);
  async function stage(count: number) {
    for (let i = 0; i < count; i++) selection.push(await images.stage(source, info, 'batch'));
  }
  return { images, telemetry, library, store, create, stage, writes };
}

test('confirm reordered and removed photos, preserve partial save, restart and retry by stable ID, with per-image OCR and accepted Save telemetry', async () => {
  let s = await setup();
  const subject = await s.library.subjects.create('Batch subject');
  if (!subject.ok) throw new Error('Fixture subject failed');
  let batch = s.create();
  await batch.open(subject.value.id);
  await s.stage(4);
  await batch.pick();
  const first = batch.getSnapshot().manifest!.items;
  await batch.move(first[2].id, -1);
  await batch.remove(first[1].id);
  expect(batch.getSnapshot().manifest?.items.map(item => item.id)).toEqual([first[0].id, first[2].id, first[3].id]);

  const promote = s.images.promote.bind(s.images);
  let attempts = 0;
  s.images.promote = async (...args) => {
    if (++attempts === 2) throw new ImageFileFailure('StorageFull');
    return promote(...args);
  };
  await batch.confirm('Lecture', subject.value.id);
  const partial = (await s.store.read())!;
  expect(partial.items.map(item => [item.title, item.status])).toEqual([['Lecture 1','saved'],['Lecture 2','failed'],['Lecture 3','pending']]);
  expect(s.telemetry.events.map(event => event.name)).toEqual(['document.saved','document.save_failed']);
  await batch.dispose();
  await database.close();

  s = await setup();
  batch = s.create();
  await batch.open(null);
  expect(batch.getSnapshot().manifest?.subjectId).toBe(subject.value.id);
  await batch.retry();
  expect((await s.store.read())?.items.map(item => item.id)).toEqual(partial.items.map(item => item.id));
  expect((await s.store.read())?.items.map(item => item.status)).toEqual(['saved','saved','saved']);
  expect(s.telemetry.events.map(event => event.name)).toEqual(['document.saved','document.saved']);
  await batch.retry();
  expect(s.telemetry.events).toHaveLength(2);
  const docs = await s.library.queries.list({ scope: { kind: 'subject', id: subject.value.id } });
  if (!docs.ok) throw new Error('Fixture query failed');
  expect(docs.value.items.map(item => item.title).sort()).toEqual(['Lecture 1','Lecture 2','Lecture 3']);
  const scripts = new Map<string, FakeStep[]>();
  for (const doc of docs.value.items) scripts.set(doc.image.key, [doc.title.endsWith('1') ? { kind:'success', text:'Điện tử' } :
    doc.title.endsWith('2') ? { kind:'success', text:'' } : { kind:'failure', code:'RecognitionFailed' }]);
  const { runner } = createOcrWorker({ engine: new FakeOcrEngine(scripts), work:s.library.ocrWork, changes:s.library.ocrChanges, owner:ids.next() });
  await runner.start({ initiallyActive:true });
  await runner.settled();
  const states = await database.all<{ state:string }>('SELECT state FROM ocr_records ORDER BY state');
  expect(states.map(row => row.state)).toEqual(['completed','failed','no_text']);
  expect(await s.library.queries.search({ scope:{ kind:'subject',id:subject.value.id }, match:'"dien"*' }))
    .toMatchObject({ value:{ items:[{ id:partial.items[0].id }] } });
  await runner.stop();
  await batch.finish();
  expect(await s.store.read()).toBeNull();
  expect([...files.keys()].filter(key => key.includes('/drafts/batch_'))).toHaveLength(0);
  expect(files.has(source)).toBe(true);
});

test('receipt reconciliation after lost progress acknowledgement never recreates a deleted item', async () => {
  const s = await setup(), batch = s.create();
  await batch.open(null); await s.stage(3); await batch.pick();
  const write = s.store.write.bind(s.store);
  s.store.write = async manifest => {
    if (manifest?.items.some(item => item.status === 'saved')) throw new Error('Lost progress write');
    await write(manifest);
  };
  await batch.confirm('Interrupted', null);
  expect(batch.getSnapshot().loaded).toBe(false);
  const persisted = (await s.store.read())!;
  const saved = await s.library.queries.get(persisted.items[0].id);
  if (!saved.ok) throw new Error('Expected committed document');
  expect(await s.library.management.delete({ id:saved.value.id, revision:saved.value.revision })).toMatchObject({ ok:true });
  s.store.write = write;
  await batch.open(null);
  expect(batch.getSnapshot().manifest?.items[0].status).toBe('deleted');
  await batch.retry();
  expect((await s.store.read())?.items.map(item => item.status)).toEqual(['deleted','saved','saved']);
  expect(await database.get('SELECT COUNT(*) AS n FROM documents')).toEqual({ n:2 });
  expect(s.telemetry.events.filter(event => event.name === 'document.saved')).toHaveLength(3);
});

test('cancel during an in-flight save keeps its commit and removes only unsaved batch drafts', async () => {
  const s = await setup();
  const started = deferred<void>(), resume = deferred<void>();
  const commands = { ...s.library.commands, async save(input: Parameters<DocumentCommands['save']>[0]) {
    started.resolve(); await resume.promise;
    return s.library.commands.save(input);
  } };
  const batch = s.create(commands);
  const single = await s.images.stage(source, info);
  await batch.open(null); await s.stage(3); await batch.pick();
  const running = batch.confirm('Cancel', null);
  await started.promise;
  const cancel = batch.cancel();
  resume.resolve();
  await running; await cancel;
  expect((await s.store.read())?.items.map(item => item.status)).toEqual(['saved','discarded','discarded']);
  expect(await database.get('SELECT COUNT(*) AS n FROM documents')).toEqual({ n:1 });
  expect([...files.keys()].filter(key => key.includes('/drafts/batch_'))).toHaveLength(0);
  const lease = await s.images.lease(single);
  lease.release();
  expect(files.has(source)).toBe(true);
});

test('unknown receipt prevents retry and cancellation from discarding drafts until confirmed', async () => {
  const s = await setup();
  const commands = { ...s.library.commands, getSaveOutcome: jest.fn<ReturnType<DocumentCommands['getSaveOutcome']>, Parameters<DocumentCommands['getSaveOutcome']>>().mockResolvedValue(err({code:'DatabaseUnavailable'})) };
  const batch = s.create(commands);
  await batch.open(null); await s.stage(2); await batch.pick();
  await batch.confirm('Unknown', null); await batch.cancel();
  expect((await s.store.read())?.phase).toBe('confirmed');
  expect([...files.keys()].filter(key => key.includes('/drafts/batch_'))).toHaveLength(2);
  expect(await database.get('SELECT COUNT(*) AS n FROM documents')).toEqual({ n:0 });
  commands.getSaveOutcome.mockImplementation(s.library.commands.getSaveOutcome);
  await batch.retry();
  expect((await s.store.read())?.items.map(item => item.status)).toEqual(['saved','saved']);
});

test('actual version 1 database upgrades to the batch schema without losing data', async () => {
  database = new NodeSqlDatabase(path.join(directory, 'old.db'), path.join(directory, 'backup.db'));
  const writes = new WriteCoordinator();
  expect((await migrateDatabase(database,writes,migrations.slice(0,1))).ok).toBe(true);
  await database.run("INSERT INTO subjects(id,display_name,normalized_name,created_at,updated_at,revision) VALUES (?,'Existing','existing',1,1,1)", [ids.next()]);
  expect(await migrateDatabase(database,writes)).toEqual({ok:true,value:2});
  expect(await database.get('SELECT display_name FROM subjects')).toEqual({display_name:'Existing'});
  expect(await new SqliteBatchStore(database,writes).read()).toBeNull();
  expect(database.backups).toBe(1);
});

test('a missing staged image can be reselected only for the original unsaved identity', async () => {
  const s = await setup(), batch = s.create();
  await batch.open(null); await s.stage(2); await batch.pick();
  const original = batch.getSnapshot().manifest!.items;
  expect(s.images.discardDraft(original[0].image)).toBe(true);
  await batch.confirm('Replacement', null);
  expect((await s.store.read())?.items.map(item => [item.status,item.error])).toEqual([['failed','FileUnavailable'],['saved',null]]);
  await s.stage(1);
  await batch.replaceMissing(original[0].id);
  const replaced = (await s.store.read())!.items[0];
  expect(replaced.id).toBe(original[0].id);
  expect(replaced.title).toBe('Replacement 1');
  expect(replaced.image.key).not.toBe(original[0].image.key);
  await batch.retry();
  expect((await s.store.read())?.items.map(item => item.status)).toEqual(['saved','saved']);
  expect(await database.get('SELECT COUNT(*) AS n FROM save_receipts')).toEqual({n:2});
});
