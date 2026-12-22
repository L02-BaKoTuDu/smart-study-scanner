import { useEffect,useState } from 'react';
import { Button,Text,View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { File,Paths } from 'expo-file-system';
import { openSqlDatabase } from '../../src/core/infrastructure/database/openDatabase';
import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { PrivateImageFiles } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { randomIds } from '../../src/core/infrastructure/randomIds';
import { ok,err,type Result } from '../../src/core/contracts/result';
import { createLibraryModule } from '../../src/features/library/module';
import { SubjectsScreen,SubjectDocumentsScreen,DocumentPreviewScreen } from '../../src/features/library/ui';
import { createCatalogModule } from '../../src/features/remote-catalog/module';
import { CatalogScreen } from '../../src/features/remote-catalog/ui';
import type { CatalogError } from '../../src/features/remote-catalog';
import { createOcrWorker } from '../../src/features/ocr/worker-module';
import { createOcrModule } from '../../src/features/ocr/placeholder-module';
import { FakeTelemetry } from '../monitoring/FakeTelemetry';
import { storagePng } from './storageFixture';
function value<T>(result:Result<T,unknown>){if(!result.ok)throw new Error('Catalog verification unavailable');return result.value;}
async function openHost(){
  const database=await openSqlDatabase('verification-catalog-ui.db'),writes=new WriteCoordinator();
  try{
    value(await migrateDatabase(database,writes));
    const files=new PrivateImageFiles(randomIds,'verification-catalog-ui'),telemetry=new FakeTelemetry();
    const library=createLibraryModule({database,writes,files,ids:randomIds,now:Date.now,telemetry});
    const catalog=createCatalogModule({baseUrl:'https://smart-study-scanner.onrender.com',importer:library.importer,telemetry});
    const ocr=createOcrModule(),worker=createOcrWorker({engine:ocr.engine,work:library.ocrWork,changes:library.ocrChanges,owner:randomIds.next(),telemetry});
    await worker.runner.start({initiallyActive:true});
    const images={async lease(image:Parameters<typeof files.lease>[0]){try{return ok(await files.lease(image));}catch{return err({code:'FileUnavailable' as const});}}};
    return {database,library,catalog,files,images,telemetry,async dispose(){await worker.runner.stop();await writes.idle();await database.close();}};
  }catch(error){await database.close();throw error;}
}
export default function CatalogVerificationHost({onClose}:{onClose():void}){
  const [host,setHost]=useState<Awaited<ReturnType<typeof openHost>>|null>(null),[route,setRoute]=useState('menu');
  const [subject,setSubject]=useState('uncategorized'),[preview,setPreview]=useState<string|null>(null);
  const [summary,setSummary]=useState('Opening local Catalog verification'),[busy,setBusy]=useState(false);
  const [fault,setFault]=useState<CatalogError|null>(null);
  useEffect(()=>{let active=true;const opening=openHost();void opening.then(s=>{if(active)setHost(s);},()=>{if(active)setSummary('Catalog verification unavailable');});return()=>{active=false;void opening.then(s=>s.dispose()).catch(()=>undefined);};},[]);
  async function readback(){
    if(!host)return;
    const subjects=value(await host.library.queries.subjects()).items;
    const origins=await host.database.get<{n:number}>('SELECT COUNT(*) AS n FROM catalog_origins');
    const docs=await host.database.get<{n:number}>('SELECT COUNT(*) AS n FROM documents');
    setSummary('Local subjects: '+subjects.length+'; origins: '+origins?.n+'; documents: '+docs?.n+'; local telemetry: '+host.telemetry.events.length);
  }
  useEffect(()=>{if(host && route==='menu')void readback();},[host,route]);
  async function offline(){
    if(!host || busy)return;setBusy(true);
    try{
      const subjects=value(await host.library.queries.subjects()).items;if(!subjects.length)throw new Error('Import first');
      let row=await host.database.get<{id:string}>("SELECT id FROM documents WHERE title='Offline Catalog fixture' LIMIT 1");
      if(!row){
        const source=new File(Paths.cache,'verification-catalog-source.png');if(!source.exists)source.create();source.write(storagePng);
        const image=await host.files.stage(source.uri,{width:1,height:1,mimeType:'image/png'}),id=randomIds.next();
        value(await host.library.commands.save({id,image,title:'Offline Catalog fixture',subjectId:subjects[0].id,source:'gallery'}));row={id};
      }
      for(let i=0;i<40;i++){if(value(await host.library.queries.get(row.id)).ocrState==='failed')break;await new Promise(resolve=>setTimeout(resolve,50));}
      const doc=value(await host.library.queries.get(row.id));if(doc.ocrState!=='failed')throw new Error('Placeholder did not settle');
      const results=value(await host.library.queries.search({scope:{kind:'all'},match:'"offline"*'}));if(!results.items.some(item=>item.id===doc.id))throw new Error('Search unavailable');
      const lease=value(await host.images.lease(doc.image));lease.release();
      if(value(await host.library.subjectQueries.get(doc.subjectId!)).count!==1)throw new Error('Count unavailable');
      setPreview(doc.id);setSummary('PASS offline local 5/5: Save, Placeholder failure, title Search, image lease, subject count');
    }catch{setSummary('FAIL offline local workflow');}finally{setBusy(false);}
  }
  if(!host)return <Text>{summary}</Text>;
  const {library,images,catalog}=host;
  return <SafeAreaProvider>
    {route==='catalog'?<CatalogScreen source={fault?{load:async()=>err(fault)}:catalog.source} importer={catalog.importer} onBack={()=>setRoute('menu')}/>
      :route==='subjects'?<SubjectsScreen queries={library.queries} commands={library.subjects} subjectQueries={library.subjectQueries} subscribe={library.subscribe} onBack={()=>setRoute('menu')} onCatalog={()=>{setFault(null);setRoute('catalog');}} onOpen={id=>{setSubject(id);setRoute('documents');}}/>
      :route==='documents'?<SubjectDocumentsScreen id={subject} queries={library.queries} subjectQueries={library.subjectQueries} commands={library.subjects} management={library.management} images={images} subscribe={library.subscribe} onBack={()=>setRoute('subjects')} onOpen={id=>{setPreview(id);setRoute('preview');}}/>
      :route==='preview'&&preview?<DocumentPreviewScreen id={preview} queries={library.queries} management={library.management} images={images} subscribe={library.subscribe} onBack={()=>setRoute('menu')}/>
      :<View style={{flex:1,padding:28,gap:12}}>
        <Text accessibilityRole="header">Catalog verification • live API / local DB</Text><Text>Monitoring off; Placeholder OCR. Fault buttons are explicit stubs.</Text>
        <Text accessibilityRole="alert">{summary}</Text>
        <Button title="Open live Catalog" onPress={()=>{setFault(null);setRoute('catalog');}}/>
        <Button title="Open local Subjects" onPress={()=>setRoute('subjects')}/>
        <Button title="Verify offline local workflow" disabled={busy} onPress={()=>{void offline();}}/>
        <Button title="Open saved Preview" disabled={!preview} onPress={()=>setRoute('preview')}/>
        {(['Server','Timeout','InvalidResponse'] as const).map(error=><Button key={error} title={'Stub '+error} onPress={()=>{setFault(error);setRoute('catalog');}}/>)}
        <Button title="Read local counts" onPress={()=>{void readback();}}/><Button title="Close Catalog verification" onPress={onClose}/>
      </View>}
  </SafeAreaProvider>;
}
