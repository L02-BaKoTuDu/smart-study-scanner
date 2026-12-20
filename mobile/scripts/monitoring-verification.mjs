import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { prepareVerification,configureWindowsObjectPaths } from './build-verification.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),workspace=path.join(root,'.verification','monitoring');
const applicationId='com.smartscannermonitoringaudit',projectId='4512627430522880';
const require=createRequire(import.meta.url),expo=path.join(path.dirname(require.resolve('expo/package.json')),'bin','cli');
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
function execute(cmd,args,cwd,env){const r=spawnSync(cmd,args,{cwd,env,stdio:'inherit'});if(r.error||r.status!==0)throw new Error('Monitoring command failed');}
function prepare(){
  const prepared=prepareVerification(workspace,false);
  const target=path.join(workspace,'monitoring-verification');
  fs.mkdirSync(target,{recursive:true});
  for(const file of fs.readdirSync(path.join(root,'monitoring-verification'))) {
    if(/\.(tsx?|js)$/.test(file))fs.copyFileSync(path.join(root,'monitoring-verification',file),path.join(target,file));
  }
  const dependencies=path.join(workspace,'node_modules');
  if(!fs.existsSync(dependencies))fs.symlinkSync(path.join(root,'node_modules'),dependencies,process.platform==='win32'?'junction':'dir');
  if(fs.realpathSync(dependencies)!==fs.realpathSync(path.join(root,'node_modules')))throw new Error('Unexpected dependency snapshot');
  const pkg=JSON.parse(fs.readFileSync(path.join(workspace,'package.json'),'utf8'));
  pkg.name='smart-scanner-monitoring-audit';pkg.main='monitoring-verification/entry.tsx';
  fs.writeFileSync(path.join(workspace,'package.json'),JSON.stringify(pkg,null,2)+'\n');
  fs.writeFileSync(path.join(workspace,'app.config.js'),`const base=require(${JSON.stringify(path.join(root,'app.config.js'))});
module.exports={...base,name:'Smart Scanner Monitoring Audit',slug:'smart-scanner-monitoring-audit',scheme:'smart-scanner-monitoring-audit',
android:{...base.android,package:${JSON.stringify(applicationId)}},
plugins:(base.plugins||[]).filter(p=>(Array.isArray(p)?p[0]:p)!=='@sentry/react-native/expo'),
extra:{automatedBuild:false,monitoringVerification:true}};\n`);
  fs.writeFileSync(path.join(workspace,'metro.config.js'),"const path=require('node:path');\nconst {getDefaultConfig}=require('expo/metro-config');\nconst c=getDefaultConfig(__dirname);\nconst prior=c.resolver.blockList;\nc.resolver.blockList=[...(Array.isArray(prior)?prior:prior?[prior]:[]),/[\\\\/]android[\\\\/](?:.*[\\\\/])?(?:build|\\.cxx|\\.gradle)[\\\\/]/];\nc.watchFolders.push(path.resolve(__dirname,'../..','node_modules'));\nmodule.exports=c;\n");
  return prepared;
}
function ownedPrepared(){
  const marker=JSON.parse(fs.readFileSync(path.join(workspace,'verification-owner.json'),'utf8'));
  const pkg=JSON.parse(fs.readFileSync(path.join(workspace,'package.json'),'utf8'));
  if(marker.sourceRoot!==root||pkg.main!=='monitoring-verification/entry.tsx'||
    fs.realpathSync(path.join(workspace,'node_modules'))!==fs.realpathSync(path.join(root,'node_modules')))throw new Error('Prepared profile mismatch');
  return {fingerprint:marker.nativeFingerprint};
}
/** Reuse the verified locked native seed, avoiding Expo's Windows package-refactor
 * step. Only the isolated target is replaced; the original .test app is intact.
 */
function cloneNative(prepared){
  const seed=path.join(root,'.verification','app'),owner=JSON.parse(fs.readFileSync(path.join(seed,'verification-owner.json'),'utf8'));
  if(owner.sourceRoot!==root||owner.builtFingerprint!==prepared.fingerprint)throw new Error('Compatible native verification seed required');
  const android=path.resolve(workspace,'android');
  if(path.dirname(android)!==fs.realpathSync(workspace)||path.basename(android)!=='android')throw new Error('Unsafe native target');
  if(fs.existsSync(android)){
    if(fs.lstatSync(android).isSymbolicLink()||fs.realpathSync(android)!==android)throw new Error('Unexpected native link');
    fs.rmSync(android,{recursive:true,force:true});
  }
  fs.cpSync(path.join(seed,'android'),android,{recursive:true,filter:file=>!file.split(/[\\/]/).some(part=>['build','.gradle','.cxx'].includes(part))});
  function rewrite(directory){
    for(const item of fs.readdirSync(directory,{withFileTypes:true})){
      const file=path.join(directory,item.name);
      if(item.isDirectory())rewrite(file);
      else if(/\.(kt|java|xml|gradle|properties)$/.test(item.name)){
        let text=fs.readFileSync(file,'utf8');
        text=text.replaceAll('com.smartstudyscanner.mobile.test',applicationId)
          .replaceAll('smart-study-scanner-verification','smart-scanner-monitoring-audit')
          .replaceAll('Smart Study Scanner (Verification)','Smart Scanner Monitoring Audit');
        fs.writeFileSync(file,text);
      }
    }
  }
  rewrite(android);
  configureWindowsObjectPaths(android,path.join(root,'.verification','m5cxx'));
}
function settings(){
  const env={...process.env,EXPO_NO_DOTENV:'1',EXPO_NO_TELEMETRY:'1',SENTRY_DISABLE_AUTO_UPLOAD:'true',SENTRY_AUTH_TOKEN:'',SENTRY_DSN:''};
  const input=fs.readFileSync(path.join(root,'.env.local'),'utf8');
  for(const line of input.split(/\r?\n/)){
    const match=line.match(/^\s*(EXPO_PUBLIC_SENTRY_DSN|EXPO_PUBLIC_APP_ENV|EXPO_PUBLIC_MONITORING_CONSENT)\s*=\s*(.*?)\s*$/);
    if(match)env[match[1]]=match[2].replace(/^(['"])(.*)\1$/,'$2');
  }
  if(env.EXPO_PUBLIC_APP_ENV!=='monitoring-verification'||env.EXPO_PUBLIC_MONITORING_CONSENT!=='true')throw new Error('Explicit verification mode/consent required');
  const dsn=new URL(env.EXPO_PUBLIC_SENTRY_DSN);
  if(dsn.protocol!=='https:'||!dsn.hostname.endsWith('.sentry.io')||dsn.password||!dsn.username||dsn.pathname!=='/'+projectId)throw new Error('Wrong approved private test project');
  return env;
}
let stage='prepare';
try{
  const action=process.argv[2];
  if(process.argv.length!==3||!['--prepare-only','--build','--start','--clone-native','--compile-prepared','--start-prepared'].includes(action))throw new Error('Unsupported action; no release/production mode');
  const prepared=action.endsWith('-prepared')?ownedPrepared():prepare();
  stage='local-config';const env=settings(),apk=path.join(workspace,'android','app','build','outputs','apk','debug','app-debug.apk');
  if(action==='--build'||action==='--clone-native'){stage='native-seed';cloneNative(prepared);}
  if(action==='--build'||action==='--compile-prepared'){
    stage='native-build';const android=path.join(workspace,'android');
    const gradle=fs.readFileSync(path.join(android,'app','build.gradle'),'utf8');
    if(!gradle.includes('applicationId "'+applicationId+'"')&&!gradle.includes("applicationId '"+applicationId+"'"))throw new Error('Wrong native application ID');
    execute(process.platform==='win32'?'cmd.exe':'./gradlew',process.platform==='win32'?['/d','/s','/c','gradlew.bat',':app:assembleDebug','--no-daemon','--max-workers','2','-PreactNativeArchitectures=x86_64','--console=plain']:[':app:assembleDebug','--no-daemon','--max-workers','2','-PreactNativeArchitectures=x86_64'],android,{...env,CI:'1',EXPO_PUBLIC_SENTRY_DSN:''});
    stage='artifact-identity';
    const metadata=JSON.parse(fs.readFileSync(path.join(path.dirname(apk),'output-metadata.json'),'utf8')),element=metadata.elements[0];
    if(metadata.applicationId!==applicationId||!element.versionName||!Number.isInteger(element.versionCode))throw new Error('Native artifact identity unavailable');
    fs.writeFileSync(path.join(workspace,'artifact-identity.json'),JSON.stringify({applicationId,version:element.versionName,build:element.versionCode,apkSha256:hash(apk),nativeFingerprint:prepared.fingerprint,projectId},null,2));
    console.log('Controlled monitoring APK built; no events sent. '+applicationId);
  }else if(action==='--start'||action==='--start-prepared'){
    const identity=JSON.parse(fs.readFileSync(path.join(workspace,'artifact-identity.json'),'utf8'));
    if(identity.applicationId!==applicationId||identity.apkSha256!==hash(apk)||identity.nativeFingerprint!==prepared.fingerprint)throw new Error('Build identity changed');
    env.EXPO_PUBLIC_MONITORING_BUILD_IDENTITY=JSON.stringify(identity);
    console.log('Starting JS-only SDK audit; HTTP upload locked until local wire audit passes.');
    execute(process.execPath,[expo,'start','--localhost','--port','8081','--max-workers','2'],workspace,{...env,CI:''});
  }else console.log('Prepared isolated monitoring profile; no events sent.');
}catch(error){console.error('Monitoring profile unavailable at '+stage+' ('+(typeof error.code==='string'&&/^[A-Z0-9_]+$/.test(error.code)?error.code:error.name)+'). No configuration values printed.');process.exitCode=1;}
