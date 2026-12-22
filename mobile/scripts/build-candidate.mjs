import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {prepareVerification,configureWindowsObjectPaths} from './build-verification.mjs';
import {checkProduction} from './check-production.mjs';
import {validateIntegratedSources,validateIntegratedEvidence,matchesIntegratedBuild,matchesIntegratedSnapshot} from './integrated-artifact.mjs';

import {readReleaseCustody,validateReleaseEvidence} from './release-artifact.mjs';

export const candidatePackage='com.smartstudyscanner.mobile';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
export function validateCandidateEvidence(e){
  const errors=[];
  if(e.package!==candidatePackage||e.stage!=='pre-integration'||e.engine!=='placeholder-unavailable'||e.monitoring!=='noop')errors.push('Wrong candidate identity/composition');
  if(e.launcherActivity!==candidatePackage+'.MainActivity')errors.push('Normal launcher activity missing');
  if(!e.bundledJs||e.debuggable||!e.signatureVerified||!e.aligned||!e.certificateSha256)errors.push('Standalone artifact checks incomplete');
  if(!Array.isArray(e.abis)||!e.abis.length||e.abis.some(a=>!['x86_64','arm64-v8a'].includes(a)))errors.push('Unsupported ABI');
  if(!Number.isSafeInteger(e.versionCode)||e.versionCode<2||!e.versionName?.includes('-m6.'))errors.push('Candidate version missing');
  if(!e.sourceMapVerified||e.finalProductionAccepted!==false||e.signing!=='android-debug-internal-only')errors.push('Candidate/final distinction missing');
  if(!Number.isInteger(e.minSdk)||e.minSdk>33||!Number.isInteger(e.targetSdk)||e.targetSdk<33)errors.push('Invalid SDK metadata');
  return errors;
}
export function validateCandidateSources(sources){
  if(!Array.isArray(sources)||!sources.length)return false;
  const names=sources.map(s=>String(s).replaceAll('\\','/'));
  return names.some(s=>s.endsWith('/PlaceholderOcrEngine.ts'))&&!names.some(s=>/(?:test-support\/|monitoring-verification\/|FakeOcrEngine|VerificationApp|GoogleMlKitOcrEngine|production-module\.ts)/.test(s));
}
export function buildInternalApk(integrated=false) {
let profile='internal';
const workspace=path.resolve(process.env.SCANNER_BUILD_WORKSPACE||path.join(root,'.verification',integrated?'integrated':'candidate'));
const workspaceRelative=path.relative(path.join(root,'.verification'),workspace);
if(!workspaceRelative||workspaceRelative.startsWith('..')||path.isAbsolute(workspaceRelative))throw new Error('Build workspace must be inside .verification');
function exec(command,args,cwd=workspace,capture=false){
  const r=spawnSync(command,args,{cwd,env:buildEnvironment(),encoding:'utf8',stdio:capture?'pipe':'inherit',maxBuffer:32*1024*1024});
  if(r.error||r.status!==0)throw new Error('Candidate command failed: '+path.basename(command));
  return r.stdout||'';
}
function buildEnvironment(){
  const env={...process.env};
  for(const key of Object.keys(env))if(/^(?:EXPO_PUBLIC_|SENTRY_|OCR_ENGINE$)/.test(key))delete env[key];
  let dsn='';
  if(profile!=='internal'){
    const line=fs.readFileSync(path.join(root,'.env.local'),'utf8').split(/\r?\n/).find(line=>/^\s*EXPO_PUBLIC_SENTRY_DSN\s*=/.test(line));
    dsn=(line?.slice(line.indexOf('=')+1).trim()||'').replace(/^(['"])(.*)\1$/,'$2');
    const target=new URL(dsn);if(target.protocol!=='https:'||!target.hostname.endsWith('.sentry.io')||target.password||!target.username||target.pathname!=='/4512627430522880')throw new Error('Approved Sentry test project required');
  }
  const custody=(profile==='release'||profile==='audit-signed')?readReleaseCustody(path.resolve(root,'..'),process.env.SCANNER_RELEASE_CUSTODY_FILE):null;
  return {...env,...(custody?{SCANNER_RELEASE_KEYSTORE:custody.keystore,SCANNER_RELEASE_PASSWORD_FILE:custody.passwordFile}:{}),EXPO_PUBLIC_SENTRY_DSN:dsn,CI:'1',NODE_ENV:'production',EXPO_NO_DOTENV:'1',EXPO_NO_TELEMETRY:'1',SENTRY_DISABLE_AUTO_UPLOAD:'true',
    SENTRY_AUTH_TOKEN:'',SENTRY_DSN:'',EXPO_PROJECT_ROOT:workspace,EXPO_ROUTER_APP_ROOT:path.join(workspace,'app'),EXPO_PUBLIC_APP_ENV:profile!=='internal'?'evaluation':integrated?'development':'pre-integration',EXPO_PUBLIC_MONITORING_CONSENT:'false',EXPO_PUBLIC_API_BASE_URL:'https://smart-study-scanner.onrender.com'};
}
function owned(){
  const marker=JSON.parse(fs.readFileSync(path.join(workspace,'candidate-owner.json'),'utf8'));
  if(marker.sourceRoot!==root||marker.package!==candidatePackage||fs.realpathSync(workspace)!==workspace)throw new Error('Candidate ownership mismatch');
  return marker;
}
function shortAppPaths(android){
  const stagingName=(integrated?'c7':'c6')+(process.env.SCANNER_BUILD_WORKSPACE?'-'+createHash('sha256').update(workspace).digest('hex').slice(0,8):'');
  const staging=path.resolve(root,'..','tmp',stagingName),marker=path.join(staging,'candidate-owner.json');
  if(fs.existsSync(staging)){
    if(fs.realpathSync(staging)!==staging)throw new Error('Unexpected staging link');
    if(!fs.existsSync(marker)||JSON.parse(fs.readFileSync(marker,'utf8')).workspace!==workspace)throw new Error('Unowned candidate CMake staging');
  }else{fs.mkdirSync(staging,{recursive:true});fs.writeFileSync(marker,JSON.stringify({workspace}));}
  const file=path.join(android,'app','build.gradle'),label='// candidate: short release app target';
  let text=fs.readFileSync(file,'utf8');
  text=text.replace(/\/\/ candidate: short release app target\r?\nandroid\.externalNativeBuild\.cmake\.buildStagingDirectory = file\([^\r\n]+\)\r?\n?/,'');
  fs.writeFileSync(file,text+'\n'+label+'\nandroid.externalNativeBuild.cmake.buildStagingDirectory = file('+JSON.stringify(staging.replaceAll('\\','/'))+')\n');
}
function prepare(versionCode,abi){
  const errors=checkProduction(root);if(errors.length)throw new Error(errors.join('\n'));
  if(!integrated && /createMlKitOcrModule/.test(fs.readFileSync(path.join(root,'src/bootstrap/createApplication.ts'),'utf8')))throw new Error('M6 Placeholder builder cannot package M7 composition; use build-integrated.mjs');
  const prepared=prepareVerification(workspace,false);
  const modules=path.join(workspace,'node_modules');
  if(!fs.existsSync(modules))fs.symlinkSync(path.join(root,'node_modules'),modules,process.platform==='win32'?'junction':'dir');
  if(fs.realpathSync(modules)!==fs.realpathSync(path.join(root,'node_modules')))throw new Error('Unexpected dependencies');
  for(const name of ['index.ts','App.tsx','babel.config.js'])if(fs.existsSync(path.join(root,name)))fs.copyFileSync(path.join(root,name),path.join(workspace,name));
  const pkg=JSON.parse(fs.readFileSync(path.join(workspace,'package.json'),'utf8'));pkg.main='index.ts';pkg.name=integrated?'smart-study-scanner-integration':'smart-study-scanner-candidate';
  fs.writeFileSync(path.join(workspace,'package.json'),JSON.stringify(pkg,null,2)+'\n');
  const versionName=profile==='release'?'1.0.0':(integrated?'1.0.0-m7.':'1.0.0-m6.')+versionCode;
  fs.writeFileSync(path.join(workspace,'app.config.js'),`const base=require(${JSON.stringify(path.join(root,'app.config.js'))});\nmodule.exports={...base,name:${JSON.stringify('Smart Study Scanner')},version:${JSON.stringify(versionName)},\nandroid:{...base.android,package:${JSON.stringify(candidatePackage)},versionCode:${versionCode}},\nplugins:(base.plugins||[]).filter(p=>(Array.isArray(p)?p[0]:p)!=='@sentry/react-native/expo'),\nextra:{automatedBuild:false,releaseStage:${JSON.stringify(profile==='release'?'release-candidate':integrated?'integration':'pre-integration')},ocrEngine:${JSON.stringify(integrated?'google-mlkit-latin':'placeholder-unavailable')},monitoring:${JSON.stringify(profile!=='internal'?(versionCode>=11?'always-on':'session-opt-in'):'noop')},monitoringReviewed:${profile!=='internal'},monitoringAudit:${profile.startsWith('audit')}}};\n`);
  fs.writeFileSync(path.join(workspace,'metro.config.js'),`const path=require('node:path');\nconst {getDefaultConfig}=require('expo/metro-config');\nconst c=getDefaultConfig(__dirname);\nc.maxWorkers=2;\nc.projectRoot=__dirname;\nc.cacheVersion="scanner-workspace-v1:"+__dirname;\nc.watchFolders.push(${JSON.stringify(path.join(root,'node_modules'))});\nc.resolver.blockList=[/[\\\\/]android[\\\\/](?:.*[\\\\/])?(?:build|\\.cxx|\\.gradle)[\\\\/]/];\nmodule.exports=c;\n`);
  const files=[];
  function collect(dir){for(const item of fs.readdirSync(path.join(workspace,dir),{withFileTypes:true})){const rel=path.join(dir,item.name);if(item.isDirectory())collect(rel);else if(/\.[jt]sx?$/.test(item.name))files.push({path:rel.replaceAll('\\','/'),sha256:digest(path.join(workspace,rel))});}}
  for(const dir of ['src','app'])collect(dir);
  files.push({path:'App.tsx',sha256:digest(path.join(workspace,'App.tsx'))},{path:'index.ts',sha256:digest(path.join(workspace,'index.ts'))});
  const revision=spawnSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'});
  if(revision.status!==0||!/^[a-f0-9]{40}$/.test(revision.stdout.trim()))throw new Error('Source revision unavailable');
  const marker={sourceRoot:root,package:candidatePackage,stage:profile==='release'?'release-candidate':integrated?'integration':'pre-integration',profile,baseCommit:revision.stdout.trim(),sourceManifestSha256:createHash('sha256').update(JSON.stringify(files)).digest('hex'),engineVersion:integrated?'16.0.1':null,nativeFingerprint:prepared.fingerprint,versionCode,versionName,abi,lockSha256:digest(path.join(root,'package-lock.json')),sourceFiles:files};
  fs.writeFileSync(path.join(workspace,'candidate-owner.json'),JSON.stringify(marker,null,2));return marker;
}
function cloneNative(marker){
  const seed=path.resolve(process.env.SCANNER_NATIVE_SEED_WORKSPACE||path.join(root,'.verification','app'));
  const seedRelative=path.relative(path.join(root,'.verification'),seed);
  if(!seedRelative||seedRelative.startsWith('..')||path.isAbsolute(seedRelative))throw new Error('Native seed must be inside .verification');
  const owner=JSON.parse(fs.readFileSync(path.join(seed,'verification-owner.json'),'utf8'));
  if(owner.sourceRoot!==root||owner.builtFingerprint!==marker.nativeFingerprint)throw new Error('Compatible owned native seed required');
  const target=path.resolve(workspace,'android');owned();
  if(path.dirname(target)!==workspace)throw new Error('Unsafe native target');
  if(fs.existsSync(target)){
    if(fs.lstatSync(target).isSymbolicLink()||fs.realpathSync(target)!==target)throw new Error('Native target is not owned');
    fs.rmSync(target,{recursive:true,force:true});
  }
  fs.cpSync(path.join(seed,'android'),target,{recursive:true,filter:file=>!file.split(/[\\/]/).some(p=>['build','.gradle','.cxx'].includes(p))});
  function rewrite(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){
    const file=path.join(dir,item.name);if(item.isDirectory())rewrite(file);else if(/\.(kt|java|xml|gradle|properties)$/.test(item.name)){
      let text=fs.readFileSync(file,'utf8').replaceAll('com.smartstudyscanner.mobile.test',candidatePackage).replaceAll('smart-study-scanner-verification','smart-study-scanner').replaceAll('Smart Study Scanner (Verification)','Smart Study Scanner');
      if(file===path.join(target,'app','build.gradle'))text=text.replace(/versionCode \d+/,`versionCode ${marker.versionCode}`).replace(/versionName ["'][^"']+["']/,`versionName '${marker.versionName}'`);
      fs.writeFileSync(file,text);
    }
  }}rewrite(target);
  configureWindowsObjectPaths(target,path.join(root,'.verification',integrated?'m7cxx':'m6cxx'));
  shortAppPaths(target);
}
function sourceMap(){
  const dir=path.join(workspace,'android','app','build','generated','sourcemaps','react','release');
  const file=path.join(dir,'index.android.bundle.map');
  const map=JSON.parse(fs.readFileSync(file,'utf8'));
  if(!(integrated?validateIntegratedSources(map.sources):validateCandidateSources(map.sources)))throw new Error('Bundled source composition is not the candidate');
  if(integrated&&!matchesIntegratedSnapshot(map,owned().sourceFiles))throw new Error('Bundled source contents differ from the prepared integration snapshot');
  return {file,sha256:digest(file)};
}
function tools(){
  const sdk=process.env.ANDROID_HOME||process.env.ANDROID_SDK_ROOT;if(!sdk)throw new Error('Android SDK required');
  const versions=fs.readdirSync(path.join(sdk,'build-tools')).filter(v=>/^\d+\.\d+\.\d+$/.test(v)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
  const dir=path.join(sdk,'build-tools',versions.at(-1));
  return {aapt:path.join(dir,process.platform==='win32'?'aapt.exe':'aapt'),zipalign:path.join(dir,process.platform==='win32'?'zipalign.exe':'zipalign'),apksigner:path.join(dir,process.platform==='win32'?'apksigner.bat':'apksigner')};
}
function verify(){
  const marker=owned(),apk=path.join(workspace,'android','app','build','outputs','apk','release','app-release.apk'),t=tools();
  if(integrated){
    const proof=JSON.parse(fs.readFileSync(path.join(workspace,'internal-build-proof.json'),'utf8'));
    if(!matchesIntegratedBuild(proof,{markerSha256:digest(path.join(workspace,'candidate-owner.json')),apkSha256:digest(apk),sourceMapSha256:sourceMap().sha256}))throw new Error('Prepared source and completed build proof differ; compile the prepared integration snapshot');
  }
  const badging=exec(t.aapt,['dump','badging',apk],workspace,true),contents=exec(t.aapt,['list',apk],workspace,true);
  const sign=process.platform==='win32'?exec('cmd.exe',['/d','/s','/c',t.apksigner,'verify','--verbose','--print-certs',apk],workspace,true):exec(t.apksigner,['verify','--verbose','--print-certs',apk],workspace,true);
  exec(t.zipalign,['-c','-P','16','-v','4',apk],workspace,true);
  const map=sourceMap(),match=badging.match(/package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'/),abis=[...contents.matchAll(/^lib\/([^/]+)\//gm)].map(m=>m[1]);
  const evidence={stage:profile==='release'?'release-candidate':integrated?'integration':'pre-integration',engine:integrated?'google-mlkit-latin':'placeholder-unavailable',monitoring:profile!=='internal'?(marker.versionCode>=11?'always-on':'session-opt-in'):'noop',package:match?.[1],versionCode:Number(match?.[2]),versionName:match?.[3],
    minSdk:Number(badging.match(/sdkVersion:'(\d+)'/)?.[1]),targetSdk:Number(badging.match(/targetSdkVersion:'(\d+)'/)?.[1]),abis:[...new Set(abis)].sort(),launcherActivity:badging.match(/launchable-activity: name='([^']+)'/)?.[1],
    applicationLabel:badging.match(/^application-label:'([^']+)'/m)?.[1],bundledJs:contents.split(/\r?\n/).includes('assets/index.android.bundle'),debuggable:/application-debuggable/.test(badging),signatureVerified:true,aligned:true,
    certificateSha256:sign.match(/certificate SHA-256 digest: ([a-f0-9]+)/i)?.[1],signing:profile==='release'?'custodian-release':profile==='audit-signed'?'custodian-audit':'android-debug-internal-only',finalProductionAccepted:false,sourceMapVerified:true,sourceMapSha256:map.sha256,
    apkSha256:digest(apk),apkBytes:fs.statSync(apk).size,source:marker};
  if(evidence.versionCode!==marker.versionCode||evidence.versionName!==marker.versionName||evidence.abis.join(',')!==marker.abi)throw new Error('Artifact does not match prepared candidate');
  if(profile==='audit-signed'&&evidence.certificateSha256!==readReleaseCustody(path.resolve(root,'..'),process.env.SCANNER_RELEASE_CUSTODY_FILE).certificateSha256)throw new Error('Audit custodian certificate mismatch');
  const errors=profile==='release'?validateReleaseEvidence(evidence,readReleaseCustody(path.resolve(root,'..'),process.env.SCANNER_RELEASE_CUSTODY_FILE).certificateSha256):integrated?validateIntegratedEvidence(evidence):validateCandidateEvidence(evidence);if(errors.length)throw new Error(errors.join('; '));
  fs.writeFileSync(path.join(workspace,integrated?'integrated-artifact.json':'candidate-artifact.json'),JSON.stringify(evidence,null,2)+'\n');
  console.log(JSON.stringify({...evidence,source:undefined},null,2));return evidence;
}
function main(){
  const [action,...args]=process.argv.slice(2);let versionCode=integrated?6:2,abi='x86_64';
  for(let i=0;i<args.length;i+=2){if(args[i]==='--version-code')versionCode=Number(args[i+1]);else if(args[i]==='--abi')abi=args[i+1];else if(args[i]==='--profile')profile=args[i+1];else throw new Error('Unsupported flag');}
  if(!['internal','audit','audit-signed','release'].includes(profile)||(!integrated&&profile!=='internal')||(profile.startsWith('audit')&&versionCode<7))throw new Error('Invalid build profile/version');
  if(profile==='release'&&(versionCode<8||abi.split(',').sort().join(',')!=='arm64-v8a,x86_64'))throw new Error('Release requires version >=8 and both ABIs');
  const abis=abi.split(',');
  if(integrated && versionCode<6)throw new Error('Integration requires explicit version-code >=6');
  if(!['--prepare-only','--clone-native','--compile-prepared','--verify','--build'].includes(action)||!Number.isSafeInteger(versionCode)||versionCode<2||versionCode>999||!abis.length||new Set(abis).size!==abis.length||abis.some(a=>!['x86_64','arm64-v8a'].includes(a)))throw new Error('Explicit candidate action/version/ABI required');
  abi=abis.sort().join(',');
  const marker=['--compile-prepared','--verify'].includes(action)?owned():prepare(versionCode,abi);
  profile=marker.profile||'internal';
  if(action==='--clone-native'||action==='--build')cloneNative(marker);
  if(action==='--compile-prepared'||action==='--build'){
    owned();const android=path.join(workspace,'android');
    // The SDK template's 512MiB metaspace exhausted class metadata in the first
    // multi-ABI release. Bound the heap and give this owned build more metadata
    // room; leave the user's/global Gradle configuration untouched.
    const propertiesFile=path.join(android,'gradle.properties');
    const properties=fs.readFileSync(propertiesFile,'utf8');
    fs.writeFileSync(propertiesFile,properties.replace(/^org\.gradle\.jvmargs=.*$/m,'org.gradle.jvmargs=-Xmx2048m -XX:MaxMetaspaceSize=1024m'));
    const gradleFile=path.join(android,'app','build.gradle'),gradle=fs.readFileSync(gradleFile,'utf8');
    if(!gradle.includes("applicationId '"+candidatePackage+"'"))throw new Error('Wrong native candidate package');
    fs.writeFileSync(gradleFile,gradle.replace(/versionCode \d+/,`versionCode ${marker.versionCode}`).replace(/versionName ["'][^"']+["']/,`versionName '${marker.versionName}'`));
    shortAppPaths(android);
    if(integrated){
      const stringsFile=path.join(android,'app','src','main','res','values','strings.xml');
      const strings=fs.readFileSync(stringsFile,'utf8');
      if(!/<string name="app_name">[^<]*<\/string>/.test(strings))throw new Error('Android app label resource missing');
      fs.writeFileSync(stringsFile,strings.replace(/<string name="app_name">[^<]*<\/string>/,'<string name="app_name">Smart Study Scanner</string>'));
    }
    const signingLabel='// scanner: externally held custodian key';
    let signing=fs.readFileSync(gradleFile,'utf8');
    const signingIndex=signing.indexOf(signingLabel);
    if(signingIndex>=0)signing=signing.slice(0,signingIndex);
    if(profile==='release'||profile==='audit-signed'){
      readReleaseCustody(path.resolve(root,'..'),process.env.SCANNER_RELEASE_CUSTODY_FILE);
      signing+='\n'+signingLabel+'\nandroid { signingConfigs { scannerCustodian { storeFile file(System.getenv("SCANNER_RELEASE_KEYSTORE")); storePassword new File(System.getenv("SCANNER_RELEASE_PASSWORD_FILE")).getText("UTF-8").trim(); keyAlias "smart-study-scanner"; keyPassword new File(System.getenv("SCANNER_RELEASE_PASSWORD_FILE")).getText("UTF-8").trim() } }; buildTypes { release { signingConfig signingConfigs.scannerCustodian } } }\n';
    }
    fs.writeFileSync(gradleFile,signing);
    shortAppPaths(android);
    for(const entry of marker.sourceFiles)if(digest(path.join(workspace,entry.path))!==entry.sha256)throw new Error('Prepared source changed');
    const flags=[':app:assembleRelease','--no-daemon','--max-workers','2','-PreactNativeArchitectures='+marker.abi,'--console=plain'];
    if(process.platform==='win32')exec('cmd.exe',['/d','/s','/c','gradlew.bat',...flags],android);else exec('./gradlew',flags,android);
    if(integrated){
      const proof={markerSha256:digest(path.join(workspace,'candidate-owner.json')),apkSha256:digest(path.join(android,'app','build','outputs','apk','release','app-release.apk')),sourceMapSha256:sourceMap().sha256};
      fs.writeFileSync(path.join(workspace,'internal-build-proof.json'),JSON.stringify(proof,null,2)+'\n');
    }
    verify();
  }else if(action==='--verify')verify();else console.log('Prepared owned internal build; no install, telemetry or publication.');
}
main();
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{buildInternalApk();}catch(error){console.error('Candidate unavailable: '+(error instanceof Error?error.message:'unknown error'));process.exitCode=1;}
}
