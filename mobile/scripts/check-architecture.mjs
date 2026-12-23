import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const slash = (value) => value.replaceAll('\\', '/');
const isTest = (name) => /(^|\/)(__tests__|test-support)(\/|$)|\.(test|spec)\.[cm]?[jt]sx?$/.test(name);

function sourceFiles(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const name = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      return ['node_modules', 'android', 'ios', '.expo', 'dist', 'tmp', '__tests__'].includes(entry.name)
        ? [] : sourceFiles(name);
    }
    return /\.[cm]?[jt]sx?$/.test(name) && !name.endsWith('.d.ts') && !isTest(slash(name)) ? [name] : [];
  });
}

function importsOf(source) {
  const imports = [];
  function visit(node) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) {
      imports.push({ specifier: node.moduleSpecifier, node });
    } else if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) {
      imports.push({ specifier: node.moduleReference.expression, node });
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      imports.push({ specifier: node.argument.literal, node });
    } else if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) {
      imports.push({ specifier: node.arguments[0], node });
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return imports;
}

/** Check real resolved imports, including aliases, re-exports and literal dynamic imports. */
export function checkArchitecture(rootDirectory) {
  const root = path.resolve(rootDirectory);
  const relative = (name) => slash(path.relative(root, name));
  const configPath = ts.findConfigFile(root, ts.sys.fileExists, 'tsconfig.json');
  let options = { moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext, allowJs: true };
  if (configPath && path.resolve(path.dirname(configPath)) === root) {
    const config = ts.readConfigFile(configPath, ts.sys.readFile);
    options = { ...options, ...ts.parseJsonConfigFileContent(config.config, ts.sys, root).options };
  }
  const files = [
    ...sourceFiles(path.join(root, 'src')),
    ...sourceFiles(path.join(root, 'app')),
    ...['index.ts', 'index.tsx', 'App.tsx', 'App.ts'].map((name) => path.join(root, name)).filter(fs.existsSync),
  ];
  const graph = new Map();
  const errors = [];
  for (const file of files) {
    const from = relative(file);
    const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    const feature = /^src\/features\/([^/]+)\//.exec(from)?.[1];
    const domain = /^src\/features\/[^/]+\/domain\//.test(from);
    const presentation = /^src\/features\/[^/]+\/presentation\//.test(from);
    const data = /^src\/features\/[^/]+\/data\//.test(from);
    const composition = /^src\/app\/(bootstrap\/|composition(?:\.|\/))/.test(from) || /^src\/bootstrap\//.test(from) || from === 'App.tsx' ||
      /^src\/features\/[^/]+\/module\.ts$/.test(from);
    const edges = [];
    function fail(node, message) {
      const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      errors.push(`${from}:${line}: ${message}`);
    }
    for (const { specifier, node } of importsOf(source)) {
      if (!specifier || !ts.isStringLiteralLike(specifier)) {
        fail(node, 'Nonliteral module loading cannot be checked; use an explicit import.');
        continue;
      }
      const name = specifier.text;
      const asset = name.startsWith('.') && /\.(png|jpe?g|svg|ttf|otf)$/.test(name) ? path.resolve(path.dirname(file), name) : undefined;
      const resolvedName = ts.resolveModuleName(name, file, options, ts.sys).resolvedModule?.resolvedFileName || (asset && fs.existsSync(asset) ? asset : undefined);
      const resolved = resolvedName && path.resolve(resolvedName);
      const target = resolved && relative(resolved);
      const local = target && !target.startsWith('../') && !target.includes('/node_modules/') && !target.startsWith('node_modules/');
      if (domain && !local) fail(node, `Domain cannot depend on external/platform package "${name}".`);
      if (domain && asset) fail(node, 'Domain cannot import platform assets.');
      if (!local) {
        if (name.startsWith('.') && !resolved) fail(node, `Unresolved local import "${name}".`);
        continue;
      }
      if (isTest(target)) fail(node, `Production cannot import test/Fake code (${target}).`);
      if (domain && /\/(data|presentation|application)\/|^src\/(app|bootstrap|shared\/ui|core\/infrastructure)\//.test(target)) {
        fail(node, `Domain must remain independent of application/platform implementations (${target}).`);
      }
      if (domain && target === 'src/core/contracts/telemetry.ts') fail(node, 'Domain cannot import application telemetry.');
      if (feature && target.startsWith('src/bootstrap/')) fail(node, 'Features receive explicit dependencies; bootstrap lookup is forbidden.');
      if (presentation && /\/data\//.test(target)) fail(node, `Presentation cannot import a Data implementation (${target}).`);
      if (data && /\/presentation\//.test(target)) fail(node, `Data cannot import Presentation (${target}).`);
      if (from.startsWith('src/core/') && target.startsWith('src/features/')) {
        fail(node, `Core cannot import a feature (${target}).`);
      }
      if (/^src\/features\/[^/]+\/module\.ts$/.test(target) && !composition) {
        fail(node, `module.ts is composition-only (${target}).`);
      }
      // UI composition adapters live outside src/app: Expo treats that folder as
      // a Router root and would hide this project's existing app/ route tree.
      const uiComposition=/^src\/bootstrap\/presentation\/[^/]+\.tsx$/.test(from);
      if (/^src\/features\/[^/]+\/ui\.ts$/.test(target) && !presentation && !uiComposition && !from.startsWith('src/app/') && !from.startsWith('app/') && from !== 'App.tsx') {
        fail(node, `ui.ts is UI-only (${target}).`);
      }
      const otherFeature = /^src\/features\/([^/]+)\/(.+)$/.exec(target);
      if (otherFeature && otherFeature[1] !== feature) {
        const entry = otherFeature[2];
        if (!['index.ts', 'ui.ts', 'module.ts'].includes(entry)) {
          fail(node, `Cross-feature access must use a public entry (${target}).`);
        }
      }
      if (/^src\/features\/[^/]+\/index\.ts$/.test(from) && /\/(data|presentation)\//.test(target)) {
        fail(node, `Public index.ts cannot expose private Data/Presentation implementations (${target}).`);
      }
      if (files.includes(resolved)) edges.push(resolved);
    }
    graph.set(file, edges);
  }
  const visiting = new Set();
  const visited = new Set();
  function visit(file, trail) {
    if (visiting.has(file)) {
      errors.push(`Import cycle: ${[...trail.slice(trail.indexOf(file)), file].map(relative).join(' -> ')}`);
      return;
    }
    if (visited.has(file)) return;
    visiting.add(file);
    for (const next of graph.get(file) ?? []) visit(next, [...trail, file]);
    visiting.delete(file);
    visited.add(file);
  }
  for (const file of files) visit(file, []);
  return { files: files.length, errors: [...new Set(errors)] };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootIndex = process.argv.indexOf('--root');
  const result = checkArchitecture(rootIndex >= 0 ? process.argv[rootIndex + 1] : process.cwd());
  if (result.errors.length) {
    console.error(result.errors.join('\n'));
    process.exitCode = 1;
  } else console.log(`Architecture passed: ${result.files} production source files, no forbidden imports or cycles.`);
}
