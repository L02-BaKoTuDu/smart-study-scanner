import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NodeSqlDatabase } from '../support/NodeSqlDatabase';
import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import type { SqlDatabase } from '../../src/core/infrastructure/database/SqlDatabase';
import { SqliteLibrary } from '../../src/features/library/data/SqliteLibrary';
import { SaveDocument } from '../../src/features/library/domain/SaveDocument';
import type { SaveInput } from '../../src/features/library/domain/documents';
import type { ImageStore } from '../../src/features/library/domain/ImageStore';
import type { StoredImageRef } from '../../src/core/contracts/images';
import { err, ok } from '../../src/core/contracts/result';
import { observeSave } from '../../src/features/library/application/observeSave';

const id = '11111111-1111-4111-8111-111111111111';
const draft = { kind: 'draft' as const, key: '22222222-2222-4222-8222-222222222222', width: 10, height: 20, mimeType: 'image/png' as const };
const input: SaveInput = { id, title: 'Bài giảng', image: draft, subjectId: null, source: 'gallery' };
function fileDouble() {
  const stored = new Map<string,StoredImageRef>();
  const release = jest.fn();
  const images: ImageStore = {
    finalize: jest.fn(async (image, documentId, revision) => {
      const ref: StoredImageRef = { ...image,kind:'stored',key:`${documentId}_${revision}_${image.key}` };
      stored.set(ref.key,ref); return ok({ image:ref,bytes:128,release });
    }),
    discardDraft: jest.fn(async () => ok(true)),
    removeUnreferenced: jest.fn(async (image, referenced) => { if (await referenced()) return ok(false); return ok(stored.delete(image.key)); }),
  };
  return { images, stored, release };
}
async function setup(database: SqlDatabase = new NodeSqlDatabase()) {
  const writes = new WriteCoordinator(); expect((await migrateDatabase(database,writes)).ok).toBe(true);
  const repository = new SqliteLibrary(database,writes), files = fileDouble();
  return { database, repository, ...files, save:new SaveDocument(repository,files.images,() => 1000) };
}

test.each(['camera','gallery'] as const)('Save observation emits %s only after new durable commit; replay and validation are excluded', async source => {
  const s=await setup(),emit=jest.fn();
  try {
    const execution=await s.save.executeWithDisposition({ ...input,source });
    expect(emit).not.toHaveBeenCalled();
    expect(await s.repository.receipt(id)).toMatchObject({ disposition:'saved' });
    expect(observeSave(execution,{ emit })).toMatchObject({ ok:true });
    observeSave(await s.save.executeWithDisposition({ ...input,source }),{ emit });
    observeSave(await s.save.executeWithDisposition({ ...input,source,title:'changed' }),{ emit });
    observeSave(await s.save.executeWithDisposition({ ...input,title:'' }),{ emit });
    expect(emit.mock.calls).toEqual([[{ name:'document.saved',attributes:{ source } }]]);
  } finally { await s.database.close(); }
});

test('confirmed rollback and file failure emit one mapped failure per accepted execution, not metadata rejection',async()=>{
  const s=await setup(),emit=jest.fn();
  try {
    jest.mocked(s.images.finalize).mockResolvedValueOnce(err({ code:'StorageFull' }));
    observeSave(await s.save.executeWithDisposition(input),{ emit });
    expect(emit).toHaveBeenLastCalledWith({ name:'document.save_failed',attributes:{ error_code:'storage_full' } });
    await s.database.exec("CREATE TRIGGER injected_failure BEFORE INSERT ON documents BEGIN SELECT RAISE(ABORT,'private failure'); END;");
    observeSave(await s.save.executeWithDisposition(input),{ emit });
    expect(emit).toHaveBeenLastCalledWith({ name:'document.save_failed',attributes:{ error_code:'database_unavailable' } });
    await s.database.exec('DROP TRIGGER injected_failure');
    observeSave(await s.save.executeWithDisposition({ ...input,subjectId:'33333333-3333-4333-8333-333333333333' }),{ emit });
    expect(emit).toHaveBeenCalledTimes(2);
  } finally { await s.database.close(); }
});

test('ack loss reconciled inside Save produces neither a new-success nor a false-failure event',async()=>{
  const s=await setup(),emit=jest.fn();
  try {
    const commit=s.repository.commit.bind(s.repository);
    jest.spyOn(s.repository,'commit').mockImplementation(async(...args)=>{ await commit(...args); throw new Error('ack lost'); });
    const execution=await s.save.executeWithDisposition(input);
    expect(execution).toMatchObject({ disposition:'receipt_replayed',result:{ ok:true } });
    observeSave(execution,{ emit }); expect(emit).not.toHaveBeenCalled();
  } finally { await s.database.close(); }
});

test('unknown acknowledgement and later recovery replay do not invent telemetry',async()=>{
  const s=await setup(),emit=jest.fn();
  try {
    const commit=s.repository.commit.bind(s.repository),receipt=s.repository.receipt.bind(s.repository); let unknown=false;
    jest.spyOn(s.repository,'commit').mockImplementation(async(...args)=>{ await commit(...args); unknown=true; throw new Error('ack lost'); });
    jest.spyOn(s.repository,'receipt').mockImplementation(async key=>{ if(unknown) throw new Error('unreadable'); return receipt(key); });
    const execution=await s.save.executeWithDisposition(input); expect(execution.disposition).toBe('unresolved'); observeSave(execution,{ emit });
    unknown=false; observeSave(await s.save.executeWithDisposition(input),{ emit }); expect(emit).not.toHaveBeenCalled();
    expect(s.images.removeUnreferenced).not.toHaveBeenCalled();
  } finally { await s.database.close(); }
});

test('throwing and absent telemetry preserve durable Save results and create no new executions',async()=>{
  const s=await setup();
  try {
    const execution=await s.save.executeWithDisposition(input);
    expect(observeSave(execution,{ emit:()=>{ throw new Error('SDK private cause'); } })).toBe(execution.result);
    expect(observeSave(execution)).toBe(execution.result);
    expect(await s.database.get('SELECT COUNT(*) AS count FROM documents')).toEqual({ count:1 });
  } finally { await s.database.close(); }
});

test('one durable save creates metadata, pending OCR, FTS title and receipt; retry needs no draft', async () => {
  const s = await setup();
  try {
    const result = await s.save.execute(input);
    expect(result).toMatchObject({ ok:true,value:{ disposition:'created',document:{ id,revision:1,imageRevision:1,createdAt:1000 } } });
    expect(await s.database.get('SELECT state,image_revision,attempt_count FROM ocr_records')).toMatchObject({ state:'pending',image_revision:1,attempt_count:0 });
    expect(await s.database.get("SELECT COUNT(*) AS count FROM document_search WHERE document_search MATCH 'bai' ")).toMatchObject({ count:1 });
    expect(await s.repository.receipt(id)).toMatchObject({ disposition:'saved' });
    jest.mocked(s.images.finalize).mockImplementation(async () => err({ code:'FileUnavailable' }));
    expect(await s.save.execute(input)).toMatchObject({ ok:true,value:{ disposition:'replayed',document:{ id } } });
    expect(s.images.finalize).toHaveBeenCalledTimes(1);
    expect(await s.database.get('SELECT COUNT(*) AS count FROM documents')).toMatchObject({ count:1 });
    expect(s.release).toHaveBeenCalledTimes(1);
  } finally { await s.database.close(); }
});

test('same-ID concurrent gestures serialize; changed frozen identity conflicts', async () => {
  const s = await setup();
  try {
    const results = await Promise.all([s.save.execute(input),s.save.execute(input),s.save.execute({ ...input,title:'Different' })]);
    expect(results[0]).toMatchObject({ ok:true,value:{ disposition:'created' } });
    expect(results[1]).toMatchObject({ ok:true,value:{ disposition:'replayed' } });
    expect(results[2]).toEqual(err({ code:'Conflict' }));
    expect(s.images.finalize).toHaveBeenCalledTimes(1);
  } finally { await s.database.close(); }
});

test('deleted receipt blocks resurrection, including after document rows disappear', async () => {
  const s = await setup();
  try {
    await s.save.execute(input);
    await s.database.exclusive(async (tx) => { await tx.run('DELETE FROM documents WHERE id=?',[id]); await tx.run("UPDATE save_receipts SET disposition='deleted' WHERE id=?",[id]); });
    expect(await s.save.execute(input)).toEqual(err({ code:'AlreadyDeleted' }));
    expect(await s.save.execute({ ...input,title:'Changed' })).toEqual(err({ code:'Conflict' }));
    expect(s.images.finalize).toHaveBeenCalledTimes(1);
  } finally { await s.database.close(); }
});

test('missing subject compensates only unreferenced final, retaining the draft', async () => {
  const s = await setup();
  try {
    expect(await s.save.execute({ ...input,subjectId:'33333333-3333-4333-8333-333333333333' })).toEqual(err({ code:'Validation',field:'subject' }));
    expect(s.stored.size).toBe(0); expect(s.images.discardDraft).not.toHaveBeenCalled();
    expect(await s.database.get('SELECT COUNT(*) AS count FROM documents')).toMatchObject({ count:0 });
  } finally { await s.database.close(); }
});

test('failure at each transaction insert rolls back documents, OCR, FTS and receipts', async () => {
  for (const table of ['documents','ocr_records','search_projection','save_receipts']) {
    const s = await setup();
    try {
      await s.database.exec(`CREATE TRIGGER injected_failure BEFORE INSERT ON ${table} BEGIN SELECT RAISE(ABORT,'private sentinel'); END;`);
      expect(await s.save.execute(input)).toEqual(err({ code:'DatabaseUnavailable' }));
      for (const name of ['documents','ocr_records','search_projection','save_receipts']) expect(await s.database.get(`SELECT COUNT(*) AS count FROM ${name}`)).toMatchObject({ count:0 });
      expect(await s.database.get('SELECT COUNT(*) AS count FROM document_search')).toMatchObject({ count:0 });
      expect(s.stored.size).toBe(0); expect(s.images.discardDraft).not.toHaveBeenCalled();
    } finally { await s.database.close(); }
  }
});

test('acknowledgement lost after COMMIT reconciles receipt before any file cleanup', async () => {
  const s = await setup();
  try {
    const exclusive = s.database.exclusive.bind(s.database);
    jest.spyOn(s.database,'exclusive').mockImplementation(async (work) => { await exclusive(work); throw new Error('ack lost sentinel'); });
    expect(await s.save.execute(input)).toMatchObject({ ok:true,value:{ disposition:'replayed',document:{ id } } });
    expect(s.images.removeUnreferenced).not.toHaveBeenCalled(); expect(s.stored.size).toBe(1);
  } finally { await s.database.close(); }
});

test('unreadable outcome after ambiguous commit preserves final and draft for retry', async () => {
  const s = await setup();
  try {
    const commit = s.repository.commit.bind(s.repository), receipt = s.repository.receipt.bind(s.repository);
    let unknown = false;
    jest.spyOn(s.repository,'commit').mockImplementation(async (...args) => { await commit(...args); unknown=true; throw new Error('ack lost'); });
    jest.spyOn(s.repository,'receipt').mockImplementation(async (key) => { if (unknown) throw new Error('read failed'); return receipt(key); });
    expect(await s.save.execute(input)).toEqual(err({ code:'DatabaseUnavailable' }));
    expect(s.images.removeUnreferenced).not.toHaveBeenCalled(); expect(s.stored.size).toBe(1);
    expect(s.images.discardDraft).not.toHaveBeenCalled(); expect(s.release).toHaveBeenCalledTimes(1);
    unknown=false;
    expect(await s.save.execute(input)).toMatchObject({ ok:true,value:{ disposition:'replayed' } });
  } finally { await s.database.close(); }
});

test('promotion failure never opens a save transaction; failed compensation is queued', async () => {
  const s = await setup();
  try {
    jest.mocked(s.images.finalize).mockResolvedValueOnce(err({ code:'StorageFull' }));
    const commit = jest.spyOn(s.repository,'commit');
    expect(await s.save.execute(input)).toEqual(err({ code:'StorageFull' })); expect(commit).not.toHaveBeenCalled();
    await s.database.exec("CREATE TRIGGER injected_failure BEFORE INSERT ON documents BEGIN SELECT RAISE(ABORT,'failed'); END;");
    jest.mocked(s.images.removeUnreferenced).mockResolvedValueOnce(err({ code:'FileUnavailable' }));
    expect(await s.save.execute(input)).toEqual(err({ code:'DatabaseUnavailable' }));
    expect(await s.database.get('SELECT COUNT(*) AS count FROM file_gc')).toMatchObject({ count:1 });
  } finally { await s.database.close(); }
});

test('throwing observer cannot change committed success or block other observers', async () => {
  const s = await setup();
  try {
    const observed = jest.fn(); s.repository.subscribe(() => { throw new Error('observer'); });
    const unsubscribe = s.repository.subscribe(observed);
    expect(await s.save.execute(input)).toMatchObject({ ok:true }); expect(observed).toHaveBeenCalledTimes(1);
    unsubscribe(); await s.save.execute(input); expect(observed).toHaveBeenCalledTimes(1);
  } finally { await s.database.close(); }
});

test('promotion lease spans commit and acknowledgement before releasing exactly once', async () => {
  const s=await setup();
  try {
    const commit=s.repository.commit.bind(s.repository);
    jest.spyOn(s.repository,'commit').mockImplementation(async (...args) => {
      expect(s.release).not.toHaveBeenCalled();
      const result=await commit(...args);
      expect(s.release).not.toHaveBeenCalled(); return result;
    });
    expect(await s.save.execute(input)).toMatchObject({ ok:true });
    expect(s.release).toHaveBeenCalledTimes(1);
  } finally { await s.database.close(); }
});

test('subject pages derive real local counts and keep subject/uncategorized scopes distinct', async () => {
  const s=await setup();
  const biology='33333333-3333-4333-8333-333333333333', math='44444444-4444-4444-8444-444444444444';
  try {
    await s.database.run('INSERT INTO subjects(id,display_name,normalized_name,created_at,updated_at,revision) VALUES(?,?,?,?,?,?)',[biology,'Biology','biology',0,0,1]);
    await s.database.run('INSERT INTO subjects(id,display_name,normalized_name,created_at,updated_at,revision) VALUES(?,?,?,?,?,?)',[math,'Mathematics','mathematics',0,0,1]);
    expect(await s.save.execute({ ...input,subjectId:math })).toMatchObject({ ok:true });
    expect(await s.save.execute({ ...input,id:'55555555-5555-4555-8555-555555555555' })).toMatchObject({ ok:true });
    const first=await s.repository.subjects({ limit:1 });
    expect(first).toMatchObject({ ok:true,value:{ items:[{ id:biology,count:0 }] } });
    if (!first.ok || !first.value.next) throw new Error('Expected subject cursor');
    expect(await s.repository.subjects({ limit:1,after:first.value.next })).toEqual(ok({ items:[{ id:math,displayName:'Mathematics',count:1,revision:1 }],next:null }));
    expect(await s.repository.list({ scope:{ kind:'subject',id:math } })).toMatchObject({ ok:true,value:{ items:[{ id,subjectName:'Mathematics' }] } });
    expect(await s.repository.list({ scope:{ kind:'uncategorized' } })).toMatchObject({ ok:true,value:{ items:[{ id:'55555555-5555-4555-8555-555555555555',subjectId:null }] } });
    expect(await s.repository.uncategorizedCount()).toEqual(ok(1));
  } finally { await s.database.close(); }
});

test('real file-backed SQLite survives close/reopen; keyset pagination uses effective date then ID', async () => {
  const directory=mkdtempSync(join(tmpdir(),'scanner-save-')), path=join(directory,'library.db');
  const s = await setup(new NodeSqlDatabase(path));
  try {
    await s.save.execute(input);
    await s.save.execute({ ...input,id:'44444444-4444-4444-8444-444444444444',capturedAt:500 });
    await s.save.execute({ ...input,id:'55555555-5555-4555-8555-555555555555' });
    await s.database.close();
    const reopened=new NodeSqlDatabase(path), repository=new SqliteLibrary(reopened,new WriteCoordinator());
    try {
      expect(await repository.get(id)).toMatchObject({ ok:true,value:{ id,title:input.title,image:{ key:expect.stringContaining(id) },ocrState:'pending' } });
      const first=await repository.list({ scope:{ kind:'all' },limit:1 });
      expect(first).toMatchObject({ ok:true,value:{ items:[{ id:'55555555-5555-4555-8555-555555555555' }] } });
      if (!first.ok || !first.value.next) throw new Error('Expected cursor');
      expect(await repository.list({ scope:{ kind:'all' },limit:2,after:first.value.next })).toMatchObject({ ok:true,value:{ items:[{ id },{ id:'44444444-4444-4444-8444-444444444444' }],next:null } });
      expect(await repository.uncategorizedCount()).toEqual(ok(3));
      expect(await repository.list({ scope:{ kind:'all' },limit:101 })).toEqual(err({ code:'Validation',field:'query' }));
    } finally { await reopened.close(); }
  } finally { try { await s.database.close(); } catch { /* Already reopened above. */ } rmSync(directory,{ recursive:true,force:true }); }
});
