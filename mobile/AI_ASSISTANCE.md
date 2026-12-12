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

## Agent Skills and development guidelines — separate contribution

Scope: `mobile/setup-agent-skills`. Tool: **OpenAI Codex**. Actual involvement is
**L3 — Predominantly AI-Generated Work** for the new project guidance/custom skills.
External skills retain their upstream authorship and are installed copies, not
student- or AI-authored rewrites. Prior disclosure above remains intact.

| Files / activity | Actual contribution | Student review / verification |
| --- | --- | --- |
| `mobile/AGENTS.md` | Codex authored context, registry/routing, architecture boundaries, full/short workflows, validation/security/academic rules, and explicit upstream qualifications. | Independent student review and ownership pending. |
| Six custom `.agents/skills/*/SKILL.md` files | Codex authored spec-to-architecture, presentation-layer, domain-layer, data-layer, layered-testing and figma-to-react-native instructions. | Review against actual feature work and course requirements pending. |
| Nine external skill directories | Official Skills CLI 1.5.18 copied reviewed Expo/Callstack Git sources at project scope, including references, metadata and assets; source content unchanged. | No student implementation of upstream content is claimed. |
| `.agents/README.md`, `.agents/external-skills.json`, `.agents/licenses/` | Codex documented maintenance/provenance and preserved upstream MIT notices. | Maintainers must review updates and attribution. |
| `mobile/README.md`, this statement | Codex added Agent Development and accurate disclosure sections. | Independent human review pending. |

Known user actions: the user fetched repository refs and cloned the two official
upstream repositories into the workspace cache to overcome the agent terminal's
network restriction. These are source-transfer actions, not independent authorship,
code review, or validation of generated guidelines. No student reviewer is named
without evidence.

Installed external names: `expo-overview`, `expo-project-structure`, `expo-native-ui`,
`expo-design-system`, `expo-router`, `expo-data-fetching`,
`react-native-best-practices`, `react-native-testing`, and `upgrading-react-native`.
Testing is Callstack's vendored official RNTL skill; the upgrade skill resolves a
required local reference without upgrading the app. Exact revisions,
source paths, licenses and content digests are in `.agents/external-skills.json`.

Verification performed: repository/base/configuration inspection; official upstream
ownership/license and skill/resource inspection; actual local-source CLI listing
and project-only copy installation; byte comparison of all 87 external resources;
frontmatter/name/link/resource checks and project-only inventory; six hypothetical
routing dry runs without feature implementation; Git-delivery/scope checks. The
maintenance guide records detailed results and limits. No application feature,
runtime dependency, Sentry configuration, CI workflow or test framework was changed.
No application tests/build, Figma rendering, human approval or real-feature
effectiveness is claimed from these documentation checks.

Students must independently review the skills, understand the architecture, apply
them to real tasks, execute applicable feature tests, and record their actual work.
Do not reclassify this initial L3 guidance as independently student-authored or
treat the skill framework as permission to outsource the assessed implementation.
