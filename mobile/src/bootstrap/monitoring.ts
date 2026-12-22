import * as Sentry from '@sentry/react-native';
import { parseEnvelope,serializeEnvelope } from '@sentry/core';
import Constants from 'expo-constants';
import { monitoringPolicy } from '../core/infrastructure/monitoring/monitoringPolicy';
import { sanitizeLogEnvelope } from '../core/infrastructure/monitoring/privateLogTransport';
import { validateTelemetryEvent } from '../core/infrastructure/monitoring/validateTelemetryEvent';
import { noopTelemetry } from '../core/infrastructure/monitoring/NoopTelemetry';
import { createEntryMonitoring } from './createEntryMonitoring';
import { ConsentMonitoring } from './ConsentMonitoring';
import { integratedMonitoringTarget } from './integratedMonitoringTarget';

const config=Constants.expoConfig??undefined;
const target=integratedMonitoringTarget({config,dsn:process.env.EXPO_PUBLIC_SENTRY_DSN,
  automated:process.env.NODE_ENV==='test'||config?.extra?.automatedBuild===true||config?.extra?.verificationMode==='debug-only'});
const requests=new Set<AbortController>();
let attempted=0,received=0,dropped=0;
let auditSequence=0;
let deliveryEpoch=0;
function audit(record:Record<string,unknown>){
  // Explicit internal audit only; no production console capture or persistent queue.
  if(!target?.audit)return;
  const text=JSON.stringify({at:new Date().toISOString(),release:target.release,...record});
  const id=++auditSequence,total=Math.ceil(text.length/1100);
  // Android logcat has a per-line limit; bounded frames preserve exact wire JSON.
  for(let part=0;part<total;part++)console.info('M7_AUDIT '+JSON.stringify({id,part,total,text:text.slice(part*1100,(part+1)*1100)}));
}
function context(){
  const client=Sentry.getClient(),sdk=client?.getSdkMetadata()?.sdk;
  return target&&sdk?.name&&sdk.version?{environment:target.environment,release:target.release,sdkName:sdk.name,sdkVersion:sdk.version}:null;
}
const request:typeof fetch=async(input,init)=>{
  if(!appMonitoring.getSnapshot().consent)throw new Error('Diagnostics disabled');
  const current=context(),body=typeof init?.body==='string'?init.body:'';
  const envelope=parseEnvelope(body),canonical=current&&sanitizeLogEnvelope(envelope,current);
  if(!canonical||serializeEnvelope(canonical)!==body)throw new Error('Diagnostics payload rejected');
  const endpoint=new URL(String(input)),approved=new URL(target!.dsn);
  if(endpoint.protocol!=='https:'||endpoint.hostname!==approved.hostname||endpoint.pathname!=='/api/4512627430522880/envelope/')throw new Error('Diagnostics target rejected');
  const controller=new AbortController(),abort=()=>controller.abort();requests.add(controller);
  init?.signal?.addEventListener('abort',abort,{once:true});
  if(init?.signal?.aborted)controller.abort();
  const sequence=++attempted;audit({kind:'wire',sequence,envelope:canonical});
  try{
    if(!appMonitoring.getSnapshot().consent)throw new Error('Diagnostics disabled');
    const response=await fetch(input,{...init,signal:controller.signal});
    if(response.status>=200&&response.status<300)received++;else dropped++;
    audit({kind:'receipt',sequence,status:response.status});return response;
  }catch{dropped++;audit({kind:'receipt',sequence,status:0});throw new Error('Diagnostics transport unavailable');}
  finally{requests.delete(controller);init?.signal?.removeEventListener('abort',abort);}
};
export const appMonitoring=new ConsentMonitoring({ready:!!target,
  stopRequests:()=>{deliveryEpoch++;for(const request of requests)request.abort();},
  changed:state=>audit({kind:'consent',...state,attempted,received,dropped}),
  async start(){
    if(!target)throw new Error('Diagnostics unavailable');
    const policy=monitoringPolicy({mode:target.environment,dsn:target.dsn,consent:true,privacyReady:true,accountReady:true,automated:false});
    const epoch=deliveryEpoch;
    const scopedRequest:typeof fetch=(...args)=>epoch===deliveryEpoch?request(...args):Promise.reject(new Error('Diagnostics disabled'));
    const entry=createEntryMonitoring(policy,true,{...Sentry,transportRequest:scopedRequest},target);
    if(entry.telemetry===noopTelemetry)throw new Error('Diagnostics unavailable');
    const client=Sentry.getClient();
    return{telemetry:{emit(event){const safe=validateTelemetryEvent(event);if(!safe)return;audit({kind:'candidate',event:safe});entry.telemetry.emit(event);}},
      close:async()=>{await client?.close(0);}};
  },
});
// Root tracing/taps/native capture remain off. Manual event port is graph-injected.
export const wrapMonitoringRoot=<T,>(component:T):T=>component;
export const monitoringAuditEnabled=target?.audit===true;
export async function flushMonitoringAudit(){
  let flushed=false;
  try{flushed=await Sentry.getClient()?.flush(15000)??true;}catch{/* Diagnostics must never reject into the UI. */}
  audit({kind:'checkpoint',...appMonitoring.getSnapshot(),attempted,received,dropped,flushed});
}
audit({kind:'startup',...appMonitoring.getSnapshot(),attempted,received,dropped});
// v11 evaluation policy approved by the team. Automated/Fake builds have no target.
void appMonitoring.startAutomatically(!!target&&config?.extra?.monitoring==='always-on');
