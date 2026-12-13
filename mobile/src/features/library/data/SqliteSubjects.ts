import { isUuid, type IdGenerator } from '../../../core/contracts/ids';
import { err, ok, type Result } from '../../../core/contracts/result';
import type { SqlDatabase, SqlExecutor } from '../../../core/infrastructure/database/SqlDatabase';
import type { WriteCoordinator } from '../../../core/infrastructure/database/WriteCoordinator';
import { subjectName, type Subject, type SubjectCommands, type SubjectQueries } from '../domain/subjects';
import type { LibraryError } from '../domain/ocrWork';
import { safeDatabaseFailure } from './SqliteLibrary';

type Row={ id:string; display_name:string; normalized_name:string; code:string|null; color:string|null; description:string|null; created_at:number; updated_at:number; revision:number; count:number };
async function read(tx:SqlExecutor,id:string):Promise<Subject|null> {
  const row=await tx.get<Row>(`SELECT s.*,COUNT(d.id) AS count FROM subjects s LEFT JOIN documents d ON d.subject_id=s.id WHERE s.id=? GROUP BY s.id`,[id]);
  return row ? Object.freeze({ id:row.id,displayName:row.display_name,normalizedName:row.normalized_name,code:row.code,color:row.color,description:row.description,createdAt:row.created_at,updatedAt:row.updated_at,revision:row.revision,count:row.count }) : null;
}
const invalid=() => err<LibraryError>({ code:'Validation',field:'subject' });
const validRevision=(n:number) => Number.isSafeInteger(n) && n>=1 && n<Number.MAX_SAFE_INTEGER;
/** Shares the document write queue; no file or OCR operation participates here. */
export class SqliteSubjects implements SubjectCommands,SubjectQueries {
  constructor(private readonly database:SqlDatabase,private readonly writes:WriteCoordinator,private readonly ids:IdGenerator,private readonly now:()=>number,private readonly publish:()=>void) {}
  private time() { const n=this.now(); if (!Number.isSafeInteger(n) || n<0) throw new Error('Invalid clock'); return n; }
  private async mutate<T>(work:(tx:SqlExecutor)=>Promise<Result<T,LibraryError>>):Promise<Result<T,LibraryError>> {
    return this.writes.run(async () => {
      try { const result=await this.database.exclusive(work); if(result.ok) this.publish(); return result; }
      catch(error) { return err(safeDatabaseFailure(error)); }
    });
  }
  async get(id:string):Promise<Result<Subject,LibraryError>> {
    if (!isUuid(id)) return invalid();
    try { const value=await read(this.database,id); return value ? ok(value) : err({ code:'NotFound' }); }
    catch(error) { return err(safeDatabaseFailure(error)); }
  }
  async create(name:string):Promise<Result<Subject,LibraryError>> {
    const parsed=subjectName(name); if(!parsed.ok) return parsed;
    return this.mutate(async tx => {
      if(await tx.get('SELECT id FROM subjects WHERE normalized_name=?',[parsed.value.normalizedName])) return err({ code:'DuplicateSubject' });
      const id=this.ids.next(),now=this.time(); if(!isUuid(id)) return invalid();
      await tx.run('INSERT INTO subjects(id,display_name,normalized_name,created_at,updated_at,revision) VALUES(?,?,?,?,?,1)',[id,parsed.value.displayName,parsed.value.normalizedName,now,now]);
      return ok((await read(tx,id))!);
    });
  }
  async rename(id:string,expectedRevision:number,name:string):Promise<Result<Subject,LibraryError>> {
    const parsed=subjectName(name); if(!parsed.ok) return parsed;
    if(!isUuid(id) || !validRevision(expectedRevision)) return invalid();
    return this.mutate(async tx => {
      const current=await read(tx,id); if(!current) return err({ code:'NotFound' });
      if(current.revision!==expectedRevision) return err({ code:'Conflict' });
      if(await tx.get('SELECT id FROM subjects WHERE normalized_name=? AND id<>?',[parsed.value.normalizedName,id])) return err({ code:'DuplicateSubject' });
      await tx.run('UPDATE subjects SET display_name=?,normalized_name=?,updated_at=?,revision=revision+1 WHERE id=? AND revision=?',[parsed.value.displayName,parsed.value.normalizedName,Math.max(current.updatedAt,this.time()),id,expectedRevision]);
      return ok((await read(tx,id))!);
    });
  }
  async delete(id:string,expectedRevision:number):Promise<Result<void,LibraryError>> {
    if(!isUuid(id) || !validRevision(expectedRevision)) return invalid();
    return this.mutate(async tx => {
      const current=await read(tx,id); if(!current) return err({ code:'NotFound' });
      if(current.revision!==expectedRevision) return err({ code:'Conflict' });
      const now=this.time();
      await tx.run('UPDATE documents SET subject_id=NULL,revision=revision+1,updated_at=MAX(updated_at,?) WHERE subject_id=?',[now,id]);
      await tx.run('DELETE FROM subjects WHERE id=? AND revision=?',[id,expectedRevision]);
      return ok(undefined);
    });
  }
}
