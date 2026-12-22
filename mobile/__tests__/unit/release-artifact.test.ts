import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
test('release verifier rejects debug cert, wrong name, incomplete/final claims; custody cannot be in Git',()=>{
 const module=pathToFileURL(path.resolve('scripts/release-artifact.mjs')).href;
 const script=`import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {readReleaseCustody,validateReleaseEvidence} from ${JSON.stringify(module)};
 const cert='a'.repeat(64),good={package:'com.smartstudyscanner.mobile',launcherActivity:'com.smartstudyscanner.mobile.MainActivity',applicationLabel:'Smart Study Scanner',stage:'release-candidate',engine:'google-mlkit-latin',monitoring:'session-opt-in',signing:'custodian-release',certificateSha256:cert,bundledJs:true,debuggable:false,aligned:true,signatureVerified:true,sourceMapVerified:true,finalProductionAccepted:false,versionName:'1.0.0',versionCode:9,minSdk:24,targetSdk:36,abis:['arm64-v8a','x86_64']};
 assert.deepEqual(validateReleaseEvidence(good,cert),[]);
 assert.deepEqual(validateReleaseEvidence({...good,versionCode:11,monitoring:'always-on'},cert),[]);
 assert(validateReleaseEvidence({...good,versionCode:11},cert).length);
 assert(validateReleaseEvidence({...good,monitoring:'always-on'},cert).length);
 for(const changed of [{applicationLabel:'Smart Scanner'},{certificateSha256:'b'.repeat(64)},{signing:'android-debug-internal-only'},{debuggable:true},{bundledJs:false},{finalProductionAccepted:true},{sourceMapVerified:false},{abis:['x86_64']},{versionCode:7}])assert(validateReleaseEvidence({...good,...changed},cert).length);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'m7-release-')),repo=path.join(dir,'repo');fs.mkdirSync(repo);
 try{
  const key=path.join(dir,'fixture.keystore'),pass=path.join(dir,'fixture-password'),meta=path.join(dir,'custody.json');fs.writeFileSync(key,'fixture only');fs.writeFileSync(pass,'fixture only');
  const custody={custodian:'Nguyễn Thành Công',alias:'smart-study-scanner',certificateSha256:cert,keystore:key,passwordFile:pass};fs.writeFileSync(meta,JSON.stringify(custody));
  assert.equal(readReleaseCustody(repo,meta).certificateSha256,cert);
  assert.throws(()=>readReleaseCustody(repo,''));
  const inside=path.join(repo,'secret');fs.writeFileSync(inside,'fixture only');fs.writeFileSync(meta,JSON.stringify({...custody,passwordFile:inside}));assert.throws(()=>readReleaseCustody(repo,meta));
 }finally{if(!path.resolve(dir).startsWith(path.resolve(os.tmpdir())+path.sep))throw Error('Unsafe fixture cleanup');fs.rmSync(dir,{recursive:true,force:true});}
 `;
 const result=spawnSync(process.execPath,['--input-type=module','-e',script],{encoding:'utf8'});expect(result.status).toBe(0);
});
