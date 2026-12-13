import { File, Paths } from 'expo-file-system';
import { randomIds } from '../../src/core/infrastructure/randomIds';
import { openSqlDatabase } from '../../src/core/infrastructure/database/openDatabase';
import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { PrivateImageFiles } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { createLibraryModule } from '../../src/features/library/module';
import { storagePng } from './storageFixture';
import type { Result } from '../../src/core/contracts/result';
function check(value:unknown):asserts value { if(!value) throw new Error('SubjectProbeFailed'); }
function value<T,E>(result:Result<T,E>):T { check(result.ok); return result.value; }
async function open() {
  const database=await openSqlDatabase('verification-subjects.db'),writes=new WriteCoordinator();
  check((await migrateDatabase(database,writes)).ok);
  const files=new PrivateImageFiles(randomIds,'verification-subjects'),library=createLibraryModule({ database,writes,files,now:Date.now,ids:randomIds });
  return { database,writes,files,library };
}
export async function runSubjectSmoke() {
  const s=await open(); let passed=0;
  try {
    const suffix=randomIds.next(),name=`Native Toán ${suffix}`;
    const subject=value(await s.library.subjects.create(`  ${name}\t `)); check(subject.displayName===name && subject.count===0); passed++;
    const duplicate=await s.library.subjects.create(name.toUpperCase()); check(!duplicate.ok && duplicate.error.code==='DuplicateSubject');
    const blank=await s.library.subjects.create(' \n '); check(!blank.ok && blank.error.code==='Validation'); passed++;
    const renamed=value(await s.library.subjects.rename(subject.id,1,`Renamed ${suffix}`)); check(renamed.revision===2);
    const conflict=await s.library.subjects.delete(subject.id,1); check(!conflict.ok && conflict.error.code==='Conflict'); passed++;
    const source=new File(Paths.cache,'verification-subject-source.png'); if(!source.exists) source.create(); await source.write(storagePng);
    const draft=await s.files.stage(source.uri,{ width:1,height:1,mimeType:'image/png' });
    const saved=value(await s.library.commands.save({ id:randomIds.next(),image:draft,title:'Synthetic subject preservation fixture',source:'gallery',subjectId:subject.id }));
    check(value(await s.library.subjectQueries.get(subject.id)).count===1); passed++;
    // Controlled OCR completion fixture only. Subject operations never write OCR.
    await s.database.run("UPDATE ocr_records SET state='completed',text='Synthetic text kept',engine_id='fixture',finished_at=?,ocr_revision=1 WHERE document_id=?",[Date.now(),saved.document.id]);
    await s.database.run("UPDATE search_projection SET ocr_folded='synthetic text kept' WHERE document_id=?",[saved.document.id]);
    value(await s.library.subjects.delete(subject.id,2));
    const detail=value(await s.library.queries.get(saved.document.id)); check(detail.subjectId===null && detail.revision===2 && detail.image.key===saved.document.image.key && detail.ocrText==='Synthetic text kept' && detail.ocrState==='completed');
    const lease=await s.files.lease(detail.image); lease.release(); check(value(await s.library.commands.getSaveOutcome(detail.id))==='saved'); passed++;
    check(value(await s.library.queries.list({ scope:{ kind:'uncategorized' } })).items.some(row=>row.id===detail.id));
    const virtual=await s.library.subjects.delete('uncategorized',1); check(!virtual.ok && virtual.error.code==='Validation'); passed++;
    const retained=value(await s.library.subjects.create(`Restart ${suffix}`));
    for(const sort of ['name-asc','name-desc','created-asc','created-desc'] as const) check(value(await s.library.queries.subjects({ sort,limit:1 })).items.length===1); passed++;
    await s.database.exec('CREATE TABLE IF NOT EXISTS verification_subject_fixture(document_id TEXT NOT NULL,subject_id TEXT NOT NULL)');
    await s.database.run('DELETE FROM verification_subject_fixture'); await s.database.run('INSERT INTO verification_subject_fixture VALUES(?,?)',[detail.id,retained.id]);
    await s.database.close(); const reopened=await open();
    try { check(value(await reopened.library.queries.get(detail.id)).ocrText==='Synthetic text kept'); check(value(await reopened.library.subjectQueries.get(retained.id)).count===0); const readable=await reopened.files.lease(detail.image); readable.release(); passed++; }
    finally { await reopened.database.close(); }
    return { passed,total:8 };
  } finally { try { await s.database.close(); } catch { /* Explicit reopen above. */ } }
}
export async function runSubjectRestartSmoke() {
  const s=await open(); try {
    const fixture=await s.database.get<{ document_id:string; subject_id:string }>('SELECT * FROM verification_subject_fixture LIMIT 1'); check(fixture);
    const detail=value(await s.library.queries.get(fixture.document_id)); check(detail.subjectId===null && detail.ocrText==='Synthetic text kept');
    const lease=await s.files.lease(detail.image); lease.release();
    check(value(await s.library.subjectQueries.get(fixture.subject_id)).count===0);
    return { passed:3,total:3 };
  } finally { await s.database.close(); }
}
