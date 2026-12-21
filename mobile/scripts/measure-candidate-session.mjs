import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {validateCandidateEvidence} from './build-candidate.mjs';
const args=process.argv.slice(2),serial=args[0],minutes=Number(args[1]||30);
if(!/^emulator-\d+$/.test(serial||'')||!Number.isFinite(minutes)||minutes<1||minutes>30)throw new Error('Explicit emulator serial and 1..30 minutes required');
const sdk=process.env.ANDROID_HOME||process.env.ANDROID_SDK_ROOT,adb=path.join(sdk,'platform-tools','adb.exe');
const pkg='com.smartstudyscanner.mobile',target=path.resolve('.verification/candidate/session-'+serial+'.json');
if(!fs.existsSync(path.dirname(target)))throw new Error('Owned candidate workspace required');
function call(...items){const r=spawnSync(adb,['-s',serial,...items],{encoding:'utf8',timeout:20000});if(r.status!==0)throw new Error('ADB session command failed');return r.stdout;}
const api=Number(call('shell','getprop','ro.build.version.sdk').trim());if(![33,34].includes(api))throw new Error('Wrong API');
const artifact=JSON.parse(fs.readFileSync(path.join(path.dirname(target),'candidate-artifact.json'),'utf8'));
const installed=JSON.parse(fs.readFileSync(path.join(path.dirname(target),'install-'+serial+'.json'),'utf8'));
const versionCode=Number(call('shell','dumpsys','package',pkg).match(/versionCode=(\d+)/)?.[1]);
if(validateCandidateEvidence(artifact).length||installed.apkSha256!==artifact.apkSha256||installed.installedVersion!==versionCode||versionCode!==artifact.versionCode)throw new Error('Verified installed candidate identity required');
const start=Date.now(),samples=[],actions=[];
const report={serial,api,package:pkg,versionCode,apkSha256:artifact.apkSha256,abis:artifact.abis,kind:'normal standalone Placeholder/Noop, no OCR processing benchmark',startedAt:new Date(start).toISOString(),plannedMinutes:minutes,samples,actions,completed:false};
function save(){fs.writeFileSync(target,JSON.stringify(report,null,2)+'\n');}
try{
 for(let index=0;Date.now()-start<=minutes*60000+1000;index++){
  const at=new Date().toISOString(),pid=call('shell','pidof',pkg).trim();if(!/^\d+$/.test(pid))throw new Error('Candidate process missing');
  const memory=call('shell','dumpsys','meminfo',pkg);
  const pss=Number(memory.match(/TOTAL PSS:\s*(\d+)/)?.[1]||memory.match(/TOTAL\s+(\d+)/)?.[1]);
  if(!Number.isFinite(pss)||pss<=0)throw new Error('Memory sample unavailable');
  samples.push({at,elapsedMs:Date.now()-start,pid,pssKb:pss});
  if(index>0&&index%5===0){
   call('shell','input','keyevent','KEYCODE_HOME');
   const launch=call('shell','am','start','-W','-n',pkg+'/.MainActivity');
   if(!/Status:\s*ok/.test(launch))throw new Error('Candidate did not resume');
   actions.push({at:new Date().toISOString(),kind:'background-home-resume'});
  }
  save();console.log(JSON.stringify(samples.at(-1)));
  const remaining=minutes*60000-(Date.now()-start);if(remaining<=0)break;
  await new Promise(resolve=>setTimeout(resolve,Math.min(60000,remaining)));
 }
 report.completed=true;report.endedAt=new Date().toISOString();report.elapsedMs=Date.now()-start;save();
}catch(error){report.error=error.message;report.endedAt=new Date().toISOString();save();throw error;}
