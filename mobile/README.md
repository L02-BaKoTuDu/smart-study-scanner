# Smart Study Scanner — mobile

## Agent Development

Start with [AGENTS.md](AGENTS.md) for project context, feature-based
Presentation/Domain/Data boundaries, task-to-skill routing, development workflows,
testing, security and Assignment 3 AI disclosure rules. Project skills are normal
Git-tracked files in [`.agents/skills/`](.agents/skills/): six project-specific
skills and nine reviewed official Expo/Callstack skills, with supporting resources.

Open `mobile/` in a supporting agent or explicitly ask it to read AGENTS.md and
the relevant local SKILL.md. A new turn/session may be needed for automatic catalog
discovery; universal client compatibility is not assumed. Load only relevant skills.

For installation/update commands, exact upstream revisions, licenses, local-copy
verification and separate Figma MCP setup, see [`.agents/README.md`](.agents/README.md).
Update external skills through a reviewed, pinned, project-scoped CLI copy, not
a global or blind update. Skills provide guidance; they do not install application
libraries, configure a test stack, prove runtime behavior, or replace student review.

Minimal Expo React Native TypeScript application for Assignment 3. This change provides project initialization, standalone Android APK configuration, and Sentry error-reporting infrastructure. Capture, OCR, search, authentication, storage, and other MVP features are not implemented.

This is `mobile/` inside [L02-BaKoTuDu/smart-study-scanner](https://github.com/L02-BaKoTuDu/smart-study-scanner), not a separate Git repository. Run commands below from this directory.

## Stack and Android compatibility

| Item | Selected configuration |
| --- | --- |
| Expo | SDK 58, `~58.1.3`; lockfile resolves `58.1.3` |
| React Native / React | `0.88.2` / `19.3.0`, verified by Expo's online compatibility check |
| TypeScript | `~6.0.3`, strict mode, Expo base config |
| Linting | ESLint flat config, recommended JavaScript/TypeScript rules |
| Sentry | Official `@sentry/react-native ~8.28.0`; lockfile resolves `8.28.1`, JS core `10.75.2` |
| Package manager | npm; committed npm-generated lockfile, version 3 |
| Android application ID | `com.smartstudyscanner.mobile` |
| Initial version / Android version code | `1.0.0` / `1` |

Expo SDK 58 defaults to **minSdkVersion 24**, **targetSdkVersion 36**, and **compileSdkVersion 37**. The minimum controls which devices can install the application; the target selects Android behavior rules; the compile level selects build-time APIs. Android 13 is API 33, above the minimum. A newer target/compile level does not require raising the minimum to that level.

Keep Expo's supported defaults. No `expo-build-properties` override or checked-in native project is needed. Actual installation/execution on Android 13 still requires a device test; this configuration is not evidence that such a test passed.

Installation and diagnostic results are recorded in [PR-01 evidence](docs/baseline-verification.md). APK metadata and runtime verification are separate gates.

## Prerequisites

- Node.js 22.13+ on the 22.x line, or another version accepted by `package.json`; Node 22 LTS is recommended for consistency with the backend.
- npm. The implementation environment has Node 22.17.1 and npm 10.9.2.
- Cloud APK builds: Expo account, access to an EAS project, and network access to npm/Expo/EAS and required build services.
- Local native builds: Android SDK platform 37, Build Tools 37.0.0, NDK 27.1.12297006, CMake 3.22.1 and JDK 17. The generated wrapper is Gradle 9.4.1. React Native's Gradle plugin requires a Java 17 compiler toolchain even when Gradle itself runs on newer Java; CI also selects Java 17. Windows supports the local Gradle build below.
- Sentry verification: an active React Native project DSN and network access from the device to the ingest host.

## Dependency installation

From `mobile/`, install exactly the resolved dependency tree:

```sh
npm ci --include=dev
npx expo install --check
npx --yes expo-doctor@1.21.9
```

Use Expo CLI for intentional dependency changes, review the manifest/lockfile diff, and rerun compatibility checks. PR-01 corrected two actual online diagnostic failures within SDK 58: Expo `58.0.26` to `58.1.3` and RN `0.88.1` to `0.88.2`. No validation exclusions are configured. Sentry is already installed; do not install a second SDK.

Dependencies intentionally exclude navigation, database, camera/OCR, state-management, and other future feature libraries.

## Local development

```sh
# macOS/Linux
cp .env.example .env.local
# PowerShell equivalent:
# Copy-Item .env.example .env.local
npm start
```

For a local native debug build, start an existing emulator or connect a device and run `npm run android`. Expo generates the ignored `android/` directory from the app config and plugins. Debug development uses Metro. Expo Go can preview compatible JS; it cannot verify native crash reporting or standalone APK behavior.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_SENTRY_DSN` | Public runtime DSN. Empty means no Sentry initialization/root instrumentation. |
| `EXPO_PUBLIC_APP_ENV` | Optional label. Empty selects `development` in debug and `production` in release. EAS profiles explicitly choose `preview` or `production`. |
| `SENTRY_ORG` | Organization slug for build-time uploads. |
| `SENTRY_PROJECT` | React Native project slug for build-time uploads. |
| `EAS_PROJECT_ID` | Actual EAS project UUID; mapped to `extra.eas.projectId`. |
| `SENTRY_AUTH_TOKEN` | Private build-only source-map upload credential, supplied securely in EAS/CI. Runtime errors do not require this token. |

Expo statically inlines direct `process.env.EXPO_PUBLIC_*` references into the JS bundle. These values are public in the installed application. Never use this prefix for secrets. Change values before bundling and rebuild to change an installed release's configuration.

Only placeholder values are in `.env.example`. `.env*`, generated native output, signing credentials, tokens, and binary artifacts are ignored.

## Standalone Android APK builds

### Local baseline verification (no EAS account required)

From `mobile/` in PowerShell, with the SDK/JDK already installed:

```powershell
# Set this to your existing JDK 17 directory, not a JRE.
$env:JAVA_HOME = 'C:\path\to\jdk-17'
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:CI = '1'
$env:EXPO_NO_TELEMETRY = '1'
$env:EXPO_NO_DOTENV = '1'
$env:EXPO_PUBLIC_SENTRY_DSN = ''
$env:SENTRY_DSN = ''
$env:SENTRY_AUTH_TOKEN = ''
$env:SENTRY_DISABLE_AUTO_UPLOAD = 'true'
npx --no-install expo prebuild --platform android --no-install
if ($LASTEXITCODE -ne 0) { throw 'Prebuild failed' }
.\android\gradlew.bat -p android assembleRelease --no-daemon --max-workers 2 -PreactNativeArchitectures=x86_64
```

The APK is generated at `android/app/build/outputs/apk/release/app-release.apk`.
PR-01 built it successfully, inspected its signature/metadata/embedded bundle,
and verified empty-DSN launch plus force-stop/relaunch on the existing API34
emulator. See the exact SHA, screenshot and limits in the evidence record.

The x86_64 build scopes the existing emulator baseline. Omit that architecture override for the broader default ABI build used by CI. Neither proves physical-device or API33 runtime behavior. Keep Expo's generated wrapper and supported SDK defaults; do not use a different cached Gradle version to avoid a download.

The generated release variant uses its debug signing configuration for QA. It embeds JS/assets and does not require Metro or Expo Go. This is not the final production signing identity. Native output and APKs remain ignored; do not commit keys or binaries. This command suppresses dotenv loading and Sentry uploads without replacing the user's `.env`.

### Optional EAS Cloud Build

EAS account/project linkage is required only for this optional path, not for local Gradle or Android CI.

1. Install dependencies and generate/commit the lockfile.
2. Run `npx eas-cli@latest login` and select the correct Expo account.
3. Link an existing EAS project or create one with `npx eas-cli@latest init`. This is a dynamic Expo config: if EAS asks to add `extra.eas.projectId`, put the actual UUID in `EAS_PROJECT_ID` in your ignored `.env.local`. Set the same non-secret value in the EAS build environment.
4. Configure variables in the EAS dashboard. Profile `apk` uses environment `preview`; `production` uses `production`. The DSN can remain empty for a build without monitoring. See source-map credentials below.
5. Build:

```sh
npx eas-cli@latest build --platform android --profile apk
# Equivalent npm script:
npm run build:apk
# APK labeled production:
npx eas-cli@latest build --platform android --profile production
```

Both profiles explicitly set `android.buildType: apk`, internal distribution, and `developmentClient: false`. They embed the JS bundle in an installable release APK and require neither Metro nor Expo Go when installed. This is not the default AAB store output. Download the APK from the EAS build result.

Use EAS credential management for signing. Never commit keystores, signing passwords, `credentials.json`, Expo credentials, or Sentry auth tokens. No EAS account/project/signing state has been created by this change.

`cli.appVersionSource` is `local`. For subsequent releases, update `version` and `android.versionCode` in `app.config.js` (and the package version when appropriate). Sentry uses the installed native package/version/build number for release and distribution identification, keeping it aligned with native source-map tooling. Do not override it with a JS-only identifier that differs from the native build.

### Verify Android 13

Use an existing Android 13 / API 33 emulator or device:

```sh
adb devices
adb -s DEVICE_SERIAL shell getprop ro.build.version.sdk
adb -s DEVICE_SERIAL install -r path/to/application.apk
adb -s DEVICE_SERIAL shell monkey -p com.smartstudyscanner.mobile -c android.intent.category.LAUNCHER 1
```

Confirm that the device reports `33`. Force-stop/relaunch the standalone app and confirm it opens without Metro. Keep the build ID, app version, device/API information, and screenshots as evidence. PR-01 targets API34 only; API33 acceptance belongs to PR-20 and actual Sentry delivery/privacy verification to PR-18.

## Sentry infrastructure

`index.ts` initializes the SDK only when `EXPO_PUBLIC_SENTRY_DSN` is non-empty, then registers the root with Expo. `Sentry.wrap` supplies the official root integration with touch-tree collection, text extraction, and rage-tap detection disabled. `metro.config.js` uses `getSentryExpoConfig` for Sentry-compatible bundles/Debug IDs. `app.config.js` installs the official Expo plugin for native builds.

Only standard error/crash reporting is configured. Tracing, logs, profiling, Replay, automatic session tracking, failed-request capture, and user interaction tracing are not enabled. No business events or feature instrumentation are present. PII collection and breadcrumbs are disabled. The JS `beforeSend` hook removes user, request, extra, and breadcrumb payloads; the default HTTP-context integration is excluded.

Future developers must not put credentials, request bodies, OCR text, personal data, or sensitive values into exception messages, tags, contexts, or native attachments. The JS hook does not replace native SDK/server-side scrubbing or a privacy review when adding features. Inspect actual event payloads before distributing a monitored build to users.

### Secure source-map uploads

Without `SENTRY_AUTH_TOKEN`, the Expo plugin uses `disableAutoUpload: true`, so missing upload credentials do not prevent an otherwise configured APK from building. A public DSN is sufficient for runtime errors; release JS frames may remain unreadable until matching source maps are uploaded.

To enable uploads:

1. Set `SENTRY_ORG` and `SENTRY_PROJECT` to the correct React Native project in the matching EAS build environment.
2. Store an appropriately scoped `SENTRY_AUTH_TOKEN` as a **secret** EAS environment variable (or masked CI secret). Use the EAS dashboard so the value does not enter shell history. Never put it in Expo `extra`, public variables, configuration files, or Git.
3. Rebuild the APK and verify upload success. Auto-upload is enabled only when the build environment supplies this token.
4. Trigger a fresh test error from that build and inspect readable source frames.

Do not add extra native-symbol/Gradle tooling without an actual need. Revisit native symbols/ProGuard mappings if future builds enable minification or require further native crash symbolication.

### Verify a real Sentry event

First confirm normal startup with an empty DSN. Set the real DSN before bundling, rebuild/relaunch, and temporarily import `@sentry/react-native` in `App.tsx`. Add a temporary button calling:

```ts
Sentry.captureException(new Error('Smart Study Scanner Sentry setup test'));
```

Trigger it from the running application, not a standalone Node script. Check the matching project's Issues page, or use the authenticated management CLI:

```sh
sentry issue list ORG/PROJECT --query "Smart Study Scanner Sentry setup test" --period 1h
sentry issue view ISSUE_SHORT_ID --json --fields shortId,title,permalink
```

Record the issue URL, release, environment, stack readability, device, and privacy review. Remove the temporary import/button/exception before committing; do not ship a debugging interface. SDK installation or a valid DSN alone does not prove delivery. Verify the standalone APK as well as debug behavior.

## Validation commands

```sh
npm run typecheck
npm run lint
npm run doctor
npx expo install --check
npm run config
npx expo prebuild --platform android --no-install
```

`android/` is generated and ignored. Inspect the generated build configuration for resolved SDK levels before building. Native prebuild does not prove that Gradle compilation, signing, installation, or Sentry transport succeeds.

## Validation and outstanding work

Current PR-01 commands, resolved versions, source/lock hashes, native build and
device results are in [baseline verification](docs/baseline-verification.md).
That record supersedes the initial setup session's registry/credential/tool
blockers. Sandbox failures were retried through approved execution; no global
permission changes, tool reinstallations or credential rewrites were needed.

PR-02 configures substantive Jest30/Expo/RNTL14 tests and an import-graph checker:

```sh
npm run test:ci
npm run test:unit
npm run test:components
npm run check:architecture
```

See [test foundation evidence](docs/test-foundation.md) for actual scenarios,
commands and real/mocked boundaries. Empty test selections fail. Repository
integration suites are added with their owning implementation PRs.

PR-03 adds pure OCR contracts, deterministic test fixtures and an isolated debug
verification app. See [OCR contract evidence](docs/ocr-contract-verification.md)
for commands, production exclusion guards and actual native verification status.
It does not activate production OCR or implement Library persistence.

PR-05 adds the SQLite/FTS and app-private image foundation; see
[storage verification](docs/storage-foundation-verification.md) for host/native
checks and restart evidence. Host SQL backup tests require Node22.16+ (or the
declared compatible24/26 ranges); this session used the existing Node22.17.1.

The application remains a scaffold. API33 runtime, actual Sentry
delivery/monitoring privacy, OCR/features and final production signing remain
separate later gates. EAS setup is optional for PR-01. Human review and matching
CI must be recorded before merge.

PR-04 adds an explicitly invoked bundled native OCR capability in the isolated
verification app. Production activation remains PR-16. See
[native OCR evidence](docs/native-ocr-verification.md) for the dependency decision,
safe URI/cancellation contract, actual checks and pending verification.

PR-06 adds the common durable Save/receipt operation and bounded Library read/count
contracts. Its real/mocked fault scenarios and public native probe evidence are
in [Library Save verification](docs/library-save-verification.md). Product acquisition
screens and OCR processing arrive in their owning later PRs.

PR-08 adds persistent local subject create/rename/delete, Unicode name validation,
Name/Created sorting, derived counts and subject/Uncategorized browsing. Deleting
a subject keeps its documents, images and OCR. See
[subject management evidence](docs/subject-management-verification.md).

## Mobile Developer responsibilities

PR-07 adds the application shell with Library/Subjects/Search tabs, real local
read states and a typed, fail-closed monitoring foundation. See
[shell verification](docs/shell-verification.md) for host/native evidence and
remaining gates. Subject mutations and acquisition belong to later slices.

Mobile Developers own MVP implementation and decisions about what to monitor: feature error handling, interaction tracking, business analytics/events, privacy policy, and any future optional Sentry products. They also own dependency updates, release version increments, device tests, credential maintenance, and release evidence. This change adds no backend monitoring, dashboards, business metrics, or application-specific events.

## References

- [Expo SDK 58 requirements](https://docs.expo.dev/versions/v58.0.0/)
- [Expo APK builds](https://docs.expo.dev/build-reference/apk/)
- [EAS environment variables](https://docs.expo.dev/eas/environment-variables/)
- [Sentry for Expo](https://docs.sentry.io/platforms/react-native/guides/expo/)
- [Sentry source maps and upload configuration](https://docs.sentry.io/platforms/react-native/guides/expo/sourcemaps/)
- [React Native SDK data collection](https://docs.sentry.io/platforms/react-native/data-management/data-collected/)
