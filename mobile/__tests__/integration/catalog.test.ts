import { NodeSqlDatabase } from '../support/NodeSqlDatabase';
import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { SqliteSubjectImporter } from '../../src/features/library/data/SqliteSubjectImporter';
import { SqliteSubjects } from '../../src/features/library/data/SqliteSubjects';
import { SqliteLibrary } from '../../src/features/library/data/SqliteLibrary';
import { observeCatalogImports } from '../../src/features/remote-catalog/application/importTelemetry';
import { FakeTelemetry } from '../../test-support/monitoring/FakeTelemetry';
import { err, type Result } from '../../src/core/contracts/result';
import type { CatalogSubject } from '../../src/features/library';
const item:CatalogSubject={externalId:'111111111111111111111111',name:'Toán',code:'MATH',color:'#abcdef',description:'Sample'};
function value<T>(result:Result<T,unknown>){if(!result.ok)throw new Error('Test operation failed');return result.value;}
async function setup(){
  const database=new NodeSqlDatabase(),writes=new WriteCoordinator();value(await migrateDatabase(database,writes));
  let id=0;const ids={next:()=>`${(++id).toString().padStart(8,'0')}-1111-4111-8111-111111111111`},publish=jest.fn();
  const importer=new SqliteSubjectImporter(database,writes,ids,()=>1000,publish),telemetry=new FakeTelemetry();
  return {database,writes,publish,telemetry,importer:observeCatalogImports(importer,telemetry),
    subjects:new SqliteSubjects(database,writes,ids,()=>2000,publish),queries:new SqliteLibrary(database,writes)};
}
test('import is durable/idempotent, local UUID and counts are derived, local edits preserved',async()=>{
  const s=await setup();try{
    expect(value(await s.importer.importSubjects([item]))).toEqual({imported:1,linked:0});
    const first=value(await s.queries.subjects()).items[0];expect(first).toMatchObject({displayName:'Toán',count:0,revision:1});expect(first.id).not.toBe(item.externalId);
    value(await s.subjects.rename(first.id,1,'My Maths'));
    expect(value(await s.importer.importSubjects([{...item,name:'Server changed',code:'NEW'}]))).toEqual({imported:0,linked:0});
    expect(value(await s.subjects.get(first.id))).toMatchObject({displayName:'My Maths',code:'MATH',revision:2,count:0});
    expect(await s.database.get('SELECT COUNT(*) AS n FROM catalog_origins')).toMatchObject({n:1});
    expect(s.telemetry.events).toEqual([{name:'catalog.import_completed',attributes:{imported_count:1},severity:'info'}]);
  }finally{await s.database.close();}
});
test('canonical name conflict links provenance without overriding metadata or emitting import',async()=>{
  const s=await setup();try{
    const local=value(await s.subjects.create('  TOA\u0301N '));s.publish.mockClear();
    expect(value(await s.importer.importSubjects([item]))).toEqual({imported:0,linked:1});
    expect(value(await s.subjects.get(local.id))).toMatchObject({code:null,revision:1,count:0});
    expect(s.publish).not.toHaveBeenCalled();expect(s.telemetry.events).toEqual([]);
    expect(await s.database.get('SELECT subject_id FROM catalog_origins')).toMatchObject({subject_id:local.id});
  }finally{await s.database.close();}
});
test('concurrent repeated import and local rename share write queue; duplicate names in one batch converge',async()=>{
  const s=await setup();try{
    const results=await Promise.all([s.importer.importSubjects([item,{...item,externalId:'222222222222222222222222',name:' TOÁN '}]),s.importer.importSubjects([item])]);
    expect(results.map(x=>value(x).imported)).toEqual([1,0]);
    const local=value(await s.queries.subjects()).items[0];
    await Promise.all([s.subjects.rename(local.id,1,'Local edit'),s.importer.importSubjects([item])]);
    expect(value(await s.subjects.get(local.id)).displayName).toBe('Local edit');expect(s.telemetry.events).toHaveLength(1);
    expect(await s.database.get('SELECT COUNT(*) AS n FROM catalog_origins')).toMatchObject({n:2});
  }finally{await s.database.close();}
});
test('failure midway rolls back all subjects/provenance; failure is bounded and successful retry is counted once',async()=>{
  const s=await setup();try{
    await s.database.exec("CREATE TRIGGER fail_catalog BEFORE INSERT ON catalog_origins WHEN NEW.external_id='222222222222222222222222' BEGIN SELECT RAISE(ABORT,'SQLITE_FULL private sentinel'); END;");
    const items=[item,{...item,externalId:'222222222222222222222222',name:'Physics'}];
    expect(await s.importer.importSubjects(items)).toEqual({ok:false,error:{code:'DatabaseUnavailable'}});
    expect(await s.database.get('SELECT COUNT(*) AS n FROM subjects')).toMatchObject({n:0});expect(await s.database.get('SELECT COUNT(*) AS n FROM catalog_origins')).toMatchObject({n:0});expect(s.publish).not.toHaveBeenCalled();
    expect(s.telemetry.events).toEqual([{name:'catalog.import_failed',attributes:{error_code:'database_unavailable'},severity:'warn'}]);
    await s.database.exec('DROP TRIGGER fail_catalog');expect(value(await s.importer.importSubjects(items)).imported).toBe(2);
    expect(value(await s.importer.importSubjects(items)).imported).toBe(0);expect(s.telemetry.events).toHaveLength(2);
  }finally{await s.database.close();}
});
test('invalid input cannot mutate storage or count validation as operational failure; telemetry throws are isolated',async()=>{
  const s=await setup();try{
    for(const items of [[],[item,item],[{...item,name:' '}],Array(101).fill(item)])expect(await s.importer.importSubjects(items)).toMatchObject({ok:false,error:{code:'Validation'}});
    expect(s.telemetry.events).toEqual([]);expect(await s.database.get('SELECT COUNT(*) AS n FROM subjects')).toMatchObject({n:0});
    const importer=observeCatalogImports(s.importer,{emit(){throw new Error('SDK down');}});expect(value(await importer.importSubjects([item])).imported).toBe(1);
    const invalid=observeCatalogImports({importSubjects:async()=>err({code:'NotFound'})},s.telemetry);await invalid.importSubjects([item]);expect(s.telemetry.events).toHaveLength(1);
  }finally{await s.database.close();}
});



test('lost COMMIT acknowledgement reconciles applied origins before emitting a single success',async()=>{
  const s=await setup();try{
    const exclusive=s.database.exclusive.bind(s.database);
    s.database.exclusive=async work=>{await exclusive(work);throw new Error('Acknowledgement lost');};
    expect(value(await s.importer.importSubjects([item]))).toEqual({imported:1,linked:0});
    s.database.exclusive=exclusive;
    expect(value(await s.importer.importSubjects([item]))).toEqual({imported:0,linked:0});
    expect(s.telemetry.events).toHaveLength(1);expect(s.publish).toHaveBeenCalledTimes(1);
    expect(await s.database.get('SELECT COUNT(*) AS n FROM subjects')).toMatchObject({n:1});
  }finally{await s.database.close();}
});
test('unresolvable acknowledgement returns uncertainty without inventing a conclusive failure event',async()=>{
  const s=await setup();try{
    const exclusive=s.database.exclusive.bind(s.database),get=s.database.get.bind(s.database);let failReads=false;
    s.database.exclusive=async work=>{await exclusive(work);failReads=true;throw new Error('Acknowledgement lost');};
    s.database.get=async(...args)=>{if(failReads)throw new Error('Read unavailable');return get(...args);};
    expect(await s.importer.importSubjects([item])).toEqual({ok:false,error:{code:'DatabaseUnavailable',uncertain:true}});
    expect(s.telemetry.events).toEqual([]);
  }finally{await s.database.close();}
});

test('queued import owns an immutable validated selection snapshot',async()=>{
  const s=await setup();try{
    const selection=[{...item}],pending=s.importer.importSubjects(selection);
    selection[0].name='Changed after dispatch';selection[0].externalId='invalid';selection.length=0;
    expect(value(await pending)).toEqual({imported:1,linked:0});
    expect(value(await s.queries.subjects()).items[0].displayName).toBe('Toán');
    expect(await s.database.get('SELECT external_id FROM catalog_origins')).toMatchObject({external_id:item.externalId});
  }finally{await s.database.close();}
});
