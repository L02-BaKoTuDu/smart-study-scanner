import {File,Paths} from 'expo-file-system';
import {openSqlDatabase} from '../../src/core/infrastructure/database/openDatabase';
import {migrateDatabase} from '../../src/core/infrastructure/database/migrateDatabase';
import {WriteCoordinator} from '../../src/core/infrastructure/database/WriteCoordinator';
import {SqliteLibrary} from '../../src/features/library/data/SqliteLibrary';
import {SearchDocuments} from '../../src/features/search';
import {randomIds} from '../../src/core/infrastructure/randomIds';
import {foldWithMap} from '../../src/core/text/foldText';

/** Separate owned fixture DB, no engine, no monitoring, no app/user records. */
export async function runM6SearchStress(){
 const name='verification-m6-search-stress.db',writes=new WriteCoordinator();let database=await openSqlDatabase(name);
 function progress(phase:string,sample=0){const f=new File(Paths.document,'m6-search-stress-status.json');if(!f.exists)f.create();f.write(JSON.stringify({phase,sample,at:new Date().toISOString()}));}
 try{
  progress('migration');
  const migration=await migrateDatabase(database,writes);if(!migration.ok)throw new Error('M6Stress:migration');
  const documents=1000,text=('m6benchmark electricity synthetic corpus. '.repeat(300)).slice(0,10486);
  const started=performance.now();
  const existing=await database.get<{n:number;bytes:number}>('SELECT COUNT(*) AS n,SUM(length(CAST(text AS BLOB))) AS bytes FROM ocr_records');
  const reusedFixture=existing?.n===1000&&existing.bytes>=10*1024*1024;
  if(!reusedFixture){
  await database.exclusive(async tx=>{
   await tx.run('DELETE FROM documents');
   for(let index=0;index<documents;index++){
    if(index%100===0)progress('seed',index);
    const id=randomIds.next(),now=1700000000000+index;
    await tx.run('INSERT INTO documents(id,title,subject_id,image_key,image_width,image_height,image_mime,image_bytes,image_revision,source,created_at,updated_at,revision) VALUES(?,?,NULL,?,1,1,?,1,1,?,?,?,1)',[id,'Synthetic corpus '+index,id+'.png','image/png','gallery',now,now]);
    await tx.run("INSERT INTO ocr_records(document_id,image_revision,state,text,engine_id,finished_at) VALUES(?,1,'completed',?,'synthetic-fixture',?)",[id,text,now]);
    await tx.run('INSERT INTO search_projection(document_id,title_folded,ocr_folded) VALUES(?,?,?)',[id,'synthetic corpus '+index,text]);
   }
  });
  }
  const seedMs=performance.now()-started;
  // Comparable CPU-only samples on this runtime; never a user-retrieval claim.
  function legacyFold(value:string){const out:string[]=[],origin:number[]=[];let index=0;for(const c of value){const part=c.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/đ/g,'d');for(let i=0;i<part.length;i++){out.push(part[i]);origin.push(index);}index+=c.length;}origin.push(value.length);return {folded:out.join(''),origin};}
  const legacyMs:number[]=[],asciiMs:number[]=[];
  for(let i=0;i<5;i++){let at=performance.now();const before=legacyFold(text);legacyMs.push(performance.now()-at);at=performance.now();const after=foldWithMap(text);asciiMs.push(performance.now()-at);if(before.folded!==after.folded||before.origin.length!==after.origin.length)throw new Error('M6Stress:fold-equivalence');}
  const foldFile=new File(Paths.document,'m6-fold-comparison.json');if(!foldFile.exists)foldFile.create();foldFile.write(JSON.stringify({characters:text.length,legacyMs,asciiMs,equivalent:true}));
  const count=await database.get<{n:number;bytes:number}>('SELECT COUNT(*) AS n,SUM(length(CAST(text AS BLOB))) AS bytes FROM ocr_records');
  if(count?.n!==1000||count.bytes<10*1024*1024)throw new Error('M6Stress:corpus');
  async function query(){
   const queries=new SqliteLibrary(database,writes),search=new SearchDocuments(queries);
   const before=performance.now(),result=await search.execute({query:'m6benchmark',scope:{kind:'all'},from:null,to:null,order:'newest'},{limit:30});
   const ms=performance.now()-before;if(!result.ok||result.value.items.length!==30)throw new Error('M6Stress:query');return ms;
  }
  progress('first-query');const firstMs=await query(),samples=[];
  for(let i=0;i<30;i++){if(i%5===0)progress('warm-query',i);samples.push(await query());}
  progress('reopen');
  await database.close();database=await openSqlDatabase(name);const reopenMs=await query();
  const sorted=[...samples].sort((a,b)=>a-b),report={fixture:'synthetic DB text, not recognized OCR; missing-image keys deliberately unused',documents,ocrTextBytes:count.bytes,samples,seedMs,reusedFixture,firstMs,reopenMs,meanMs:samples.reduce((a,b)=>a+b,0)/samples.length,p50Ms:sorted[Math.ceil(.5*sorted.length)-1],p95Ms:sorted[Math.ceil(.95*sorted.length)-1],engine:'none',telemetry:'none',hitsPerPage:30};
  const file=new File(Paths.document,'m6-search-stress.json');if(!file.exists)file.create();file.write(JSON.stringify(report,null,2));progress('passed',30);return report;
 }finally{await writes.idle();await database.close();}
}
