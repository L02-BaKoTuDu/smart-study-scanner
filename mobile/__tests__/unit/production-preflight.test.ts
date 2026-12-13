import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync, lstatSync } from 'node:fs';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';

const root = process.cwd();
const productionCheck = path.resolve('scripts/check-production.mjs');
const verificationBuild = path.resolve('scripts/build-verification.mjs');
const temporary: string[] = [];
afterEach(() => {
  for (const directory of temporary.splice(0)) rmSync(directory, { recursive: true, force: true });
});
function project(main = 'index.ts', id = 'com.smartstudyscanner.mobile', source = 'export {};') {
  const directory = mkdtempSync(path.join(tmpdir(), 'sss-production-'));
  temporary.push(directory);
  writeFileSync(path.join(directory, 'package.json'), JSON.stringify({ main }));
  writeFileSync(path.join(directory, 'app.config.js'), `module.exports={name:'Smart Study Scanner',android:{package:${JSON.stringify(id)}}};`);
  writeFileSync(path.join(directory, 'index.ts'), source);
  return directory;
}
function check(directory: string, override?: string) {
  return spawnSync(process.execPath, [productionCheck, '--root', directory], {
    encoding: 'utf8', env: { ...process.env, EXPO_PUBLIC_OCR_ENGINE: override ?? '' },
  });
}
test('normal production identity and graph pass without loading a native engine', () => {
  expect(check(project()).status).toBe(0);
});
test.each([
  ['test-support/native/entry.tsx', 'com.smartstudyscanner.mobile', 'main must remain'],
  ['index.ts', 'com.smartstudyscanner.mobile.test', 'identity'],
])('rejects verification entry/identity from production', (main, id, message) => {
  const result = check(project(main, id));
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(message);
});
test('rejects public runtime Fake selection', () => {
  const result = check(project(), 'fake');
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('engine overrides');
});
test('rejects a transitive Fake/test-support import', () => {
  const directory = project('index.ts', 'com.smartstudyscanner.mobile', "import './test-support/Fake';");
  mkdirSync(path.join(directory, 'test-support'));
  writeFileSync(path.join(directory, 'test-support', 'Fake.ts'), 'export {};');
  const result = check(directory);
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('test/Fake');
});
test.each([['--release'], ['--build', '--release'], ['--profile', 'production']])('verification helper rejects release/unknown arguments before build', (...args) => {
  const result = spawnSync(process.execPath, [verificationBuild, ...args], { encoding: 'utf8' });
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('forbidden');
});
test('prepares a separate main/identity without changing production or copying environment files', () => {
  const workspace = path.resolve('.verification', `test-${randomUUID()}`);
  const relative = path.relative(path.join(root, '.verification'), workspace);
  if (relative.startsWith('..') || path.isAbsolute(relative) || !relative.startsWith('test-') || existsSync(workspace)) {
    throw new Error('Unsafe fixture directory');
  }
  const original = readFileSync('package.json', 'utf8');
  try {
    const result = spawnSync(process.execPath, [verificationBuild, '--prepare-only', '--workspace', workspace], {
      encoding: 'utf8', env: { ...process.env, EXPO_PUBLIC_SENTRY_DSN: 'sentinel-must-not-be-copied', SENTRY_AUTH_TOKEN: 'sentinel-private-token' },
    });
    expect(result.status).toBe(0);
    const manifest = JSON.parse(readFileSync(path.join(workspace, 'package.json'), 'utf8'));
    expect(manifest.main).toBe('test-support/native/entry.tsx');
    expect(manifest.dependencies).not.toHaveProperty('@sentry/react-native');
    expect(readFileSync('package.json', 'utf8')).toBe(original);
    expect(readFileSync(path.join(workspace, 'app.config.js'), 'utf8')).toContain('com.smartstudyscanner.mobile.test');
    expect(lstatSync(path.join(workspace, 'src')).isSymbolicLink()).toBe(false);
    expect(readFileSync(path.join(workspace, 'src/core/contracts/images.ts'), 'utf8')).toBe(readFileSync('src/core/contracts/images.ts', 'utf8'));
    expect(existsSync(path.join(workspace, '.env'))).toBe(false);
    expect(JSON.stringify(manifest)).not.toContain('sentinel-');
    expect(check(workspace).status).toBe(1);
  } finally {
    if (existsSync(workspace)) rmSync(workspace, { recursive: true, force: true });
  }
});
