import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

test('integration guard requires real engine and rejects test/placeholder or final-release claims', () => {
  const module=pathToFileURL(path.resolve('scripts/integrated-artifact.mjs')).href;
  const result=spawnSync(process.execPath,['--input-type=module','-e',`
    import assert from 'node:assert/strict';
    import {createHash} from 'node:crypto';
    import {validateIntegratedSources as sources,validateIntegratedEvidence as evidence,matchesIntegratedBuild as built,matchesIntegratedSnapshot as snapshot} from ${JSON.stringify(module)};
    const expected=[{path:'src/bootstrap/createApplication.ts',sha256:createHash('sha256').update('current source').digest('hex')}];
    const map={sources:['../integrated/src/bootstrap/createApplication.ts'],sourcesContent:['current source']};
    assert(snapshot(map,expected)); assert(!snapshot({...map,sourcesContent:['old cached source']},expected));
    assert(!snapshot({...map,sourcesContent:null},expected)); assert(!snapshot({...map,sources:[]},expected));
    assert(snapshot({sources:[...map.sources,'/node_modules/dependency/index.ts'],sourcesContent:[...map.sourcesContent,'dependency code']},[...expected,{path:'index.ts',sha256:'a'.repeat(64)}]));
    const proof={markerSha256:'a'.repeat(64),apkSha256:'b'.repeat(64),sourceMapSha256:'c'.repeat(64)};
    assert(built(proof,proof)); assert(!built(null,proof));
    for(const key of Object.keys(proof))assert(!built(proof,{...proof,[key]:'d'.repeat(64)}));
    const files=['/src/features/ocr/data/GoogleMlKitOcrEngine.ts','/src/features/ocr/production-module.ts'];
    assert(sources(files));
    for(const file of ['PlaceholderOcrEngine.ts','FakeOcrEngine.ts','test-support/entry.tsx','monitoring-verification/entry.tsx'])assert(!sources([...files,file]));
    assert(!sources(files.slice(0,1))); assert(!sources([]));
    const good={package:'com.smartstudyscanner.mobile',launcherActivity:'com.smartstudyscanner.mobile.MainActivity',stage:'integration',engine:'google-mlkit-latin',monitoring:'noop',bundledJs:true,debuggable:false,signatureVerified:true,aligned:true,certificateSha256:'a'.repeat(64),abis:['arm64-v8a','x86_64'],versionCode:6,versionName:'1.0.0-m7.6',sourceMapVerified:true,finalProductionAccepted:false,signing:'android-debug-internal-only',minSdk:24,targetSdk:36};
    good.applicationLabel='Smart Study Scanner';
    assert.deepEqual(evidence(good),[]);
    assert(evidence({...good,applicationLabel:'Smart Scanner'}).length>0);
    for(const change of [{engine:'fake'},{engine:'placeholder-unavailable'},{stage:'production'},{finalProductionAccepted:true},{monitoring:'sentry'},{signing:'production'},{certificateSha256:'x'},{versionCode:5},{versionName:'1.0.0-m6.6'},{bundledJs:false},{debuggable:true},{sourceMapVerified:false},{minSdk:34},{abis:['x86']}])assert(evidence({...good,...change}).length>0);
  `],{encoding:'utf8'});
  expect(result.status).toBe(0);
});

test('M6 builder refuses current real-engine composition before replacing its historical snapshot', () => {
  const result=spawnSync(process.execPath,[path.resolve('scripts/build-candidate.mjs'),'--prepare-only'],{encoding:'utf8'});
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('M6 Placeholder builder cannot package M7');
});
