import { isUuid, type IdGenerator } from '../../../core/contracts/ids';
import { err, ok } from '../../../core/contracts/result';
import type { SqlDatabase } from '../../../core/infrastructure/database/SqlDatabase';
import type { WriteCoordinator } from '../../../core/infrastructure/database/WriteCoordinator';
import { SUBJECT_PROVIDER, validCatalogSubject, type CatalogSubject, type SubjectImporter } from '../domain/catalog';
import { subjectName } from '../domain/subjects';
import { safeDatabaseFailure } from './SqliteLibrary';

export class SqliteSubjectImporter implements SubjectImporter {
  constructor(private readonly database: SqlDatabase, private readonly writes: WriteCoordinator,
    private readonly ids: IdGenerator, private readonly now: () => number, private readonly publish: () => void) {}

  async importSubjects(items: readonly CatalogSubject[]): ReturnType<SubjectImporter['importSubjects']> {
    if (!Array.isArray(items) || items.length < 1 || items.length > 100 || !items.every(validCatalogSubject) ||
      new Set(items.map(item => item.externalId)).size !== items.length) return err({ code:'Validation',field:'subject' });
    const selection=items.map(item=>Object.freeze({...item}));
    return this.writes.run(async () => {
      const expected: {externalId:string;id:string}[]=[];
      let imported=0,linked=0;
      const done=()=>{
        if(imported){try{this.publish();}catch{/* Durable import already committed. */}}
        return ok({imported,linked});
      };
      try {
        await this.database.exclusive(async tx => {
          const now=this.now();
          if(!Number.isSafeInteger(now)||now<0)throw new Error('Invalid clock');
          for(const item of selection){
            if(await tx.get('SELECT subject_id FROM catalog_origins WHERE provider_id=? AND external_id=?',[SUBJECT_PROVIDER,item.externalId]))continue;
            const name=subjectName(item.name);
            if(!name.ok)throw new Error('Invalid subject');
            const existing=await tx.get<{id:string}>('SELECT id FROM subjects WHERE normalized_name=?',[name.value.normalizedName]);
            const id=existing?.id??this.ids.next();
            if(!isUuid(id))throw new Error('Invalid identifier');
            expected.push({externalId:item.externalId,id});
            if(!existing){
              await tx.run('INSERT INTO subjects(id,display_name,normalized_name,code,color,description,created_at,updated_at,revision) VALUES(?,?,?,?,?,?,?,?,1)',
                [id,name.value.displayName,name.value.normalizedName,item.code,item.color,item.description,now,now]);
              imported++;
            }else linked++;
            await tx.run('INSERT INTO catalog_origins(provider_id,external_id,subject_id) VALUES(?,?,?)',[SUBJECT_PROVIDER,item.externalId,id]);
          }
        });
        return done();
      } catch(error) {
        // A rejected native COMMIT acknowledgement is not proof of rollback.
        // Reconcile under the same writer lock before counting success/failure.
        if(expected.length){
          try{
            const actual=await Promise.all(expected.map(item=>this.database.get<{subject_id:string}>(
              'SELECT subject_id FROM catalog_origins WHERE provider_id=? AND external_id=?',[SUBJECT_PROVIDER,item.externalId])));
            if(actual.every((row,i)=>row?.subject_id===expected[i].id))return done();
            if(actual.some(Boolean))return err({...safeDatabaseFailure(error),uncertain:true});
          }catch{return err({code:'DatabaseUnavailable',uncertain:true});}
        }
        return err(safeDatabaseFailure(error));
      }
    });
  }
}
