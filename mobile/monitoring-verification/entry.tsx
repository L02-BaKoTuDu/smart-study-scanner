import { registerRootComponent } from 'expo';
import Constants from 'expo-constants';
import * as Sentry from '@sentry/react-native';
import type { ReactNativeOptions } from '@sentry/react-native';
import { useEffect,useRef,useState } from 'react';
import { Button,Linking,ScrollView,Text } from 'react-native';
import { File,Paths } from 'expo-file-system';
import type { Envelope } from '@sentry/core';
import type { EntrySdk } from '../src/bootstrap/createEntryMonitoring';
import { createEntryMonitoring } from '../src/bootstrap/createEntryMonitoring';
import { monitoringPolicy } from '../src/core/infrastructure/monitoring/monitoringPolicy';
import type { LogContext } from '../src/core/infrastructure/monitoring/filterManualLog';
import type { Telemetry } from '../src/core/contracts/telemetry';
import { inspectWireBody } from './wireAudit';
import { expectedCounts,runMeasuredOperations } from './operations';
import { monitoringAuditTarget,type AuditArtifact } from './auditTarget';

type Artifact=AuditArtifact;
type Phase='local'|'remote'|'reject'|'offline';
type Attempt={phase:Phase;timestamp:string;body:Envelope;status:number;headerNames:string[];credentialsOmitted:boolean;referrerOmitted:boolean};
type OperationReport=Omit<Awaited<ReturnType<typeof runMeasuredOperations>>,'candidates'>;
type Run={phase:Phase;startedAt:string;endedAt:string;business:OperationReport;flush:boolean};
const state:{artifact:Artifact|null;phase:Phase;wireReady:boolean;nativeInit:boolean|null;attempts:Attempt[];runs:Run[];rawTypes:Record<string,number>;rawTrace:boolean;rawSequence:boolean;stage:string;telemetry:Telemetry|null;reviewed?:Awaited<ReturnType<typeof runMeasuredOperations>>['candidates']}={
  artifact:null,phase:'local',wireReady:false,nativeInit:null,attempts:[],runs:[],rawTypes:{},rawTrace:false,rawSequence:false,stage:'ready',telemetry:null,
};
const reportFile=()=>new File(Paths.document,'m5-monitoring-audit.json');
function assert(condition:unknown):asserts condition{if(!condition)throw new Error('Monitoring audit invariant');}
function context():LogContext|null{
  const client=Sentry.getClient(),release=client?.getOptions().release,sdk=client?.getSdkMetadata()?.sdk;
  return release&&sdk?.name&&sdk.version?{environment:'monitoring-verification',release,sdkName:sdk.name,sdkVersion:sdk.version}:null;
}
function target(){
  const artifact=monitoringAuditTarget({development:__DEV__,nodeEnvironment:process.env.NODE_ENV,
    environment:process.env.EXPO_PUBLIC_APP_ENV,consent:process.env.EXPO_PUBLIC_MONITORING_CONSENT,dsn:process.env.EXPO_PUBLIC_SENTRY_DSN,
    identity:process.env.EXPO_PUBLIC_MONITORING_BUILD_IDENTITY,config:Constants.expoConfig??undefined});
  assert(artifact);return artifact;
}

function rawShape(envelope:Envelope){
  for(const [header,payload] of envelope[1]){
    state.rawTypes[header.type]=(state.rawTypes[header.type]??0)+1;
    if(header.type==='log' && payload && typeof payload==='object' && 'items' in payload && Array.isArray(payload.items)){
      for(const row of payload.items){
        if(row && typeof row==='object'){
          state.rawTrace ||= 'trace_id' in row;
          if('attributes' in row && row.attributes)state.rawSequence ||= Object.keys(row.attributes).some(k=>k.startsWith('sentry.timestamp.'));
        }
      }
    }
  }
}
function initialize(){
  if(state.telemetry)return;
  state.stage='target';state.artifact=target();
  const build=state.artifact;
  const request:typeof fetch=async(input,init)=>{
    const current=context(),body=typeof init?.body==='string'?init.body:'';
    assert(current);
    assert(typeof input==='string');const endpoint=new URL(input);
    assert(endpoint.protocol==='https:' && endpoint.hostname.endsWith('.sentry.io') && endpoint.pathname==='/api/4512627430522880/envelope/');
    const headerNames=Object.keys(init?.headers??{});
    assert(init?.method==='POST' && init.credentials==='omit' && init.referrerPolicy==='no-referrer' && headerNames.length===1 && headerNames[0].toLowerCase()==='content-type');
    const audited=inspectWireBody(body,current);assert(audited);
    const attempt:Attempt={phase:state.phase,timestamp:new Date().toISOString(),body:audited,status:0,headerNames,credentialsOmitted:true,referrerOmitted:true};state.attempts.push(attempt);
    if(state.phase==='local'){attempt.status=200;return new Response('',{status:200});}
    assert(state.wireReady);
    if(state.phase==='reject')throw new Error('Controlled transport rejection');
    try{const response=await fetch(input,init);attempt.status=response.status;return response;}
    catch{attempt.status=0;throw new Error('Monitoring transport unavailable');}
  };
  state.stage='sdk-init';const sdk:EntrySdk={
    ...Sentry,transportRequest:request,
    init(options){
      const factory=options.transport;assert(factory);
      Sentry.init({...options,release:build.applicationId+'@'+build.version+'+'+build.build,dist:String(build.build),patchGlobalPromise:false,
        onReady:result=>{state.nativeInit=result.didCallNativeInit;},
        transport:transportOptions=>{
          const transport=factory(transportOptions);
          return {send(envelope){rawShape(envelope);return transport.send(envelope);},flush:timeout=>transport.flush(timeout)};
        },
      });
    },
  };
  const policy=monitoringPolicy({mode:'monitoring-verification',dsn:process.env.EXPO_PUBLIC_SENTRY_DSN,consent:true,
    privacyReady:true,accountReady:true,automated:false});
  state.telemetry=createEntryMonitoring(policy,true,sdk).telemetry;
  assert((Sentry.getClient()?.getOptions() as ReactNativeOptions|undefined)?.enableNative===false);
}
function capturedCounts(phase:Phase){
  const result:Record<string,number>={};
  for(const attempt of state.attempts.filter(a=>a.phase===phase)){
    for(const [header,payload] of attempt.body[1]){
      if(header.type==='log' && payload && typeof payload==='object' && 'items' in payload && Array.isArray(payload.items)){
        for(const row of payload.items)if(row && 'body' in row && typeof row.body==='string')result[row.body]=(result[row.body]??0)+1;
      }
    }
  }
  return result;
}
function sameCounts(a:Record<string,number>,b:Readonly<Record<string,number>>){
  return JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());
}
async function execute(phase:Phase){
  assert(!state.runs.some(r=>r.phase===phase));
  initialize();assert(phase==='local'||state.wireReady);
  state.phase=phase;
  const startedAt=new Date().toISOString();state.stage='business-operations';
  const {candidates,...business}=await runMeasuredOperations(state.telemetry!,phase==='offline'?state.reviewed:undefined,step=>{state.stage='business-'+step;});
  state.reviewed=candidates;
  state.stage='sdk-flush';const flush=await Sentry.getClient()!.flush(15000);
  state.stage='wire-counts';
  assert(sameCounts(capturedCounts(phase),expectedCounts));
  state.stage='native-isolation';assert(state.nativeInit===false);
  if(phase==='local')state.wireReady=true;
  state.runs.push({phase,startedAt,endedAt:new Date().toISOString(),business,flush});
  const current=context();
  const report={artifact:state.artifact,context:current,wireReady:state.wireReady,nativeInitialized:state.nativeInit,
    rawEnvelopeTypes:state.rawTypes,rawHadTrace:state.rawTrace,rawHadSequence:state.rawSequence,runs:state.runs,attempts:state.attempts};
  const file=reportFile();if(!file.exists)file.create();file.write(JSON.stringify(report,null,2));
  const sent=state.attempts.filter(a=>a.phase===phase&&a.status>=200&&a.status<300).length;
  return 'PASS '+phase+': '+business.checks+' business checks; 10 approved logs; '+sent+' HTTP 2xx batches'+(phase==='local'?' (LOCAL ONLY, no upload)':'');
}
function status(phase:Phase,outcome:string,message:string){
  const file=new File(Paths.document,'m5-monitoring-status.json');if(!file.exists)file.create();
  file.write(JSON.stringify({phase,outcome,stage:state.stage,message,wireReady:state.wireReady,nativeInit:state.nativeInit,
    configPackage:Constants.expoConfig?.android?.package,verificationFlag:Constants.expoConfig?.extra?.monitoringVerification,
    automatedFlag:Constants.expoConfig?.extra?.automatedBuild,
    modeMatches:process.env.EXPO_PUBLIC_APP_ENV==='monitoring-verification',consent:process.env.EXPO_PUBLIC_MONITORING_CONSENT==='true',
    artifactConfigured:!!process.env.EXPO_PUBLIC_MONITORING_BUILD_IDENTITY},null,2));
}
function MonitoringAuditApp(){
  const [busy,setBusy]=useState(false),[result,setResult]=useState('Ready. First run a LOCAL SDK wire audit; no upload until it passes.'),[ready,setReady]=useState(false),[done,setDone]=useState<ReadonlySet<Phase>>(new Set());
  async function run(phase:Phase){
    if(busy)return;setBusy(true);status(phase,'running','Running controlled operations');
    try{const message=await execute(phase);setResult(message);status(phase,'passed',message);setReady(state.wireReady);setDone(previous=>new Set([...previous,phase]));}
    catch{const message='FAILED '+phase+' at '+state.stage+'. Upload remains blocked if local audit did not pass. No unsafe exception exported.';setResult(message);status(phase,'failed',message);}
    finally{setBusy(false);}
  }
  const invoke=useRef(run);invoke.current=run;
  useEffect(()=>{
    // Explicit developer-only native integration driver, never a production route.
    function intent(raw:string|null|undefined){
      try{if(!raw)return;const url=new URL(raw);if(url.protocol!=='smart-scanner-monitoring-audit:')return;
        const phase=url.hostname;if(['local','remote','reject','offline'].includes(phase))void invoke.current(phase as Phase);
      }catch{/* Ignore unrelated intents. */}
    }
    void Linking.getInitialURL().then(intent);
    const subscription=Linking.addEventListener('url',event=>intent(event.url));
    return()=>subscription.remove();
  },[]);
  return <ScrollView contentContainerStyle={{padding:28,gap:20,paddingTop:60}}>
    <Text accessibilityRole="header" style={{fontSize:24}}>M5 • Controlled real SDK audit</Text>
    <Text>Dedicated project; JS-only Sentry; no Fake/OCR engine; no participant data. Production and automated apps unchanged.</Text>
    <Button title="Run LOCAL wire audit (no upload)" disabled={busy||done.has('local')} onPress={()=>{void run('local');}}/>
    <Button title="Run measured operations and send approved Logs" disabled={busy||!ready||done.has('remote')} onPress={()=>{void run('remote');}}/>
    <Button title="Verify transport rejection isolation" disabled={busy||!ready||done.has('reject')} onPress={()=>{void run('reject');}}/>
    <Button title="Verify OFFLINE local operations (radios off first)" disabled={busy||!ready||!state.reviewed||done.has('offline')} onPress={()=>{void run('offline');}}/>
    <Text accessibilityRole="alert" style={{fontSize:18}}>{busy?'Running actual operations…':result}</Text>
    <Text>Export contains only approved event attributes, artifact identity and packet structure. HTTP 2xx does not prove ingestion. Check actual Sentry Logs separately.</Text>
  </ScrollView>;
}
registerRootComponent(MonitoringAuditApp);
