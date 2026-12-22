import { createHash } from 'node:crypto';

export function matchesIntegratedSnapshot(map, files) {
  if(!Array.isArray(map?.sources)||!Array.isArray(map.sourcesContent)||!Array.isArray(files))return false;
  const checked=new Set();
  for(let index=0;index<map.sources.length;index++){
    const name=String(map.sources[index]).replaceAll('\\','/');
    // Metro emits project-relative /src, /app, /index paths. Do not suffix-match
    // index.ts: that would compare every dependency's index against our entry.
    const relative=name.replace(/^(?:\.\.\/integrated\/|\/)/,'');
    const entry=files.find(file=>relative===file.path);
    if(!entry)continue;
    const content=map.sourcesContent[index];
    if(typeof content!=='string'||createHash('sha256').update(content).digest('hex')!==entry.sha256)return false;
    checked.add(entry.path);
  }
  return checked.has('src/bootstrap/createApplication.ts')&&
    (!files.some(file=>file.path==='app/privacy.tsx')||checked.has('app/privacy.tsx'));
}

export function validateIntegratedSources(sources) {
  if (!Array.isArray(sources) || !sources.length) return false;
  const names=sources.map(s=>String(s).replaceAll('\\','/'));
  return names.some(s=>s.endsWith('/GoogleMlKitOcrEngine.ts')) &&
    names.some(s=>s.endsWith('/production-module.ts')) &&
    !names.some(s=>/(?:test-support\/|monitoring-verification\/|FakeOcrEngine|VerificationApp|PlaceholderOcrEngine)/.test(s));
}

/** A freshly prepared snapshot cannot be mistaken for a previously built APK. */
export function matchesIntegratedBuild(proof, actual) {
  return !!proof && ['markerSha256','apkSha256','sourceMapSha256'].every(key =>
    /^[a-f0-9]{64}$/i.test(actual[key]||'') && proof[key]===actual[key]);
}

/** Internal debug-key integration build, deliberately not final acceptance. */
export function validateIntegratedEvidence(e) {
  const errors=[];
  if(e.applicationLabel!=='Smart Study Scanner')errors.push('Android application label must be Smart Study Scanner');
  if(e.package!=='com.smartstudyscanner.mobile'||e.launcherActivity!==e.package+'.MainActivity'||e.stage!=='integration'||e.engine!=='google-mlkit-latin'||!(e.monitoring==='noop'||(e.versionCode>=7&&e.monitoring===(e.versionCode>=11?'always-on':'session-opt-in'))))errors.push('Wrong integration identity/composition');
  if(!e.bundledJs||e.debuggable||!e.signatureVerified||!e.aligned||!/^[a-f0-9]{64}$/i.test(e.certificateSha256||''))errors.push('Standalone artifact checks incomplete');
  if(!Array.isArray(e.abis)||!e.abis.length||new Set(e.abis).size!==e.abis.length||e.abis.some(a=>!['x86_64','arm64-v8a'].includes(a)))errors.push('Unsupported ABI');
  if(!Number.isSafeInteger(e.versionCode)||e.versionCode<6||e.versionName!=='1.0.0-m7.'+e.versionCode)errors.push('Integration version missing');
  if(!e.sourceMapVerified||e.finalProductionAccepted!==false||!(e.signing==='android-debug-internal-only'||(e.versionCode>=7&&e.monitoring===(e.versionCode>=11?'always-on':'session-opt-in')&&e.signing==='custodian-audit')))errors.push('Internal/final distinction missing');
  if(!Number.isInteger(e.minSdk)||e.minSdk>33||!Number.isInteger(e.targetSdk)||e.targetSdk<33)errors.push('Invalid SDK metadata');
  return errors;
}
