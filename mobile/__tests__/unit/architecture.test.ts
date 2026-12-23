import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const script = path.resolve('scripts/check-architecture.mjs');
const fixtures: string[] = [];

function fixture(files: Record<string, string>) {
  const root = mkdtempSync(path.join(tmpdir(), 'sss-architecture-'));
  fixtures.push(root);
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(root, name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  return root;
}

afterEach(() => {
  for (const root of fixtures.splice(0)) rmSync(root, { recursive: true, force: true });
});

test('accepts type-only public contracts and composition imports', () => {
  const root = fixture({
    'src/features/library/index.ts': 'export type Document = { id: string };',
    'src/features/library/module.ts': 'export const createLibrary = () => ({});',
    'src/features/ocr/domain/engine.ts': "import type { Document } from '../../library'; export type Input = Document;",
    'src/app/composition.ts': "import { createLibrary } from '../features/library/module'; createLibrary();",
  });
  expect(execFileSync(process.execPath, [script, '--root', root], { encoding: 'utf8' })).toContain('Architecture passed');
});

test('UI composition adapters can use public UI while non-UI bootstrap files cannot',()=>{
  const good=fixture({
    'src/features/library/ui.ts':'export const Grid=()=>null;',
    'src/bootstrap/presentation/LibraryRoute.tsx':"import { Grid } from '../../features/library/ui'; export const Route=Grid;",
  });
  expect(execFileSync(process.execPath,[script,'--root',good],{encoding:'utf8'})).toContain('Architecture passed');
  const bad=fixture({
    'src/features/library/ui.ts':'export const Grid=()=>null;',
    'src/bootstrap/createApplication.ts':"import { Grid } from '../features/library/ui'; void Grid;",
  });
  const result=spawnSync(process.execPath,[script,'--root',bad],{encoding:'utf8'});
  expect(result.status).toBe(1);expect(result.stderr).toContain('UI-only');
});

test.each([
  ['framework in Domain', 'src/features/ocr/domain/engine.ts', "import 'react-native';", 'Domain cannot depend'],
  ['framework import-type in Domain', 'src/features/ocr/domain/engine.ts', "export type Style = import('react-native').ViewStyle;", 'Domain cannot depend'],
  ['Domain into Data', 'src/features/ocr/domain/engine.ts', "import '../data/adapter';", 'Domain must remain'],
  ['Presentation into Data', 'src/features/ocr/presentation/screen.ts', "import '../data/adapter';", 'Presentation cannot import'],
  ['Data into Presentation', 'src/features/ocr/data/source.ts', "import '../presentation/screen';", 'Data cannot import'],
  ['Core into feature', 'src/core/contracts/image.ts', "import '../../features/library';", 'Core cannot import'],
  ['deep cross-feature type export', 'src/features/ocr/domain/engine.ts', "export type { Private } from '../../library/domain/private';", 'public entry'],
  ['module from screen', 'src/features/ocr/presentation/screen.ts', "import '../../library/module';", 'composition-only'],
  ['own module from screen', 'src/features/ocr/presentation/screen.ts', "import '../module';", 'composition-only'],
  ['UI from Domain', 'src/features/ocr/domain/engine.ts', "import '../../library/ui';", 'UI-only'],
  ['own UI from Domain', 'src/features/ocr/domain/engine.ts', "import '../ui';", 'UI-only'],
  ['production into Fake', 'index.ts', "import './test-support/Fake';", 'test/Fake'],
  ['dynamic package import', 'src/features/ocr/domain/engine.ts', "const name = 'expo'; import(name);", 'Nonliteral'],
  ['require in Domain', 'src/features/ocr/domain/engine.ts', "require('expo-sqlite');", 'Domain cannot depend'],
  ['public barrel leaks adapter', 'src/features/library/index.ts', "export * from './data/adapter';", 'cannot expose'],
])('rejects %s', (_name, file, source, expected) => {
  const root = fixture({
    'src/features/ocr/data/adapter.ts': 'export {};',
    'src/features/ocr/presentation/screen.ts': 'export {};',
    'src/features/ocr/module.ts': 'export {};',
    'src/features/ocr/ui.ts': 'export {};',
    'src/features/library/index.ts': 'export {};',
    'src/features/library/domain/private.ts': 'export type Private = string;',
    'src/features/library/data/adapter.ts': 'export const privateAdapter = {};',
    'src/features/library/module.ts': 'export {};',
    'src/features/library/ui.ts': 'export {};',
    'test-support/Fake.ts': 'export {};',
    [file]: source,
  });
  const result = spawnSync(process.execPath, [script, '--root', root], { encoding: 'utf8' });
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(expected);
});

test('resolves aliases before enforcing deep-import boundaries', () => {
  const root = fixture({
    'tsconfig.json': JSON.stringify({ compilerOptions: { paths: { '@library/*': ['./src/features/library/*'] } } }),
    'src/features/library/data/adapter.ts': 'export const adapter = {};',
    'src/features/ocr/domain/engine.ts': "import { adapter } from '@library/data/adapter'; void adapter;",
  });
  const result = spawnSync(process.execPath, [script, '--root', root], { encoding: 'utf8' });
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('public entry');
});

test('rejects cyclic imports with a useful path', () => {
  const root = fixture({
    'src/core/contracts/a.ts': "import './b';",
    'src/core/contracts/b.ts': "import './a';",
  });
  const result = spawnSync(process.execPath, [script, '--root', root], { encoding: 'utf8' });
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('Import cycle:');
  expect(result.stderr).toContain('a.ts');
});

test('checks root Router routes and permits only composition to build modules',() => {
  const root=fixture({ 'app/index.tsx':"import '../test-support/Fake';",'test-support/Fake.ts':'export {};',
    'src/features/library/module.ts':'export const createLibrary=() => ({});',
    'src/bootstrap/createApplication.ts':"import { createLibrary } from '../features/library/module'; createLibrary();" });
  const result=spawnSync(process.execPath,[script,'--root',root],{ encoding:'utf8' });
  expect(result.status).toBe(1); expect(result.stderr).toContain('test/Fake'); expect(result.stderr).not.toContain('composition-only');
});
test('rejects application telemetry and bootstrap lookups in Domain',() => {
  const root=fixture({ 'src/core/contracts/telemetry.ts':'export interface Telemetry {}',
    'src/bootstrap/bindings.ts':'export const graph={};',
    'src/features/library/domain/rule.ts':"import type { Telemetry } from '../../../core/contracts/telemetry'; import '../../../bootstrap/bindings'; export type Input=Telemetry;" });
  const result=spawnSync(process.execPath,[script,'--root',root],{ encoding:'utf8' });
  expect(result.status).toBe(1); expect(result.stderr).toContain('application telemetry'); expect(result.stderr).toContain('bootstrap lookup');
});
test('native UI can import an existing static asset while Domain cannot',() => {
  const root=fixture({ 'assets/icon.svg':'<svg/>','src/shared/ui/icon.ts':"import icon from '../../../assets/icon.svg'; export { icon };",'src/features/library/domain/rule.ts':"import '../../../../assets/icon.svg';" });
  const result=spawnSync(process.execPath,[script,'--root',root],{ encoding:'utf8' });
  expect(result.status).toBe(1); expect(result.stderr).toContain('platform assets'); expect(result.stderr).not.toContain('Unresolved local');
});
