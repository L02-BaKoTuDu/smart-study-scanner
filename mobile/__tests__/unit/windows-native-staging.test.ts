import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

test('short native staging is configured before eager Expo plugins and stays idempotent',() => {
  const script=pathToFileURL(resolve(__dirname,'../../scripts/build-verification.mjs')).href;
  const result=spawnSync(process.execPath,['--input-type=module','-e',`
    import { configureWindowsObjectPaths } from ${JSON.stringify(script)};
    import { mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,realpathSync } from 'node:fs';
    import { tmpdir } from 'node:os';
    import { join,dirname } from 'node:path';
    import assert from 'node:assert/strict';
    const root=mkdtempSync(join(tmpdir(),'scanner-staging-'));
    try {
      const android=join(root,'verification','app','android'); mkdirSync(join(android,'app'),{recursive:true});
      const appFile=join(android,'app','build.gradle');
      const projectFile=join(android,'build.gradle');
      const oldBudget='// verification: bounded Windows CMake object paths\\nandroid.defaultConfig.externalNativeBuild.cmake.arguments.add("-DCMAKE_OBJECT_PATH_MAX=240")\\n';
      writeFileSync(appFile,'android {}\\n'+oldBudget);
      writeFileSync(projectFile,'buildscript {}\\napply plugin: "expo-root-project"\\n');
      delete process.env.SCANNER_NATIVE_BUILD_ROOT;
      configureWindowsObjectPaths(android);
      const defaultDirectory=join(root,'verification','cxx').replaceAll('\\\\','/');
      assert(readFileSync(projectFile,'utf8').includes(defaultDirectory));
      assert(readFileSync(appFile,'utf8').includes('-DCMAKE_OBJECT_PATH_MAX=254'));
      assert(!readFileSync(appFile,'utf8').includes('-DCMAKE_OBJECT_PATH_MAX=240'));
      configureWindowsObjectPaths(android,join(root,'c'));
      const first=readFileSync(join(android,'build.gradle'),'utf8');
      assert(first.indexOf('buildStagingDirectory = new File')<first.indexOf('apply plugin: "expo-root-project"'));
      configureWindowsObjectPaths(android,join(root,'c'));
      assert.equal(readFileSync(join(android,'build.gradle'),'utf8'),first);
      assert.equal((first.match(/short isolated CMake staging/g)||[]).length,1);
      assert.throws(()=>configureWindowsObjectPaths(android,'relative-path'),/absolute/);
    } finally {
      assert.equal(dirname(realpathSync(root)),realpathSync(tmpdir()));
      rmSync(root,{recursive:true,force:true});
    }
  `],{encoding:'utf8'});
  expect(result.error).toBeUndefined(); expect(result.stderr).toBe(''); expect(result.status).toBe(0);
});
