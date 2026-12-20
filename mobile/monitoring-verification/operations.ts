import type { Telemetry, TelemetryEvent } from '../src/core/contracts/telemetry';
import { File,Paths } from 'expo-file-system';
import { randomIds } from '../src/core/infrastructure/randomIds';
import { openSqlDatabase } from '../src/core/infrastructure/database/openDatabase';
import { migrateDatabase } from '../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../src/core/infrastructure/database/WriteCoordinator';
import { PrivateImageFiles } from '../src/core/infrastructure/files/PrivateImageFiles';
import { monotonicClock } from '../src/core/infrastructure/monitoring/monotonicClock';
import { createLibraryModule } from '../src/features/library/module';
import { HttpCatalogSource } from '../src/features/remote-catalog/data/HttpCatalogSource';
import { observeCatalogImports } from '../src/features/remote-catalog/application/importTelemetry';
import { createSearchModule } from '../src/features/search/module';
import { emptyCriteria,observeSearch } from '../src/features/search';
import type { CatalogSubject } from '../src/features/library';
import type { Result } from '../src/core/contracts/result';
import { storagePng } from '../test-support/native/storageFixture';

function value<T>(result:Result<T,unknown>):T {if(!result.ok)throw new Error('Controlled operation unavailable');return result.value;}
function check(condition:unknown):asserts condition {if(!condition)throw new Error('Controlled operation mismatch');}
export const expectedCounts:Readonly<Record<string,number>>=Object.freeze({
  'catalog.import_completed':1,'catalog.import_failed':1,'document.saved':1,'document.save_failed':1,'search.performed':6,
});

/** Real ports/SQLite/files/HTTP, executed explicitly in a dedicated SDK audit app.
 * No Fake engine, invented OCR outcomes, direct success-log calls or user data.
 */
export async function runMeasuredOperations(sink:Telemetry,reviewed?:readonly CatalogSubject[],onStep:(step:string)=>void=()=>undefined){
  const events:TelemetryEvent[]=[];
  const telemetry:Telemetry={emit(event){events.push(event);sink.emit(event);}};
  const id=randomIds.next(),database=await openSqlDatabase('verification-monitoring-'+id+'.db'),writes=new WriteCoordinator();
  const files=new PrivateImageFiles(randomIds,'verification-monitoring-'+id);
  let checks=0;
  try{
    onStep('database');value(await migrateDatabase(database,writes));
    const library=createLibraryModule({database,writes,files,ids:randomIds,now:Date.now,telemetry});
    const source=new HttpCatalogSource('https://smart-study-scanner.onrender.com');
    onStep('catalog_get');const candidates=reviewed??value(await source.load(new AbortController().signal));
    check(candidates.length>=3);checks++;
    const importer=observeCatalogImports(library.importer,telemetry);
    const selected=candidates.slice(0,2);
    onStep('catalog_import');check(value(await importer.importSubjects(selected)).imported===2);checks++;
    onStep('catalog_repeat');check(value(await importer.importSubjects(selected)).imported===0);checks++;
    onStep('catalog_failure');await database.exec("CREATE TRIGGER controlled_import_failure BEFORE INSERT ON catalog_origins BEGIN SELECT RAISE(ABORT,'controlled'); END;");
    try{const failed=await importer.importSubjects([candidates[2]]);check(!failed.ok && failed.error.code==='DatabaseUnavailable');checks++;}
    finally{await database.exec('DROP TRIGGER controlled_import_failure');}
    onStep('subject_readback');const subjects=value(await library.queries.subjects()).items;check(subjects.length===2);checks++;
    const sourceImage=new File(Paths.cache,'monitoring-content-free.png');if(!sourceImage.exists)sourceImage.create();sourceImage.write(storagePng);
    onStep('image_stage');const draft=await files.stage(sourceImage.uri,{width:1,height:1,mimeType:'image/png'});
    const input={id:randomIds.next(),image:draft,title:'Monitoring verification fixture',subjectId:subjects[0].id,source:'gallery' as const};
    onStep('save');const saved=value(await library.commands.save(input));check(saved.disposition==='created');checks++;
    onStep('receipt_replay');check(value(await library.commands.save(input)).disposition==='replayed');checks++;
    onStep('save_failure');const failureImage=await files.stage(sourceImage.uri,{width:1,height:1,mimeType:'image/png'});
    await database.exec("CREATE TRIGGER controlled_save_failure BEFORE INSERT ON documents BEGIN SELECT RAISE(ABORT,'controlled'); END;");
    try{
      const failed=await library.commands.save({...input,id:randomIds.next(),image:failureImage});
      check(!failed.ok && failed.error.code==='DatabaseUnavailable');checks++;
    }finally{await database.exec('DROP TRIGGER controlled_save_failure');files.discardDraft(failureImage);}
    const search=createSearchModule({queries:library.queries,subjectQueries:library.subjectQueries}),observer=observeSearch({telemetry,monotonic:monotonicClock});
    const hit={...emptyCriteria(),query:'monitoring'};
    const miss={...emptyCriteria({kind:'subject',id:subjects[0].id}),query:'unmatchedverificationtoken'};
    for(let i=0;i<3;i++){
      onStep('search_hit');const positive=value(await observer.accept(observer.begin(true),hit,()=>search.documents.execute(hit)));check(positive.items.length===1);checks++;
      onStep('search_empty');const negative=value(await observer.accept(observer.begin(true),miss,()=>search.documents.execute(miss)));check(negative.items.length===0);checks++;
    }
    onStep('search_exclusions');await observer.accept(observer.begin(false),hit,()=>search.documents.execute(hit));
    const old=observer.accept(observer.begin(true),hit,()=>search.documents.execute(hit));observer.begin(false);await old;
    onStep('event_counts');const counts:Record<string,number>={};for(const event of events)counts[event.name]=(counts[event.name]??0)+1;
    check(JSON.stringify(Object.entries(counts).sort())===JSON.stringify(Object.entries(expectedCounts).sort()));checks++;
    onStep('pending_ocr');check(value(await library.queries.get(saved.document.id)).ocrState==='pending');checks++;
    onStep('image_lease');const lease=await files.lease(saved.document.image);lease.release();checks++;
    // Only schema-approved event data is returned/exported, never local inputs.
    return {checks,counts,events,documents:1,subjects:2,candidates};
  }finally{await writes.idle();await database.close();}
}
