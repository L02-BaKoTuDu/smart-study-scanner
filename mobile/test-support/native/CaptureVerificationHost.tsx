import { useEffect, useState } from 'react';
import { Button, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { openSqlDatabase } from '../../src/core/infrastructure/database/openDatabase';
import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { PrivateImageFiles } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { randomIds } from '../../src/core/infrastructure/randomIds';
import { createLibraryModule } from '../../src/features/library/module';
import { createCaptureModule } from '../../src/features/capture/module';
import { CaptureScreen } from '../../src/features/capture/ui';
import { DocumentPreviewScreen } from '../../src/features/library/ui';
import { ok, err } from '../../src/core/contracts/result';
import type { ReadableImages } from '../../src/shared/ui/ReadableImages';
import type { TelemetryEvent } from '../../src/core/contracts/telemetry';

async function openHost() {
  const database=await openSqlDatabase('verification-capture.db'),writes=new WriteCoordinator();
  if(!(await migrateDatabase(database,writes)).ok) { await database.close(); throw new Error('CaptureProbe'); }
  const files=new PrivateImageFiles(randomIds,'verification-capture'),events:TelemetryEvent[]=[];
  const library=createLibraryModule({ database,writes,files,ids:randomIds,now:Date.now,telemetry:{ emit:event=>events.push(event) } });
  let first=true;
  const capture=createCaptureModule({ files,ids:randomIds,now:Date.now,database,writes,commands:{ ...library.commands,async save(input) {
    if(!first) return library.commands.save(input);
    first=false;
    // Exclusive Expo transactions use another connection: TEMP triggers are connection-local.
    // The persistent trigger is confined to this owned verification database and dropped below.
    await writes.run(()=>database.exec("CREATE TRIGGER verification_capture_fail BEFORE INSERT ON documents BEGIN SELECT RAISE(ABORT,'controlled capture failure'); END;"));
    try { return await library.commands.save(input); }
    finally { await writes.run(()=>database.exec('DROP TRIGGER IF EXISTS verification_capture_fail')); }
  } } });
  const images:ReadableImages={ async lease(image) { try { const lease=await files.lease(image); return ok({ uri:lease.uri,release:()=>{ lease.release(); capture.cleanup(); } }); } catch { return err({ code:'FileUnavailable' }); } } };
  return { library,capture,images,events,database,async dispose(){ await capture.dispose(); await writes.idle(); await database.close(); } };
}
type Host=Awaited<ReturnType<typeof openHost>>;
export default function CaptureVerificationHost({ onClose }: { onClose:()=>void }) {
  const [host,setHost]=useState<Host|null>(null),[resource,setResource]=useState<ReturnType<Host['capture']['create']>|null>(null),[saved,setSaved]=useState<string|null>(null),[error,setError]=useState(false);
  useEffect(()=>{ let active=true,owned:Host|undefined; void openHost().then(value=>{ owned=value; if(active) { setHost(value); setResource(value.capture.create(null)); } else void value.dispose(); }).catch(()=>{ if(active) setError(true); }); return()=>{ active=false; if(owned) void owned.dispose(); }; },[]);
  return <SafeAreaProvider><View style={{ flex:1,backgroundColor:'white',paddingTop:24 }}><Text>Debug Capture · first valid Save fails in real SQLite</Text><Button title="Close Capture verification" onPress={onClose} />{!host || !resource ? <Text>{error ? 'FAIL Capture startup' : 'Opening owned Capture fixture'}</Text> : saved ? <><Text>{`Save events: success=${host.events.filter(event=>event.name==='document.saved').length}, failure=${host.events.filter(event=>event.name==='document.save_failed').length}`}</Text><DocumentPreviewScreen id={saved} queries={host.library.queries} images={host.images} subscribe={host.library.subscribe} onBack={()=>{ setSaved(null); setResource(host.capture.create(null)); }} /></> : <CaptureScreen resource={resource} images={host.images} queries={host.library.queries} subjectQueries={host.library.subjectQueries} subjects={host.library.subjects} onCancel={onClose} onSaved={id=>{ void resource.dispose(); setSaved(id); }} />}</View></SafeAreaProvider>;
}
