import { File, Paths } from 'expo-file-system';
import { isImageRef, type DraftImageRef } from '../../src/core/contracts/images';
import { openSqlDatabase } from '../../src/core/infrastructure/database/openDatabase';
import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { PrivateImageFiles, safeFileFailure } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { randomIds } from '../../src/core/infrastructure/randomIds';
import { createLibraryModule } from '../../src/features/library/module';
import { storagePng } from './storageFixture';

const name='verification-save.db', root='verification-save';
function check(value: unknown): asserts value { if (!value) throw new Error('SaveProbeFailed'); }
async function open() {
  const database=await openSqlDatabase(name), writes=new WriteCoordinator();
  check((await migrateDatabase(database,writes)).ok);
  const files=new PrivateImageFiles(randomIds,root);
  const library=createLibraryModule({ database,writes,files,now:Date.now,ids:randomIds });
  return { database,writes,files,library };
}
async function draft(files: PrivateImageFiles) {
  const source=new File(Paths.cache,'verification-save-source.png');
  if (!source.exists) source.create();
  await source.write(storagePng);
  return files.stage(source.uri,{ width:1,height:1,mimeType:'image/png' });
}

/** Invokes the actual public Save; this harness contains no duplicate save SQL. */
export async function runSaveSmoke() {
  const s=await open(); let passed=0;
  try {
    await s.database.exec('CREATE TABLE IF NOT EXISTS verification_save_fixture(id TEXT PRIMARY KEY,draft TEXT NOT NULL);');
    await s.database.exec('DROP TRIGGER IF EXISTS verification_reject_save;');
    let row=await s.database.get<{ id:string; draft:string }>('SELECT id,draft FROM verification_save_fixture LIMIT 1');
    if (!row) {
      row={ id:randomIds.next(),draft:JSON.stringify(await draft(s.files)) };
      await s.database.run('INSERT INTO verification_save_fixture(id,draft) VALUES(?,?)',[row.id,row.draft]);
    }
    const image:unknown=JSON.parse(row.draft); check(isImageRef(image,'draft'));
    const input={ id:row.id,image,title:'Native public Save fixture',subjectId:null,source:'gallery' as const };
    const result=await s.library.commands.save(input); check(result.ok);
    const key=result.value.document.image.key;
    check(result.value.document.imageRevision===1); passed++;
    const again=await s.library.commands.save(input);
    check(again.ok && again.value.disposition==='replayed' && again.value.document.image.key===key); passed++;
    check((await s.database.get<{ state:string }>('SELECT state FROM ocr_records WHERE document_id=?',[row.id]))?.state==='pending');
    check((await s.database.get<{ count:number }>("SELECT COUNT(*) AS count FROM document_search JOIN search_projection p ON p.rowid=document_search.rowid WHERE document_search MATCH 'fixture' AND p.document_id=?",[row.id]))?.count===1); passed++;
    const lease=await s.files.lease(result.value.document.image); lease.release(); passed++;

    const failedDraft=await draft(s.files), failedId=randomIds.next();
    // Inject an owned finalized orphan, as if interrupted before SQL commit.
    const orphan=await s.files.promote(failedDraft,failedId,1); orphan.release();
    await s.database.exec("CREATE TRIGGER verification_reject_save BEFORE INSERT ON documents BEGIN SELECT RAISE(ABORT,'injected'); END;");
    try {
      const failed=await s.library.commands.save({ ...input,id:failedId,image:failedDraft });
      check(!failed.ok && failed.error.code==='DatabaseUnavailable');
      const absent=await s.library.commands.getSaveOutcome(failedId); check(absent.ok && absent.value==='absent');
      check(!await s.database.get('SELECT id FROM documents WHERE id=?',[failedId]));
      const retained=await s.files.lease(failedDraft); retained.release();
      let compensated=false;
      try { const unexpected=await s.files.lease(orphan.image); unexpected.release(); }
      catch (error) { compensated=safeFileFailure(error).code==='FileUnavailable'; }
      check(compensated && new File(Paths.cache,'verification-save-source.png').exists); passed++;
    } finally { await s.database.exec('DROP TRIGGER verification_reject_save'); s.files.discardDraft(failedDraft); }

    const ackDraft=await draft(s.files), ackId=randomIds.next();
    const exclusive=s.database.exclusive.bind(s.database);
    s.database.exclusive=async (work) => { const value=await exclusive(work); void value; throw new Error('Injected acknowledgement loss'); };
    try {
      const ack=await s.library.commands.save({ ...input,id:ackId,image:ackDraft });
      check(ack.ok && ack.value.disposition==='replayed');
      const held=await s.files.lease(ack.value.document.image); held.release(); passed++;
    } finally { s.database.exclusive=exclusive; s.files.discardDraft(ackDraft); }
    await s.database.close();
    const reopened=await open();
    try {
      const detail=await reopened.library.queries.get(row.id);
      check(detail.ok && detail.value.image.key===key && detail.value.title===input.title && detail.value.ocrState==='pending');
      const readable=await reopened.files.lease(detail.value.image); readable.release(); passed++;
    } finally { await reopened.database.close(); }
    return { passed,total:7 };
  } finally { try { await s.database.close(); } catch { /* Explicit close/reopen above. */ } }
}

export async function runSaveRestartSmoke() {
  const s=await open();
  try {
    const row=await s.database.get<{ id:string; draft:string }>('SELECT id,draft FROM verification_save_fixture LIMIT 1'); check(row);
    const detail=await s.library.queries.get(row.id); check(detail.ok && detail.value.ocrState==='pending');
    const readable=await s.files.lease(detail.value.image); readable.release();
    const staged:DraftImageRef=JSON.parse(row.draft); check(isImageRef(staged,'draft'));
    const retry=await s.library.commands.save({ id:row.id,image:staged,title:'Native public Save fixture',subjectId:null,source:'gallery' });
    check(retry.ok && retry.value.disposition==='replayed');
    return { passed:3,total:3 };
  } finally { await s.database.close(); }
}
