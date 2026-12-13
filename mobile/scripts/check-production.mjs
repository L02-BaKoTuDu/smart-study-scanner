import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { checkArchitecture } from './check-architecture.mjs';

export function checkProduction(rootDirectory, environment = process.env) {
  const root = path.resolve(rootDirectory);
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const errors = [];
  if (manifest.main !== 'index.ts') errors.push('Production main must remain index.ts; verification/Fake entries are forbidden.');
  if (environment.EXPO_PUBLIC_OCR_ENGINE || environment.OCR_ENGINE === 'fake') errors.push('Public/runtime engine overrides are unsupported in production.');
  const require = createRequire(path.join(root, 'package.json'));
  const configFile = path.join(root, 'app.config.js');
  delete require.cache[require.resolve(configFile)];
  const config = require(configFile);
  if (config.android?.package !== 'com.smartstudyscanner.mobile' || /verification/i.test(config.name ?? '')) {
    errors.push('Production application identity cannot be a verification target.');
  }
  errors.push(...checkArchitecture(root).errors);
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const index = process.argv.indexOf('--root');
  const errors = checkProduction(index >= 0 ? process.argv[index + 1] : process.cwd());
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
  else console.log('Production preflight passed: normal identity/entry, no verification/Fake imports or runtime engine override.');
}
