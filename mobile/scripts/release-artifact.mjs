import fs from 'node:fs';
import path from 'node:path';

export function readReleaseCustody(repo,filename){
  if(!filename||!path.isAbsolute(filename))throw new Error('Explicit external custody file required');
  function external(file){
    const real=fs.realpathSync(file),relative=path.relative(fs.realpathSync(repo),real);
    if(!relative||(!relative.startsWith('..'+path.sep)&&!path.isAbsolute(relative)))throw new Error('Signing material cannot be inside repository');
    return real;
  }
  const custody=JSON.parse(fs.readFileSync(external(filename),'utf8').replace(/^\uFEFF/,''));
  if(custody.custodian!=='Nguyễn Thành Công'||custody.alias!=='smart-study-scanner'||!/^[a-f0-9]{64}$/.test(custody.certificateSha256))throw new Error('Release custody metadata invalid');
  return{...custody,keystore:external(custody.keystore),passwordFile:external(custody.passwordFile)};
}

export function validateReleaseEvidence(e,certificate){
  const errors=[];
  if(e.applicationLabel!=='Smart Study Scanner')errors.push('Android application label mismatch');
  if(e.package!=='com.smartstudyscanner.mobile'||e.launcherActivity!==e.package+'.MainActivity'||e.stage!=='release-candidate'||e.engine!=='google-mlkit-latin'||e.monitoring!==(e.versionCode>=11?'always-on':'session-opt-in'))errors.push('Release identity/composition mismatch');
  if(e.signing!=='custodian-release'||e.certificateSha256!==certificate||!/^[a-f0-9]{64}$/i.test(certificate||''))errors.push('Custodian signature mismatch');
  if(!e.bundledJs||e.debuggable||!e.aligned||!e.signatureVerified||!e.sourceMapVerified||e.finalProductionAccepted!==false)errors.push('Release verification incomplete');
  if(e.versionName!=='1.0.0'||!Number.isSafeInteger(e.versionCode)||e.versionCode<8||!Number.isInteger(e.minSdk)||e.minSdk>33||e.targetSdk<33||e.abis?.join(',')!=='arm64-v8a,x86_64')errors.push('Release version/SDK/ABI mismatch');
  return errors;
}
