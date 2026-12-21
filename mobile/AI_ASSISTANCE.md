# AI Assistance and Contribution Statement

This disclosure records separate mobile contributions, not the authorship of the
entire assignment. The initialization sections below are historical results for
`mobile/integrate-sentry-sdk`; the PR-01 section records the later baseline work
and supersedes its installation/tool-access blockers.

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

## Agent verification — historical initialization session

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

At the end of that initialization session, outstanding evidence included a real
lockfile, TypeScript/lint/Expo checks, startup with and without DSN, a real Sentry
issue, readable release stack traces,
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

## PR-01 — locked Expo and Android baseline

Scope: `mobile/verify-mobile-baseline`, resumed 2026-12-12. Tool: **OpenAI Codex**;
actual involvement: **L3 — Predominantly AI-Generated Work** for the dependency
correction, verification work and new documentation. Independent student review
and responsible student maintainers remain pending; no human approval is inferred.

The user supplied the plan and authorization, refreshed/transferred sources and
reported installing dependencies in the earlier session. Codex inspected that real
installation, removed an unintended self dependency through npm and previously
proved an isolated offline clean install. These user actions are not claimed as
independent student implementation or review.

In the resumed session Codex fetched origin without switching branches, preserved
the existing architecture/monitoring edits, reran the requested installation and
read-only access diagnostics, and corrected two demonstrated online compatibility
failures through Expo CLI: Expo 58.0.26 -> 58.1.3 and RN0.88.1 -> 0.88.2. npm
generated the genuine lockfile. No test stack, application feature, monitoring
event, source entry/configuration or CI workflow was added by PR-01.

Executed gates: clean online `npm ci` in an initially empty isolated directory
(579 packages, matching manifest/lock), dependency-aware typecheck, zero-warning
lint, public Expo config, online Expo dependency validation, pinned Doctor1.21.9
(20/20), Prebuild and a compiler-only check of installed Sentry logger/options.
No SDK client was initialized or event sent by that type check. No unit/component
test framework is configured yet; that setup belongs to PR-02.

Codex used approved outside-sandbox retries after actual credential/cache/ADB
permission failures. No global permissions or authentication settings were changed.
It installed only missing Android build prerequisites, retained existing device
tools/emulator, and reused Gradle's downloaded Java17 archive in the workspace cache
after automatic toolchain provisioning failed. Native APK/runtime/CI status is
recorded separately in [PR-01 evidence](docs/baseline-verification.md); passing
static checks does not imply those gates passed.

The JDK17 release build subsequently passed (11m29s, 372 tasks). Codex inspected
actual APK metadata, v2 QA signature, ZIP alignment and embedded bundle, confirmed
Sentry Android8.57.0 through Gradle dependencyInsight, and executed EMU-001 on
API34. Installation, first render, force-stop/relaunch and bounded process/crash
inspection passed with an empty DSN and no Metro server. Installed APK SHA matched
the inspected artifact. A content-free screenshot was visually reviewed; raw
logs/APKs/native output remain outside the commit. This is agent-executed smoke
evidence, not independent student testing or a monitoring/privacy evaluation.

API33, application features/OCR, real Sentry transmission/privacy/evaluation,
production signing and independent human verification remain later work. This
disclosure records agent work, not certification of student authorship or review.

CI follow-up, 2026-12-13: the user merged PR#5 on GitHub while the session was
interrupted. Codex observed that its hosted run had passed install/type/lint/Doctor
but failed because sdkmanager was absent from PATH. It authored a narrow fix to
the existing SDK prerequisite step, resolved against the matching runner-image
inventory, and checked YAML/Bash syntax plus temporary shell fixtures with stubbed
SDK commands. These are Codex L3 changes; hosted native CI and human review remain
separate gates. The same local branch was fast-forwarded to the merged main;
pre-existing architecture/monitoring/HANDOFF edits were preserved outside commits.

## PR-02 — test foundation and architecture enforcement

Tool: OpenAI Codex; contribution **L3 — Predominantly AI-Generated Work**. Codex
selected SDK-compatible Jest30/Expo/RNTL14 development dependencies, wrote the
Jest/typecheck configuration, existing-entry privacy and scaffold render tests,
and the TypeScript-based import/cycle checker with regression fixtures. It
corrected Windows path/glob issues demonstrated by real failing tests and matched
the installed Sentry ErrorEvent declaration (`type: undefined`) without a type cast.

Actual results: 28 substantive tests, strict app/test typechecking, ESLint, Expo
dependency validation and Doctor20/20 passed. Temporary negative probes proved
failing assertions and empty selections return exit1. Sentry/native boundaries
are mocked; no real event or device behavior is claimed from those tests. Native
runtime inputs and CI workflow are unchanged. Full details and limits are in
[test-foundation.md](docs/test-foundation.md).

The user explicitly approved the planned H-TEST debug composition and H-DATA
policies while PR-02 was implemented; they are recorded in implementation-decisions.md.
These decisions do not establish independent student authorship, test execution
or review. Responsible student maintainers and human PR review remain pending.

## PR-03 — replaceable OCR and isolated verification host

Tool: OpenAI Codex; contribution **L3 — Predominantly AI-Generated Work**. Codex
wrote the pure image/UUID/result and OCR/work contracts, one-attempt operation,
deterministic Fake/deferred fixtures, contract tests and labelled debug host. It
implemented the separate SDK-supported entry/workspace and production guards,
investigated a Windows directory-link glob loop and a Ninja path-length failure,
and limited the workarounds to the generated debug verification project.

Actual host validation: 69 tests, app/test typechecking, lint and production
guards passed. Synthetic/mocked results do not prove native OCR, persistent
storage or a completed product flow. Actual build/device evidence and limits are
recorded in [ocr-contract-verification.md](docs/ocr-contract-verification.md).
No student authorship, independent execution or human review is asserted.

## PR-05 — SQLite and private image foundation

Tool: OpenAI Codex; contribution **L3 — Predominantly AI-Generated Work**. Codex
implemented the schema/FTS triggers, write coordinator, non-destructive migrations,
dedicated native transaction/backup adapter and private image operations/leases.
It selected Expo-compatible SQLite/filesystem/Crypto packages, wrote reproducible
backup exclusions and extended the generated debug CMake path workaround after a
real SQLite build failure. Production feature composition remains later work.

Validation includes real host SQLite and explicit native-file doubles, plus an
actual API34 debug build and8/8 native storage smoke result. Current evidence,
later verification updates and limits are in
[storage-foundation-verification.md](docs/storage-foundation-verification.md).
Physical low-storage/power loss and independent student review are not asserted.

## PR-04 — bundled native OCR adapter

Tool: OpenAI Codex; contribution **L3 — Predominantly AI-Generated Work**. Codex
reviewed the exact wrapper release, proposed the local Expo Module fallback and,
after explicit user approval, implemented the Kotlin bridge, lazy TypeScript
adapter, synthetic fixture generator and isolated native probes. It added tests
for adapter failures/cancellation/disposal and accidental native access in Fake
flows. The existing normal application does not activate the adapter.

Host checks passed102 tests, strict typechecking, lint and architecture/production
guards. Actual native evidence and remaining gates are maintained in
[native-ocr-verification.md](docs/native-ocr-verification.md). Host doubles do not
establish real recognition, model quality or device resource behavior. No
independent student implementation or review is asserted.

Actual API34 checks passed8/8 on the real bundled native adapter with radios off,
and the normal release APK cold-started successfully. Both local native builds
passed. Codex also corrected generated-output fingerprint instability and Windows
Jest directory exclusion after observing them in real execution; a regression
test distinguishes generated outputs from actual native-source changes.

## PR-06 — public document Save and local read model

Tool: OpenAI Codex; contribution **L3 — Predominantly AI-Generated Work**. Codex
implemented the pure Save validation/receipt protocol, transaction repository,
bounded read/count queries, public composition and explicit native verification
actions. It wrote real host SQLite fault-injection tests with controlled file
doubles and reused the compatible isolated debug APK for real native Save probes.

The host checks and API34 public Save/restart evidence, pending CI and limits are
recorded in [library-save-verification.md](docs/library-save-verification.md).
No Gallery/Camera product flow, OCR worker, physical power-loss durability or
independent student review is claimed by this persistence foundation.

## PR-07 — application shell and typed monitoring foundation

Tool: OpenAI Codex; contribution **L3 — Predominantly AI-Generated Work**. Codex
implemented root composition/lifetime, Expo Router tabs, real Library read states,
shared Figma tokens/assets/fonts and the fail-closed typed telemetry adapters.
It aligned native peers to the installed Expo SDK and added a project-local
Windows CMake staging workaround after observing real Ninja/AGP failures.

Host checks passed168 tests in18 suites; the additional staging regression and
related targeted suites passed37/37. Both native builds and API34 release shell,
offline startup and large-text checks subsequently passed. Current evidence and limitations are maintained in
[shell-verification.md](docs/shell-verification.md). Real Sentry delivery/privacy
and independent human review are not asserted.

## M1 — Capture and image review (original PR-09/10)

Tool: OpenAI Codex; contribution **L3 — Predominantly AI-Generated Work**.
Codex implemented scoped private drafts, Gallery/Camera adapters, crop/rotate,
metadata/subject selection, basic Preview, Library thumbnails and unavailable OCR
composition. It added a small Android camera-flash capability query without
changing the frozen native OCR implementation. Common Save observation uses
serialized business execution evidence, including ambiguous acknowledgements.

Final host regression: 221 tests/27 suites, TypeScript, lint, architecture,
production preflight, Expo dependency compatibility and Doctor20/20 passed.
Native debug/release builds and scoped API34 Gallery/Camera/transform/failure/
restart/offline/200% checks passed; see docs/capture-verification.md for actual
artifact identities, failed fixture attempts and evidence boundaries. Codex also
corrected Metro watch mode and scoped the debug build to its APK task. Live local
integration outcomes belong in tmp/plans/PROGRESS.md. External real OCR, physical
quality, final production/privacy gates and human/student review remain pending.

## PR-08 — local subject management and browsing

Tool: OpenAI Codex; contribution **L3 — Predominantly AI-Generated Work**. Codex
implemented Library-owned subject name rules, transactional CRUD/revision checks,
bounded sorting, reusable editor/actions, subject document routes and tests. It
inspected Figma frames/interactions and reused shared tokens/local assets.

Actual host, native public-probe/restart and release UI evidence is recorded in
[subject-management-verification.md](docs/subject-management-verification.md).
The native fixture uses an explicitly controlled completed OCR record, not an
OCR worker or recognition claim. Human/student review remains pending.

## M2 follow-up, OCR benchmark and M3 (original PR-13/14)

Tool: OpenAI Codex; contribution **L3 — Predominantly AI-Generated Work** for
this code tranche. Codex traced the missed Save-to-OCR wake-up, updated
search filters and paging, excluded blank references from OCR quality scores,
and implemented document edit/delete, recovery of file deletion intents, and
Preview zoom and clipboard actions. It added scoped verification fixtures and
SQLite/component regression tests. Công specified the scope and previously
merged the M2/E-OCR baseline. Student review of this tranche and final
production OCR/device acceptance remain pending. See PROGRESS for what was
actually verified.

## M4 — Ordered Batch Import (original PR-15)

Tool: OpenAI Codex. Contribution **L3 — Predominantly AI-Generated Work** for
this implementation tranche. Codex implemented the persistent Batch manifest,
SQLite migration, image ownership/cleanup, picker and review/progress screens,
Save receipt reconciliation, partial retry/cancel/restart, Preview routing,
verification fixtures and regression tests. Công specified the M4 scope and
owned the prior baseline merge. Student review, actual substantial student
contributions and final acceptance should be recorded based on work performed.
Local tests and API34 device evidence are recorded in PROGRESS.

## M5 — Backend Catalog and guarded monitoring (original PR-17/18)

Tool: OpenAI Codex. Contribution **L3 — Predominantly AI-Generated Work**.
Codex verified the owner-reported M4 merge, implemented public Catalog DTO/HTTP
handling, the Library-owned transactional subject importer with provenance and
lost-acknowledgement reconciliation, UI/DI/navigation, Catalog observer, and a
final-envelope manual-log transport with memory-only buffering. It wrote
HTTP/SQLite/presentation/privacy tests and an isolated API34 verification host.
Công specified the scope; independent student review remains pending.
Codex also implemented the separate real-SDK monitoring audit/helper, diagnosed
required protocol trace compatibility, reviewed account scrubbing/IP/quota via
Chrome, enabled project IP-storage prevention, ran controlled Android SDK wire/
remote/reject/offline operations and reconciled the complete received JSONL.
Only synthetic controlled usage logs went to the dedicated test project.
Actual evidence, initial invalid payload and fixes, and remaining normal-app/
real-OCR/participant gates are recorded in M5 verification and PROGRESS.
No production OCR binding, stage, commit, push or merge was performed.

### M5 handoff review and M6 preparation

OpenAI Codex, L3 for the handoff/preparation documentation. Codex reviewed the
M5 working diff and new files, reused the unchanged executed regression/native
evidence, inspected local device/build readiness, and prepared the M6 candidate
checklist plus an explicit future Git-delivery allowlist. No blocking code
finding was identified; this is self-review and is not independent student
review. No M6 implementation, build, study, key generation, commit or push
was performed in this preparation checkpoint.

## M6 — pre-integration candidate implementation

OpenAI Codex, **L3 — Predominantly AI-Generated Work**. Codex verified main's
M5 merge, created the M6 branch, implemented candidate labeling/local build/
artifact-negative guards, safe matched-certificate installer, resource-session
sampler and a separate synthetic native Search corpus probe. It diagnosed
Java dependency DNS and Windows release CMake paths, prepared API33 tooling
from a checksum-verified official Google image, and added ASCII folding with
Unicode-origin equivalence tests while investigating long-text snippet costs.
Actual completed measurements/attempts and blockers must be read from PROGRESS;
no inferred speedup, physical-device pass or participant result is claimed.
Công defined scope and will supply the Redmi phone in a later session. Student
review remains pending; no M7 engine binding, signing-key generation, commit,
push or merge is performed in this M6 task.

M6 normal-Router QA also exposed a parent-back defect after Batch completion
from Library: the Subject detail header followed global history to Library.
Codex changed that named-parent action to dismissTo Subjects index and added
two route regressions. It completed the 371-test/44-suite code gate and built
m6.4, verified the same artifact on API33/API34 with preserved data, exercised
the exact API34 Batch-to-subject parent-back path and real Catalog import/retry,
and checked API33 offline Search/Preview-Back/subject navigation. Both AVDs were
soft-stopped after restoring settings. The m6.3 resource/query/layout observations
retain their own artifact/profile identity. Actual camera tests on API33 use an
emulated sensor; Redmi optics and real participant data remain untested.

Subsequent Redmi USB verification on unchanged m6.4 exercised the actual ARM64
camera, Gallery denial/regrant, autofocus recovery, landscape capture, low-light
flash comparison, persistence, Search, Batch, font200% and Catalog. Công physically
positioned the phone/lighting and reported autofocus, pinch and flash behavior;
Codex operated the documented app flows and inspected saved-image/UI evidence.
These are bounded device observations, not optical measurements, real-engine OCR
quality or an independent participant study. No new source build or Git delivery
was performed for these verification-only sessions; see the current M6 report.

M6 gate closure additionally used a version-only candidate5 build to verify
active Batch receipt preservation across4→5 on API33 and the same standalone
APK smoke on API34. Codex reran30targeted recovery tests,7artifact guards and
actual native storage/Save/Batch-fault probes in an isolated debug composition
with identical production sources. It added a host installer boot-completion
precondition after observing incomplete-boot failures and consolidated the
handoff/gate report. No production engine binding, final signing, independent
human review or participant-study result is asserted by this work.
