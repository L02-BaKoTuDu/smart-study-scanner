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
| Expo | Stable SDK 58, `~58.0.26` |
| React Native / React | `0.88.1` / `19.3.0`, matching this Expo release |
| TypeScript | `~6.0.3`, strict mode, Expo base config |
| Linting | ESLint flat config, recommended JavaScript/TypeScript rules |
| Sentry | Official `@sentry/react-native`, `~8.28.0`, matching Expo's compatibility recommendation |
| Package manager | npm |
| Android application ID | `com.smartstudyscanner.mobile` |
| Initial version / Android version code | `1.0.0` / `1` |

Expo SDK 58 defaults to **minSdkVersion 24**, **targetSdkVersion 36**, and **compileSdkVersion 37**. The minimum controls which devices can install the application; the target selects Android behavior rules; the compile level selects build-time APIs. Android 13 is API 33, above the minimum. A newer target/compile level does not require raising the minimum to that level.

Keep Expo's supported defaults. No `expo-build-properties` override or checked-in native project is needed. Actual installation/execution on Android 13 still requires a device test; this configuration is not evidence that such a test passed.

These are selected dependency ranges, not a claim of successful installation. See the validation section.

## Prerequisites

- Node.js 22.13+ on the 22.x line, or another version accepted by `package.json`; Node 22 LTS is recommended for consistency with the backend.
- npm. The implementation environment has Node 22.17.1 and npm 10.9.2.
- Cloud APK builds: Expo account, access to an EAS project, and network access to npm/Expo/EAS and required build services.
- Local native development: Android Studio, SDK/build tools required by Expo SDK 58, an appropriate JDK, and an Android device/emulator. Windows supports `expo run:android`; EAS local builds require a supported macOS/Linux environment.
- Sentry verification: an active React Native project DSN and network access from the device to the ingest host.

## Dependency installation

The initial dependency resolution is blocked in the implementation sandbox. On a machine with registry access:

```sh
npm install
npx expo install @sentry/react-native
npx expo install --check
```

The Expo installer selects the SDK-compatible Sentry version. Review its changes and **commit the npm-generated `package-lock.json` before merging**. Do not hand-write a lockfile or reuse an incomplete lockfile from another app. After the lockfile is committed, fresh checkouts should use `npm ci`.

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

Confirm that the device reports `33`. Stop Metro, force-stop/relaunch the installed app, and confirm it still opens. Test one APK with an empty DSN and another with a real DSN. Keep the build ID, app version, device/API information, and screenshots as evidence. No APK or device execution result is claimed yet.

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

Implementation environment results (2026-12-12):

- Existing mobile directory had only its planned README; no Expo application, configured package manager, contribution guide, or `AGENTS.md` was found. Backend is outside this change.
- Branch `mobile/integrate-sentry-sdk` was created from cached `origin/main` at `714f3385cbd50303ff1d7e0430a8a0bab66e5c51`. Terminal fetch/remote HEAD lookup failed, but the public GitHub API independently confirmed default branch `main` and the same current commit during this task. No changes were made on `main`.
- npm registry request failed with `EACCES`. Offline install and lockfile-only resolution failed with `ENOTCACHED` for required metadata. Successful dependency installation and a dependency lockfile are not claimed.
- Sentry CLI is installed but cannot access its credential database (`EPERM`) from this sandbox. No authenticated project lookup, DSN, or received test event has been verified.
- Android SDK exists with platform `android-37.0`. `adb devices` reported no connected devices. Android CLI failed to access its cache lock. No API 33 execution or standalone build is verified.
- EAS account access, project linkage, and signing credentials are unavailable/unverified. See the final task report for commit, push, and PR status.

| Check actually attempted | Result |
| --- | --- |
| `node --check` on app, Metro, and ESLint configuration | Passed JavaScript syntax parsing. |
| TypeScript 6.0.3 `transpileModule` on `App.tsx` and `index.ts` | Passed syntax/transpilation using the locally cached compiler; **not** dependency-aware type checking. |
| Parse package/EAS/TypeScript JSON; evaluate app config; assert matching app versions and release APK profile fields | Passed static checks; **not** Expo/EAS schema or native-build validation. |
| `git diff --check` and source scan for credential patterns | Passed whitespace check; no credential-pattern matches in mobile source. |
| `npm install` and offline install/lockfile-only attempts | Blocked: registry access `EACCES`, cached metadata `ENOTCACHED`. No lockfile generated. |
| `npm run typecheck`, `npm run lint`, `npm run config`, `npm start` | Blocked: `tsc`, `eslint`, and `expo` executables unavailable because installation failed. |
| `npm run doctor` | Blocked fetching `expo-doctor` (`EACCES`). |
| Offline `npx expo install @sentry/react-native` and `npx expo prebuild --platform android --no-install` | Blocked resolving Expo CLI from cache (`ENOTCACHED`). |
| `npm run build:apk` and offline non-interactive EAS build attempt | Blocked fetching/resolving EAS CLI (`EACCES` / `ENOTCACHED`), before account/build execution. |
| `git push --dry-run` and `git push -u origin mobile/integrate-sentry-sdk` | Both blocked connecting to GitHub port 443; GitHub CLI `gh` is not installed. No PR was created. |
| Empty/valid DSN runtime startup, real exception delivery, APK installation/execution on API 33 | Not verified; dependencies, usable Sentry access, EAS configuration, and an appropriate connected device are outstanding. |

Maintainers must restore registry/GitHub access, generate and commit the real lockfile, rerun all checks, verify startup without a DSN and real Sentry delivery, link EAS, build/install an APK on API 33, and refresh/reconcile the default branch before merging. The user confirmed the PR destination is `L02-BaKoTuDu/smart-study-scanner`, with changes limited to `mobile/`.

## Mobile Developer responsibilities

Mobile Developers own MVP implementation and decisions about what to monitor: feature error handling, interaction tracking, business analytics/events, privacy policy, and any future optional Sentry products. They also own dependency updates, release version increments, device tests, credential maintenance, and release evidence. This change adds no backend monitoring, dashboards, business metrics, or application-specific events.

## References

- [Expo SDK 58 requirements](https://docs.expo.dev/versions/v58.0.0/)
- [Expo APK builds](https://docs.expo.dev/build-reference/apk/)
- [EAS environment variables](https://docs.expo.dev/eas/environment-variables/)
- [Sentry for Expo](https://docs.sentry.io/platforms/react-native/guides/expo/)
- [Sentry source maps and upload configuration](https://docs.sentry.io/platforms/react-native/guides/expo/sourcemaps/)
- [React Native SDK data collection](https://docs.sentry.io/platforms/react-native/data-management/data-collected/)
