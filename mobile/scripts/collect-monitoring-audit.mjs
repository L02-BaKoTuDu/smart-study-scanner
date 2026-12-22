import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const args=process.argv.slice(2),serial=args[args.indexOf('--serial')+1],output=args[args.indexOf('--out')+1];
if(!args.includes('--serial')||!args.includes('--out')||!/^[A-Za-z0-9-]{4,80}$/.test(serial||'')||!output?.endsWith('.jsonl'))throw new Error('Explicit serial and private .jsonl output required');
const destination=path.resolve(output);
if(!destination.replaceAll('\\','/').includes('/Information/')&&!destination.replaceAll('\\','/').includes('/.verification/'))throw new Error('Audit evidence must stay in ignored private workspace');
if(fs.existsSync(destination))throw new Error('Preserve existing evidence; choose a new output name');
const sdk=process.env.ANDROID_HOME||process.env.ANDROID_SDK_ROOT;if(!sdk)throw new Error('Android SDK required');
const adb=path.join(sdk,'platform-tools',process.platform==='win32'?'adb.exe':'adb');
function call(args){const result=spawnSync(adb,['-s',serial,...args],{encoding:'utf8',timeout:30000,maxBuffer:32*1024*1024});if(result.status!==0)throw new Error('Audit adb command failed');return result.stdout;}
const pid=call(['shell','pidof','com.smartstudyscanner.mobile']).trim();if(!/^\d+$/.test(pid))throw new Error('One running normal app process required');
const raw=call(['logcat','--pid='+pid,'-d','-v','raw','ReactNativeJS:I','*:S']);
const frames=new Map();let malformed=0;
for(const line of raw.split(/\r?\n/)){
  const at=line.indexOf('M7_AUDIT ');if(at<0)continue;
  try{
    const frame=JSON.parse(line.slice(at+9));
    if(!Number.isSafeInteger(frame.id)||!Number.isSafeInteger(frame.part)||!Number.isSafeInteger(frame.total)||frame.total<1||frame.part<0||frame.part>=frame.total||typeof frame.text!=='string')throw new Error();
    const group=frames.get(frame.id)||{total:frame.total,parts:new Map()};if(group.total!==frame.total||group.parts.has(frame.part))throw new Error();
    group.parts.set(frame.part,frame.text);frames.set(frame.id,group);
  }catch{malformed++;}
}
if(malformed||!frames.size)throw new Error('Malformed/missing audit frames; do not claim complete capture');
const records=[];
for(const [id,frame] of [...frames].sort((a,b)=>a[0]-b[0])){
  if(frame.parts.size!==frame.total)throw new Error('Incomplete logcat frame '+id);
  const record=JSON.parse(Array.from({length:frame.total},(_,part)=>frame.parts.get(part)).join(''));
  if(typeof record.release!=='string'||!record.release.startsWith('com.smartstudyscanner.mobile@'))throw new Error('Wrong release identity');
  records.push(record);
}
const candidates={},wire={},receipts={};
for(const record of records){
  if(record.kind==='candidate')candidates[record.event.name]=(candidates[record.event.name]||0)+1;
  if(record.kind==='wire')for(const [header,payload] of record.envelope[1]){
    if(header.type!=='log')throw new Error('Non-log wire payload');
    for(const item of payload.items)wire[item.body]=(wire[item.body]||0)+1;
  }
  if(record.kind==='receipt')receipts[record.status]=(receipts[record.status]||0)+1;
}
fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,records.map(r=>JSON.stringify(r)).join('\n')+'\n');
const summary={pid,release:records[0].release,records:records.length,candidates,wire,receipts,checkpoints:records.filter(r=>r.kind==='checkpoint')};
fs.writeFileSync(destination+'.summary.json',JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify(summary));
