import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

test('native fingerprint ignores new generated directories but changes with actual module source', () => {
  const script=pathToFileURL(resolve(__dirname,'../../scripts/build-verification.mjs')).href;
  const result=spawnSync(process.execPath,['--input-type=module','-e',`
    import { nativeSource } from ${JSON.stringify(script)};
    import { mkdtempSync,mkdirSync,writeFileSync,rmSync,realpathSync } from 'node:fs';
    import { tmpdir } from 'node:os';
    import { join,dirname } from 'node:path';
    import assert from 'node:assert/strict';
    const root=mkdtempSync(join(tmpdir(),'scanner-fingerprint-'));
    try {
      const file=join(root,'Module.kt'); writeFileSync(file,'actual source');
      const before=nativeSource(root);
      for (const name of ['build','.cxx','.gradle']) { mkdirSync(join(root,name)); writeFileSync(join(root,name,'generated'),'output'); }
      assert.equal(nativeSource(root),before);
      writeFileSync(file,'changed native source'); assert.notEqual(nativeSource(root),before);
    } finally {
      assert.equal(dirname(realpathSync(root)),realpathSync(tmpdir()));
      rmSync(root,{recursive:true,force:true});
    }
  `],{ encoding:'utf8' });
  expect(result.error).toBeUndefined(); expect(result.stderr).toBe(''); expect(result.status).toBe(0);
});
