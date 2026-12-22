import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkProduction } from './check-production.mjs';

const require = createRequire(import.meta.url);
export const mobileRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packageId = 'com.smartstudyscanner.mobile.test';
const name = 'Smart Study Scanner (Verification)';
const sourceDirectories = ['src', 'app', 'test-support', 'assets', 'modules', 'plugins'];

function replaceOwnedDirectory(workspace, item, source) {
  const target = path.resolve(workspace, item);
  const relative = path.relative(fs.realpathSync(workspace), target);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative) || relative !== item) throw new Error('Unsafe verification copy target.');
  if (fs.existsSync(target)) {
    if (fs.lstatSync(target).isSymbolicLink()) {
      if (fs.realpathSync(target) !== fs.realpathSync(source)) throw new Error('Unexpected verification source link.');
      fs.unlinkSync(target); // Remove only the owned link; never recursively traverse its source.
    } else {
      const realRelative = path.relative(fs.realpathSync(workspace), fs.realpathSync(target));
      if (realRelative.startsWith('..') || path.isAbsolute(realRelative)) throw new Error('Copy target escapes owned workspace.');
      fs.rmSync(target, { recursive: true, force: true });
    }
  }
  fs.cpSync(source, target, { recursive: true, dereference: true, filter: (file) => {
    const normalized = file.replaceAll('\\', '/');
    return !/(^|\/)\.env[^/]*$|\/(\.cxx|\.gradle)(\/|$)|\/android\/build(\/|$)/.test(normalized);
  } });
}

export function nativeSource(directory) {
  if (!fs.existsSync(directory)) return '';
  return fs.readdirSync(directory, { withFileTypes: true })
    .filter((entry) => !['node_modules', 'build', '.cxx', '.gradle', '.git'].includes(entry.name))
    .sort((a, b) => a.name.localeCompare(b.name)).map((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? nativeSource(file) : entry.name + createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  }).join('\n');
}

export function prepareVerification(workspace = path.join(mobileRoot, '.verification', 'app'), includeDependencies = false) {
  const errors = checkProduction(mobileRoot);
  if (errors.length) throw new Error(errors.join('\n'));
  const target = path.resolve(workspace);
  const relative = path.relative(path.join(mobileRoot, '.verification'), target);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Verification workspace must be a child of .verification.');
  const markerFile = path.join(target, 'verification-owner.json');
  let previous = {};
  if (fs.existsSync(target)) {
    if (!fs.existsSync(markerFile)) throw new Error('Refusing to overwrite an unowned verification directory.');
    previous = JSON.parse(fs.readFileSync(markerFile, 'utf8'));
    if (previous.sourceRoot !== mobileRoot || previous.version !== 1) throw new Error('Verification ownership mismatch.');
  }
  fs.mkdirSync(target, { recursive: true });
  const source = JSON.parse(fs.readFileSync(path.join(mobileRoot, 'package.json'), 'utf8'));
  const fingerprint = createHash('sha256').update(JSON.stringify(source.dependencies))
    .update('debug-v7-early-short-staging-locked-native-fonts')
    .update(fs.readFileSync(path.join(mobileRoot, 'package-lock.json')))
    .update(fs.readFileSync(path.join(mobileRoot, 'app.config.js')))
    .update(nativeSource(path.join(mobileRoot, 'modules')))
    .update(nativeSource(path.join(mobileRoot, 'assets', 'fonts')))
    .update(nativeSource(path.join(mobileRoot, 'assets', 'brand')))
    .update(nativeSource(path.join(mobileRoot, 'plugins'))).digest('hex');
  fs.writeFileSync(markerFile, JSON.stringify({ ...previous, version: 1, sourceRoot: mobileRoot, nativeFingerprint: fingerprint }, null, 2));
  for (const item of sourceDirectories) {
    const from = path.join(mobileRoot, item);
    if (fs.existsSync(from)) replaceOwnedDirectory(target, item, from);
  }
  const lockHash = createHash('sha256').update(fs.readFileSync(path.join(mobileRoot, 'package-lock.json'))).digest('hex');
  if (includeDependencies && (previous.copiedLockHash !== lockHash || !fs.existsSync(path.join(target, 'node_modules')) || fs.lstatSync(path.join(target, 'node_modules')).isSymbolicLink())) {
    console.log('Copying the installed locked dependency snapshot into the owned verification workspace.');
    replaceOwnedDirectory(target, 'node_modules', path.join(mobileRoot, 'node_modules'));
    previous.copiedLockHash = lockHash;
  }
  fs.writeFileSync(markerFile, JSON.stringify({ ...previous, version: 1, sourceRoot: mobileRoot, nativeFingerprint: fingerprint }, null, 2));
  fs.writeFileSync(path.join(target, 'package.json'), JSON.stringify({
    name: 'smart-study-scanner-verification', version: source.version, private: true,
    main: 'test-support/native/entry.tsx',
    // No telemetry SDK in the test host's native dependency graph either.
    dependencies: Object.fromEntries(Object.entries(source.dependencies).filter(([dependency]) => dependency !== '@sentry/react-native')),
    devDependencies: source.devDependencies, engines: source.engines,
  }, null, 2) + '\n');
  fs.writeFileSync(path.join(target, 'app.config.js'), `const base = require(${JSON.stringify(path.join(mobileRoot, 'app.config.js'))});
module.exports = { ...base, name: ${JSON.stringify(name)}, slug: 'smart-study-scanner-verification', scheme: 'smart-study-scanner-verification',
  android: { ...base.android, package: ${JSON.stringify(packageId)} },
  plugins: (base.plugins || []).filter((entry) => (Array.isArray(entry) ? entry[0] : entry) !== '@sentry/react-native/expo'),
  extra: { verificationMode: 'debug-only' } };
`);
  fs.writeFileSync(path.join(target, 'metro.config.js'), `const { getDefaultConfig } = require('expo/metro-config');
module.exports = getDefaultConfig(__dirname);
`);
  return { workspace: target, fingerprint, builtFingerprint: previous.builtFingerprint };
}

function execute(command, args, cwd, env) {
  const result = spawnSync(command, args, { cwd, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Verification command failed with exit ${result.status ?? 'signal'}.`);
}

export function configureWindowsObjectPaths(android, stagingBase = process.env.SCANNER_NATIVE_BUILD_ROOT || path.resolve(android, '..', '..', 'cxx')) {
  // Leave room for CMake's hashed name and Ninja's dependency-file suffix.
  if (!path.isAbsolute(stagingBase)) throw new Error('Native staging root must be absolute.');
  const objectPathMax = 254;
  const file = path.join(android, 'app', 'build.gradle');
  const marker = '// verification: bounded Windows CMake object paths';
  const projectFile = path.join(android, 'build.gradle');
  function setObjectBudget(gradleFile, recipe) {
    const source = fs.readFileSync(gradleFile, 'utf8');
    const updated = source.includes(marker)
      ? source.replace(/-DCMAKE_OBJECT_PATH_MAX=\d+/, `-DCMAKE_OBJECT_PATH_MAX=${objectPathMax}`)
      : `${source}\n${marker}\n${recipe}\n`;
    if (updated !== source) fs.writeFileSync(gradleFile, updated);
  }
  setObjectBudget(file, `android.defaultConfig.externalNativeBuild.cmake.arguments.add("-DCMAKE_OBJECT_PATH_MAX=${objectPathMax}")`);
  setObjectBudget(projectFile, `subprojects { child ->
  child.plugins.withId("com.android.library") {
    child.android.defaultConfig.externalNativeBuild.cmake.arguments.add("-DCMAKE_OBJECT_PATH_MAX=${objectPathMax}")
  }
}`);
  const directory = path.resolve(stagingBase);
  fs.mkdirSync(directory, { recursive: true });
  const literal = "'" + directory.replaceAll('\\', '/').replaceAll("'", "\\'") + "'";
  const shortMarker = '// verification: short isolated CMake staging';
  let project = fs.readFileSync(projectFile, 'utf8');
  const previous = project.indexOf(shortMarker);
  if (previous >= 0) {
    const end = project.indexOf('\n}\n', previous);
    if (end < 0 || !project.slice(previous, end).includes('buildStagingDirectory = new File')) throw new Error('Unexpected staging marker.');
    let tail = end + 3;
    if (project[tail] === '\n') tail++;
    project = project.slice(0, previous) + project.slice(tail);
  }
  const rootPlugin = 'apply plugin: "expo-root-project"';
  if (!project.includes(rootPlugin)) throw new Error('Unsupported generated Expo root build file.');
  const staging = `${shortMarker}\nsubprojects { child ->
  ["com.android.application", "com.android.library"].each { pluginId ->
    child.plugins.withId(pluginId) {
      def seed = rootProject.projectDir.canonicalPath + ":" + child.path
      def key = java.security.MessageDigest.getInstance("SHA-256").digest(seed.getBytes("UTF-8")).encodeHex().toString().substring(0, 10)
      child.android.externalNativeBuild.cmake.buildStagingDirectory = new File(${literal}, key)
    }
  }
}\n`;
  // Register before Expo's root plugin configures the Android subprojects.
  fs.writeFileSync(projectFile, project.replace(rootPlugin, staging + '\n' + rootPlugin));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    let action, workspace;
    for (let i = 2; i < process.argv.length; i += 1) {
      const arg = process.argv[i];
      if (arg === '--workspace') workspace = process.argv[++i];
      else if (['--prepare-only', '--build', '--start'].includes(arg) && !action) action = arg;
      else throw new Error('Only one debug verification action is supported; release/unknown flags are forbidden.');
    }
    if (!action) throw new Error('Choose --prepare-only, --build or --start.');
    const prepared = prepareVerification(workspace, action !== '--prepare-only');
    console.log(`Verification target: ${packageId}; native fingerprint ${prepared.fingerprint}`);
    const env = { ...process.env, CI: '1', EXPO_NO_TELEMETRY: '1', EXPO_NO_DOTENV: '1', EXPO_PUBLIC_SENTRY_DSN: '',
      SENTRY_DSN: '', SENTRY_AUTH_TOKEN: '', SENTRY_DISABLE_AUTO_UPLOAD: 'true' };
    const expoCli = path.join(path.dirname(require.resolve('expo/package.json')), 'bin', 'cli');
    if (action === '--build') {
      execute(process.execPath, [expoCli, 'prebuild', '--platform', 'android', '--no-install'], prepared.workspace, env);
      const android = path.join(prepared.workspace, 'android');
      if (process.platform === 'win32') configureWindowsObjectPaths(android);
      const args = [':app:assembleDebug', '--no-daemon', '--max-workers', '2', '-PreactNativeArchitectures=x86_64', '--console=plain'];
      if (process.platform === 'win32') execute(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'gradlew.bat', ...args], android, env);
      else execute('./gradlew', args, android, env);
      const markerFile = path.join(prepared.workspace, 'verification-owner.json');
      const marker = JSON.parse(fs.readFileSync(markerFile, 'utf8'));
      fs.writeFileSync(markerFile, JSON.stringify({ ...marker, builtFingerprint: prepared.fingerprint }, null, 2));
      console.log('Debug verification APK built. Install android/app/build/outputs/apk/debug/app-debug.apk from the isolated workspace.');
    } else if (action === '--start') {
      if (prepared.builtFingerprint !== prepared.fingerprint) throw new Error('Native fingerprint changed or verification APK not built; run --build first.');
      // CI mode disables Metro watches and can silently serve an older JS probe.
      // Keep telemetry/upload exclusions while enabling local incremental verification.
      execute(process.execPath, [expoCli, 'start', '--localhost', '--port', '8081', '--max-workers', '2'], prepared.workspace, { ...env, CI: '' });
    } else console.log(`Prepared isolated debug entry at ${prepared.workspace}; production manifest unchanged.`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Verification preparation failed.');
    process.exitCode = 1;
  }
}
