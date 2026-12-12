# mobile/ — React Native App (Expo)

Thư mục chứa source code cho **mobile app** Smart Study Scanner (sẽ phát triển ở Assignment 3).

## Tech Stack (planned)

| Layer | Tech |
| ----- | ---- |
| Framework | React Native + Expo SDK 50+ |
| Language | TypeScript |
| Navigation | React Navigation 6 |
| State | Zustand |
| Local DB | Expo SQLite (với FTS4) hoặc WatermelonDB |
| OCR | `expo-ml-kit-text-recognition` hoặc `react-native-mlkit-ocr` |
| Camera | `expo-camera` |
| Image manipulation | `expo-image-manipulator` |
| File storage | `expo-file-system` |
| Animations | `react-native-reanimated` 3 |
| Testing | Jest + React Native Testing Library + Detox (E2E) |

## Cấu trúc dự kiến

```
mobile/
├── src/
│   ├── app/                  ← Navigation + screens
│   │   ├── App.tsx
│   │   ├── navigation/
│   │   └── screens/
│   │       ├── Home/
│   │       ├── Capture/
│   │       ├── Search/
│   │       ├── NoteDetail/
│   │       └── Settings/
│   │
│   ├── features/             ← Feature modules
│   │   ├── camera/
│   │   ├── ocr/
│   │   ├── search/
│   │   └── storage/
│   │
│   ├── components/           ← Shared UI components
│   │   ├── Button/
│   │   ├── SearchBar/
│   │   ├── NoteCard/
│   │   └── SideDrawer/
│   │
│   ├── db/                   ← Database layer
│   │   ├── schema.ts         ← Room/SQLite schema
│   │   ├── migrations/
│   │   └── repositories/
│   │
│   ├── hooks/                ← Custom React hooks
│   ├── services/             ← Business logic services
│   ├── utils/                ← Helpers
│   ├── constants/            ← Design tokens, app config
│   └── types/                ← TypeScript types
│
├── assets/                   ← Images, fonts, icons
│   ├── icon.png
│   ├── splash.png
│   └── fonts/
│
├── __tests__/                ← Unit tests
├── e2e/                      ← E2E tests (Detox)
│
├── app.json                  ← Expo config
├── eas.json                  ← EAS Build config
├── tsconfig.json
├── babel.config.js
├── metro.config.js
├── jest.config.js
└── package.json
```

## Status

🟡 **Planned** — Sẽ bắt đầu code ở Giai đoạn 3 (sau khi Design ở GĐ2 hoàn thành).

## Quick Start (placeholder)

```bash
# Khi bắt đầu code (GĐ3):
cd mobile
npx create-expo-app@latest . --template blank-typescript
npm install
npm start
```

## Tài liệu tham khảo

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Docs](https://reactnative.dev/docs/getting-started)
- [ML Kit Text Recognition](https://developers.google.com/ml-kit/vision/text-recognition)
- [Expo Camera](https://docs.expo.dev/versions/latest/sdk/camera/)

## Android CI — build verification

Workflow: [`.github/workflows/android-ci.yml`](../.github/workflows/android-ci.yml).
It runs for PRs targeting `main` when opened, synchronized, or reopened, with no
path filters. New runs cancel outdated runs for the same PR. There is one
Ubuntu 24.04 job with a 30-minute timeout; no push trigger duplicates PR builds.

**Prerequisite:** at implementation time, `main` (`714f338`) contains only this
planned mobile README. Expo/Sentry initialization is on
`mobile/integrate-sentry-sdk`, and a mobile lockfile has not been generated there.
That prerequisite must be completed and incorporated into the base branch before
this workflow can build the app. This CI change does not copy, merge, or replace
the application's initialization. The workflow deliberately fails early when
`mobile/package.json`, `mobile/package-lock.json`, TypeScript configuration, the
required Expo/React Native/Sentry dependencies, or the lint script are missing.

The intended baseline is Expo SDK 58 / React Native 0.88.1: Node.js 22 (SDK minimum
22.13), Temurin JDK 17, Android platform 37.0 and build-tools 37.0.0. Expo Prebuild
generates the Gradle Wrapper (SDK 58.0.26's template uses Gradle 9.4.1); CI uses
that wrapper rather than the runner's global Gradle. The currently installed SDK
cannot be determined on `main` because the app and installed dependencies are
absent. Review these tool versions when upgrading Expo.

The workflow installs once with `npm ci --include=dev`, runs TypeScript (existing
script or `tsc --noEmit`), ESLint, pinned Expo Doctor 1.21.9, and an existing
`test:ci` or `test` script in `CI=true` mode if configured. There is currently no
mobile test suite; the summary labels absent tests **Not configured**. Failures
stop subsequent build steps. No new test framework or placeholder test is added.

For Continuous Native Generation, CI runs:

```sh
cd mobile
npm ci --include=dev
npm run typecheck
npm run lint
npx --yes expo-doctor@1.21.9
# Run the existing test:ci or test script if configured.
SENTRY_DISABLE_AUTO_UPLOAD=true SENTRY_AUTH_TOKEN= EXPO_PUBLIC_SENTRY_DSN= \
  npx --no-install expo prebuild --platform android --no-install
cd android
SENTRY_DISABLE_AUTO_UPLOAD=true SENTRY_AUTH_TOKEN= EXPO_PUBLIC_SENTRY_DSN= \
  ./gradlew assembleRelease --no-daemon
```

Use these commands on a Linux/macOS machine with Node, JDK, and Android SDK tools
configured. If native Android sources are tracked in the future, CI uses them
without running Prebuild. Unexpected untracked native sources cause a failure
instead of being overwritten. A Git diff check rejects lockfile changes during
native preparation. The generated Expo release variant uses its existing
debug signing configuration for this disposable CI build; production signing is
not changed, and no Expo/EAS account or signing secrets are needed.

The verifier requires one non-empty release APK, uses Android SDK `aapt` to report
minimum/target SDK levels, fails if the minimum exceeds **33**, checks the signature
with `apksigner`, reports byte size, and checks for the embedded JS bundle. A newer
compile/target API is retained. Metadata verification does **not** prove Android 13
runtime compatibility; separate API 33 device testing remains necessary. This PR
does not add emulator testing.

Sentry uploads are disabled only in the CI job with
`SENTRY_DISABLE_AUTO_UPLOAD=true` and an empty auth token/DSN. The initialization's
Expo plugin disables automatic uploads when no token exists. It does not enable
the separate native-symbol upload plugin, so no additional native upload service
is required. Production integration stays unchanged; CI sends no Sentry test
events and creates no Sentry releases.

npm caches downloaded packages using the mobile lockfile hash. The Gradle action
uses its supported OS/job/commit cache keys and Gradle dependency resolution;
only `caches/modules-2` and `wrapper/dists` are included. Project build output,
Gradle local build-cache/configuration-cache, environment files, credentials, and
APKs are not cached. Fork PRs restore Gradle caches read-only; internal PR runs can
reuse caches scoped to that PR. A manual run on `main` can seed the default-branch
cache for later PRs. There is no external build/cache service.

The dedicated `if: always()` cleanup step removes only untracked known temporary
directories: `mobile/android/app/build`, `mobile/android/build`, and the root/app
`.cxx` directories. It handles absent output, refuses symlink escapes and tracked
files, and preserves native source and dependency caches. A cleanup error is
reported separately from the original build result. If cancellation prevents
cleanup, the ephemeral hosted runner is discarded. No APK artifact, release,
distribution, or remote artifact deletion is configured; execution logs and the
job summary are the verification evidence.

After this workflow exists on the default branch, open **Actions → Android CI →
Run workflow** to select a manual ref. For failures, open the run, inspect the
first failed step, then read the summary for actual Passed/Failed/Skipped/Not
configured results, environment versions, APK metadata, and cleanup status. A
skipped build is never reported as passed.

Local validation completed: YAML parsing and workflow structural/security checks;
Bash syntax for all 14 run blocks; embedded Python/JavaScript syntax; cleanup
fixtures for absent output, successful deletion, source/cache preservation, and
tracked-file refusal; summary fixtures for success/failure/skipped/not-configured;
and APK verifier fixtures with mocked SDK tools (API 24/33 accepted, API 34 rejected,
invalid signature and empty file rejected). Those fixtures are not a native build.
`actionlint` and `shellcheck` are unavailable. The real prerequisite check fails on
missing `mobile/package.json`, so no local APK build or hosted Actions success is
claimed. Terminal GitHub access remains blocked; push/PR/run results must be
reported separately once available.
