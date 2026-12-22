import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
export function installInternalApk(integrated=false){
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),workspace=path.resolve(process.env.SCANNER_BUILD_WORKSPACE||path.join(root,'.verification',integrated?'integrated':'candidate'));
const workspaceRelative=path.relative(path.join(root,'.verification'),workspace);
if(!workspaceRelative||workspaceRelative.startsWith('..')||path.isAbsolute(workspaceRelative))throw new Error('Install workspace must be inside .verification');
const serial=process.argv[2],pkg='com.smartstudyscanner.mobile';
if(!/^[A-Za-z0-9-]{4,80}$/.test(serial||''))throw new Error('Supply one explicit USB/emulator serial from adb devices');
const sdk=process.env.ANDROID_HOME||process.env.ANDROID_SDK_ROOT,adb=path.join(sdk,'platform-tools','adb.exe');
function call(command,args,timeout=120000){const result=spawnSync(command,args,{encoding:'utf8',maxBuffer:8*1024*1024,timeout});if(result.status!==0)throw new Error('Device command failed; no uninstall attempted');return result.stdout;}
const shell=(...args)=>call(adb,['-s',serial,'shell',...args]);
if(shell('getprop','sys.boot_completed').trim()!=='1')throw new Error('Device boot is incomplete; wait before installing. Existing data was not changed.');
const verify=spawnSync(process.execPath,[path.join(root,'scripts',integrated?'build-integrated.mjs':'build-candidate.mjs'),'--verify'],{stdio:'inherit',cwd:root});
if(verify.status!==0)throw new Error('Candidate verification failed');
const artifact=JSON.parse(fs.readFileSync(path.join(workspace,integrated?'integrated-artifact.json':'candidate-artifact.json'),'utf8'));
const apk=path.join(workspace,'android','app','build','outputs','apk','release','app-release.apk');
if(createHash('sha256').update(fs.readFileSync(apk)).digest('hex')!==artifact.apkSha256)throw new Error('APK changed');
const api=Number(shell('getprop','ro.build.version.sdk').trim()),abis=shell('getprop','ro.product.cpu.abilist').trim().split(',');
if(api<33||!artifact.abis.some(a=>abis.includes(a)))throw new Error('Device API/ABI incompatible; build the appropriate candidate first');
const present=shell('pm','list','packages',pkg).split(/\r?\n/).includes('package:'+pkg);
const installed=present?shell('pm','path',pkg).trim():'';let previousVersion=null;
if(present&&!installed)throw new Error('Installed package path unavailable; preserve device state');
if(installed){
 const base=installed.split(/\r?\n/).find(s=>/^package:\/data\/app\/.*\/base\.apk$/.test(s));if(!base)throw new Error('Unexpected installed path');
 const previous=path.join(workspace,'installed-before-'+serial+'.apk');call(adb,['-s',serial,'pull',base.slice(8),previous],600000);
 const tools=fs.readdirSync(path.join(sdk,'build-tools')).filter(v=>/^\d+\.\d+\.\d+$/.test(v)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 const signer=path.join(sdk,'build-tools',tools.at(-1),'apksigner.bat');
 const certificate=call('cmd.exe',['/d','/s','/c',signer,'verify','--print-certs',previous]).match(/certificate SHA-256 digest: ([a-f0-9]+)/i)?.[1];
 if(!certificate||certificate!==artifact.certificateSha256)throw new Error('Certificate mismatch: stop, preserve the installed app/data; do not uninstall');
 previousVersion=Number(shell('dumpsys','package',pkg).match(/versionCode=(\d+)/)?.[1]);
 if(!Number.isSafeInteger(previousVersion)||previousVersion>artifact.versionCode)throw new Error('Refusing a downgrade');
}
console.log(call(adb,['-s',serial,'install','-r',apk],600000).trim());
const installedVersion=Number(shell('dumpsys','package',pkg).match(/versionCode=(\d+)/)?.[1]);if(installedVersion!==artifact.versionCode)throw new Error('Installed version mismatch');
fs.writeFileSync(path.join(workspace,'install-'+serial+'.json'),JSON.stringify({serial,api,abis,previousVersion,installedVersion,apkSha256:artifact.apkSha256,certificateSha256:artifact.certificateSha256,at:new Date().toISOString(),uninstalled:false},null,2)+'\n');
const launch=shell('am','start','-W','-n',pkg+'/.MainActivity');
if(!/Status:\s*ok/.test(launch))throw new Error('Installed candidate launcher did not start; keep data and inspect device');
console.log(launch);

}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))installInternalApk();
