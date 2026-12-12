# AI Assistance and Contribution Statement

This disclosure covers mobile initialization and Sentry infrastructure on
`mobile/integrate-sentry-sdk`, not the authorship of the entire assignment.

## Tool, involvement, and ownership

Tool: **OpenAI Codex**. Actual involvement: **L3 — Predominantly AI-Generated Work**
for this initial change. The agent generated code and documentation from the
user's requirements. No substantial student implementation or independent human
verification of these changes has been observed or is claimed.

The user supplied requirements and reported installing/authenticating the Sentry
CLI. Those inputs do not establish student review or ownership of this generated
implementation. Responsible student maintainers have not yet been identified.

| Files / activity | AI contribution | Student contribution and verification |
| --- | --- | --- |
| `package.json`, `tsconfig.json`, `eslint.config.js` | Selected SDK-compatible baseline from official documentation and cached Expo compatibility data; generated TypeScript/lint setup. | Pending review and successful dependency installation. |
| `App.tsx`, `index.ts` | Generated minimal screen, Expo registration, conditional Sentry initialization, privacy settings, and official root integration. | Pending review and debug/standalone device verification. |
| `app.config.js`, `metro.config.js`, `eas.json` | Generated app identity, Expo plugin/Metro setup, release APK profiles, and build-only upload handling. | Pending account configuration, APK build, API 33 execution, event receipt, and source-map verification. |
| `.env.example`, `.gitignore` | Generated placeholders and exclusions for credentials, native output, and build artifacts. | Pending security review by responsible maintainers. |
| `README.md`, `AI_ASSISTANCE.md` | Generated setup instructions, known limitations, scope boundaries, and this statement. | Pending independent student review and report attribution. |
| Dependency lockfile | Not fabricated. npm dependency and lockfile resolution were blocked. | A maintainer must generate and commit the real npm lockfile. |

## Agent verification

- Inspected repository structure, README files, Git remotes/default-branch tracking,
  Sentry CLI skill, and Android CLI instructions.
- Read current official Expo/Sentry documentation and Expo SDK 58's cached
  dependency compatibility table. Kept supported compile/target defaults rather
  than forcing API 33 for all SDK levels.
- Confirmed Node 22.17.1 and npm 10.9.2 are available.
- Attempted Git fetch/remote HEAD lookup, npm registry access, offline dependency
  installation, and offline lockfile resolution. These failed due to network
  restrictions or missing metadata; successful outcomes are not claimed.
- Independently read the public GitHub API: default branch `main` and its current
  commit match the cached branch base. Terminal Git access remains blocked.
- Passed JavaScript config syntax parsing, TypeScript 6.0.3 syntax/transpilation
  checks using a locally cached compiler, and static JSON/app/APK-profile checks.
  These are not full TypeScript checking, Expo Doctor, or runtime verification.
- Attempted typecheck, lint, Expo config/start, Expo-compatible Sentry installation,
  native prebuild, Expo Doctor, and EAS APK build commands. Missing installed
  executables or blocked package resolution prevented those checks from running.
- Checked the Android SDK and `adb devices`; no device was connected. Android CLI
  access failed on its cache lock.
- Sentry CLI could not access its credential database in the sandbox. No received
  Sentry event, dashboard evidence, or readable release stack trace is claimed.
- Both a Git push dry run and the actual branch push could not connect to GitHub.
  The GitHub CLI is unavailable;
  no remote branch or PR is claimed. The user confirmed that the PR destination
  is `L02-BaKoTuDu/smart-study-scanner`, with changes limited to `mobile/`.
- Additional command outcomes are recorded in the README validation section as
  executed. Instructions for a future check are not evidence of a passed check.

## Pending student review and verification

Students must review the generated code, explain technical decisions, correct any
problems, perform meaningful independent implementation/review and testing,
identify responsible members, and update this statement with work actually done.
Do not relabel this initial contribution L2 without substantial student work.
Include the disclosure in the final report's AI Usage and Contribution Statement
as appropriate. This file does not certify compliance with authorship requirements.

Outstanding evidence includes a real lockfile, TypeScript/lint/Expo checks,
startup with and without DSN, a real Sentry issue, readable release stack traces,
a standalone signed APK, and Android 13 installation/execution. Never invent
student names, contributions, successful tests, builds, or monitoring results.
