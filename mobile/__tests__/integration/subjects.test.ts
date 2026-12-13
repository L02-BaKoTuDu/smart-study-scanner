import { NodeSqlDatabase } from '../support/NodeSqlDatabase';
import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { SqliteSubjects } from '../../src/features/library/data/SqliteSubjects';
import { SqliteLibrary } from '../../src/features/library/data/SqliteLibrary';
import { SaveDocument } from '../../src/features/library/domain/SaveDocument';
import type { Subject } from '../../src/features/library/domain/subjects';
import type { SubjectCursor, SubjectSort } from '../../src/features/library';
import { ok, type Result } from '../../src/core/contracts/result';
import type { LibraryError } from '../../src/features/library';
function value<T>(r:Result<T,LibraryError>):T { if(!r.ok) throw new Error(r.error.code); return r.value; }
const uuid=(n:number)=>`${n.toString().padStart(8,'0')}-1111-4111-8111-111111111111`;
async function setup() {
  const database=new NodeSqlDatabase(),writes=new WriteCoordinator(); expect((await migrateDatabase(database,writes)).ok).toBe(true);
  let seq=0,time=1000; const hint=jest.fn(),repository=new SqliteLibrary(database,writes),subjects=new SqliteSubjects(database,writes,{ next:()=>uuid(++seq) },()=>time++,()=>{ repository.publish(); hint(); });
  const files=new Map<string,boolean>();
  const save=new SaveDocument(repository,{
    async finalize(image,id) { const stored={ ...image,kind:'stored' as const,key:`${id}_1_${image.key}` }; files.set(stored.key,true); return ok({ image:stored,bytes:128,release:()=>undefined }); },
    async discardDraft() { return ok(true); },async removeUnreferenced(image) { files.delete(image.key); return ok(true); },
  },()=>time++);
  return { database,subjects,repository,hint,save,files };
}
test('create/rename validates canonical duplicates, preserves metadata and rejects stale/virtual writes',async () => {
  const s=await setup(); try {
    const a=value(await s.subjects.create('  Toa\u0301n\t HỌC ')); expect(a).toMatchObject({ displayName:'Toán HỌC',revision:1,count:0 });
    expect(await s.subjects.create('TOÁN học')).toMatchObject({ ok:false,error:{ code:'DuplicateSubject' } });
    expect((await s.subjects.create('Toan học')).ok).toBe(true);
    await s.database.run("UPDATE subjects SET code='M1',color='#fff',description='retained' WHERE id=?",[a.id]);
    const renamed=value(await s.subjects.rename(a.id,1,'Đại số')); expect(renamed).toMatchObject({ revision:2,code:'M1',description:'retained',createdAt:a.createdAt });
    expect(await s.subjects.rename(a.id,1,'stale')).toMatchObject({ ok:false,error:{ code:'Conflict' } });
    expect(await s.subjects.rename(a.id,2,'TOAN HỌC')).toMatchObject({ ok:false,error:{ code:'DuplicateSubject' } });
    expect(await s.subjects.delete(a.id,1)).toMatchObject({ ok:false,error:{ code:'Conflict' } });
    for(const op of [s.subjects.rename('uncategorized',1,'x'),s.subjects.delete('uncategorized',1),s.subjects.create(' ')]) expect(await op).toMatchObject({ ok:false,error:{ code:'Validation' } });
    expect(s.hint).toHaveBeenCalledTimes(3);
  } finally { await s.database.close(); }
});
test('concurrent duplicate creates and stale renames serialize on the shared write queue',async () => {
  const s=await setup(); try {
    const created=await Promise.all([s.subjects.create('Physics'),s.subjects.create('PHYSICS')]); expect(created.filter(r=>r.ok)).toHaveLength(1);
    const a=value(created[0]); const renamed=await Promise.all([s.subjects.rename(a.id,1,'A'),s.subjects.rename(a.id,1,'B')]);
    expect(renamed.filter(r=>r.ok)).toHaveLength(1); expect(renamed[1]).toMatchObject({ ok:false,error:{ code:'Conflict' } });
  } finally { await s.database.close(); }
});
async function savedFixture(s:Awaited<ReturnType<typeof setup>>,subject:Subject) {
  const saved=value(await s.save.execute({ id:uuid(90),title:'Preserved fixture',subjectId:subject.id,source:'gallery',image:{ kind:'draft',key:uuid(91),width:1,height:1,mimeType:'image/png' } }));
  await s.database.run("UPDATE ocr_records SET state='completed',text='Synthetic OCR kept',engine_id='fixture',finished_at=1001,ocr_revision=1 WHERE document_id=?",[saved.document.id]);
  await s.database.run("UPDATE search_projection SET ocr_folded='synthetic ocr kept' WHERE document_id=?",[saved.document.id]);
  await s.database.run("INSERT INTO catalog_origins VALUES('fixture','local',?)",[subject.id]);
  return saved.document;
}
test('delete atomically unassigns docs and preserves image/OCR/FTS/receipt; retry receipt still returns current doc',async () => {
  const s=await setup(); try {
    const a=value(await s.subjects.create('Delete me')),doc=await savedFixture(s,a);
    expect(value(await s.subjects.get(a.id)).count).toBe(1);
    value(await s.subjects.delete(a.id,1));
    expect(value(await s.repository.get(doc.id))).toMatchObject({ subjectId:null,subjectName:null,revision:2,image:doc.image,ocrText:'Synthetic OCR kept',ocrState:'completed',imageRevision:1 });
    expect(value(await s.repository.uncategorizedCount())).toBe(1); expect(value(await s.repository.subjects()).items).toEqual([]);
    expect(await s.database.get('SELECT COUNT(*) AS n FROM catalog_origins')).toMatchObject({ n:0 });
    expect(await s.database.get("SELECT COUNT(*) AS n FROM document_search WHERE document_search MATCH 'synthetic' ")).toMatchObject({ n:1 });
    expect(await s.repository.receipt(doc.id)).toMatchObject({ disposition:'saved' }); expect(s.files.get(doc.image.key)).toBe(true);
    expect(await s.save.execute({ id:doc.id,title:doc.title,subjectId:a.id,source:'gallery',image:{ kind:'draft',key:uuid(91),width:1,height:1,mimeType:'image/png' } })).toMatchObject({ ok:true,value:{ disposition:'replayed',document:{ subjectId:null,revision:2 } } });
    expect(await s.subjects.delete(a.id,1)).toMatchObject({ ok:false,error:{ code:'NotFound' } });
  } finally { await s.database.close(); }
});
test('failure after unassignment rolls back subject/document revision, OCR, origins and counts',async () => {
  const s=await setup(); try {
    const a=value(await s.subjects.create('Rollback')),doc=await savedFixture(s,a); s.hint.mockClear();
    await s.database.exec("CREATE TRIGGER reject_delete BEFORE DELETE ON subjects BEGIN SELECT RAISE(ABORT,'private failure'); END;");
    expect(await s.subjects.delete(a.id,1)).toMatchObject({ ok:false,error:{ code:'DatabaseUnavailable' } });
    expect(value(await s.repository.get(doc.id))).toMatchObject({ subjectId:a.id,revision:1,ocrText:'Synthetic OCR kept' });
    expect(value(await s.subjects.get(a.id)).count).toBe(1); expect(value(await s.repository.uncategorizedCount())).toBe(0);
    expect(await s.database.get('SELECT COUNT(*) AS n FROM catalog_origins')).toMatchObject({ n:1 }); expect(s.hint).not.toHaveBeenCalled(); expect(s.files.get(doc.image.key)).toBe(true);
  } finally { await s.database.close(); }
});
test.each<SubjectSort>(['name-asc','name-desc','created-asc','created-desc'])('bounded keyset pagination %s has no gaps/tie duplicates',async sort => {
  const s=await setup(); try {
    for(const name of ['Z','A','M','B']) value(await s.subjects.create(name));
    if(sort.startsWith('created')) await s.database.run('UPDATE subjects SET created_at=1000,updated_at=2000');
    const ids:string[]=[],names:string[]=[]; let after:SubjectCursor|undefined;
    do { const page=value(await s.repository.subjects({ limit:1,sort,after })); ids.push(...page.items.map(x=>x.id)); names.push(...page.items.map(x=>x.displayName)); after=page.next ?? undefined; } while(after);
    expect(new Set(ids).size).toBe(4); expect(ids).toHaveLength(4);
    if(sort==='name-asc') expect(names).toEqual(['A','B','M','Z']); if(sort==='name-desc') expect(names).toEqual(['Z','M','B','A']);
    if(sort.startsWith('created')) { const expected=[...ids].sort(); if(sort.endsWith('desc')) expected.reverse(); expect(ids).toEqual(expected); }
    expect(await s.repository.subjects({ sort,after:{ sort:'created-desc',value:1000,id:uuid(1) } })).toMatchObject(sort==='created-desc' ? { ok:true } : { ok:false });
  } finally { await s.database.close(); }
});
