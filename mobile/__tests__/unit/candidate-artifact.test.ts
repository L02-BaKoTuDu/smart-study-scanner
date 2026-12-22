import {spawnSync} from 'node:child_process';
import path from 'node:path';

test.each(['build-integrated.mjs','install-integrated.mjs'])('%s refuses an external build workspace before build/device access',script=>{
 const result=spawnSync(process.execPath,[path.resolve('scripts',script),'--verify'],{
  encoding:'utf8',env:{...process.env,SCANNER_BUILD_WORKSPACE:path.resolve('..')},
 });
 expect(result.status).toBe(1);
 expect(result.stderr).toContain('workspace must be inside .verification');
});

test('candidate artifact and source guards reject wrong engine, test packages and incomplete standalone evidence',()=>{
  const module=path.resolve('scripts/build-candidate.mjs').replaceAll('\\','/');
  const script=`import assert from 'node:assert/strict';import {validateCandidateEvidence,validateCandidateSources} from ${JSON.stringify('file:///'+module)};
  const good={package:'com.smartstudyscanner.mobile',launcherActivity:'com.smartstudyscanner.mobile.MainActivity',stage:'pre-integration',engine:'placeholder-unavailable',monitoring:'noop',bundledJs:true,debuggable:false,signatureVerified:true,aligned:true,certificateSha256:'a'.repeat(64),abis:['x86_64'],versionCode:2,versionName:'1.0.0-m6.2',sourceMapVerified:true,finalProductionAccepted:false,signing:'android-debug-internal-only',minSdk:24,targetSdk:36};
  assert.deepEqual(validateCandidateEvidence(good),[]);
  for(const change of [{package:good.package+'.test'},{package:'com.smartscannermonitoringaudit'},{launcherActivity:undefined},{launcherActivity:good.package+'.test.MainActivity'},{engine:'mlkit_latin'},{engine:'fake'},{monitoring:'sentry'},{bundledJs:false},{debuggable:true},{signatureVerified:false},{aligned:false},{certificateSha256:''},{abis:['x86']},{versionCode:1},{sourceMapVerified:false},{finalProductionAccepted:true},{minSdk:34}])assert(validateCandidateEvidence({...good,...change}).length>0);
  const sources=['/app/index.ts','/src/features/ocr/data/PlaceholderOcrEngine.ts'];assert(validateCandidateSources(sources));
  for(const source of ['test-support/native/entry.tsx','monitoring-verification/entry.tsx','src/FakeOcrEngine.ts','src/GoogleMlKitOcrEngine.ts','src/production-module.ts'])assert(!validateCandidateSources([...sources,source]));
  assert(!validateCandidateSources([]));console.log('PASS candidate guards');`;
  const result=spawnSync(process.execPath,['--input-type=module','-e',script],{encoding:'utf8'});
  expect(result.status).toBe(0);expect(result.stdout).toContain('PASS candidate guards');
});

test.each(['--release','--production','--compile-prepared --abi fake'])('candidate CLI rejects unsupported action %s without building',argument=>{
  const result=spawnSync(process.execPath,[path.resolve('scripts/build-candidate.mjs'),...argument.split(' ')],{encoding:'utf8'});
  expect(result.status).toBe(1);expect(result.stderr).toContain('candidate action');
});

test.each(['', '../device', 'emulator-5554;command'])('installer rejects ambiguous/unsafe serial %p before any device call',serial=>{
 const result=spawnSync(process.execPath,[path.resolve('scripts/install-candidate.mjs'),serial],{encoding:'utf8'});
 expect(result.status).toBe(1);expect(result.stderr).toContain('explicit USB/emulator serial');
});
