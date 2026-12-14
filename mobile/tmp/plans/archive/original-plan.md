# Smart Study Scanner Mobile Implementation Plan

**Status: proposed roadmap, awaiting human review and approval.** Planning snapshot:
2026-12-12, local branch `mobile/design-architecture`, commit `f70676d`.
The original roadmap created only this file; the authorized monitoring amendment
updates architecture.md, creates monitoring.md and updates this plan. All implementation PRs, tests,
builds, app installations and acceptance gates below are **Not Started / Not Run**.
Read-only environment observations are recorded separately from application evidence.

**Monitoring amendment (2026-12-12):** Assignment 3 §4.2/4.3 resolves H-MONITOR and
approves narrow manual success/failure telemetry using existing Sentry. The
[monitoring specification](../docs/monitoring.md) is normative. This document-only
update retains all 21 PR IDs/dependencies and leaves every implementation/test/
delivery/evaluation activity Not Started / Not Run.

## 1. Executive Summary

Deliver the complete approved offline-first MVP through **21 independently
reviewable PRs**, followed by a maintainer-approved standalone APK handoff. Reuse
the existing Expo/TypeScript/Sentry/Android CI scaffold; repair its missing lockfile
and verify it instead of initializing it again. Preserve the architecture's five
modules: Capture, Library (Documents + Subjects), OCR, Search and Remote Catalog.

Every PR follows **Design -> Coding -> Test -> Verify -> PR**, with entry/exit
criteria, scoped files, acceptance criteria, test outputs and human review. A
merged PR must remain buildable and testable even before the whole MVP exists.
No partial feature may be presented as a completed MVP.

Introduce the pure OCR contract/FakeOcrEngine in PR-03, prove real native OCR early
in PR-04, and allow Library/OCR lifecycle/Search development to proceed independently
of that native spike. First user-facing Gallery -> Save -> Library -> Preview is
PR-09; full deterministic OCR/search is PR-12; production integration is PR-16.
Progressive emulator work starts with baseline launch in PR-01, not at release.
Final PR-21 must verify the exact signed production APK on API 34 **and API 33**.

This plan includes the detailed Features.txt scope, including batch import, subject
and document management, crop/rotate, clipboard and context restoration. Batch is
an explicit designed extension needing scope confirmation, not silently omitted.
Auth, Cloud Backup/Sync, AI classification and other deferred features receive no
implementation PRs. Existing architectural extension points remain intact.

## 2. Source Documents and Project Context

| Source inspected | How used / evidence limit |
| --- | --- |
| [Architecture](../docs/architecture.md) | Architectural source of truth; A§20/ADR-14 and related composition/tests amended only for the authorized monitoring extension |
| [Monitoring](../docs/monitoring.md) and task-provided Assignment 3 §4.2/4.3 excerpt | Approved event/formula/privacy/evaluation source of truth; architecture A§20/ADR-14 amended with authorization. Full assignment text was not independently supplied/read |
| [Mobile AGENTS.md](../AGENTS.md) | Skill routing, layers, manual DI, security and academic integrity; no repository-root AGENTS.md/AGENT.md was present during inspection |
| `04-MVP-Scope-and-Implementation-Plan.md` in this directory | F1-F5, US-01-US-07, risks R1-R6, flows, T23-T38 and unmeasured research/engineering targets |
| `Features.txt` in this directory | All 16 detailed sub-features, S01-S09, overlays, FLOW-01-FLOW-09 and corrected UX behavior |
| [Mobile README](../README.md), App/index/package/config files | Actual scaffold, scripts, dependencies, Sentry and prior blockers; old results are historical, not new successes |
| [Android CI](../../.github/workflows/android-ci.yml) | Current path filters, npm cache/lockfile requirement, Java/SDK, tests/build/metadata/cleanup; no workflow executed here |
| [API documentation](../../docs/05-api-documentation.md), [backend README](../../backend/README.md), subject routes/service/model and auth middleware | Real public GET subject contract and differences from local ownership; no live backend request/test claimed |
| Local `.agents/skills/` | Actual names/instructions and relevant supporting references; no skills installed/modified |
| [Figma file](https://www.figma.com/design/aD9g8VpG8jGVa3bfIyTlsV/bakotudu-smart-study-scanner-prototype) | Features mappings plus prior live Library/Preview review; planning task retrieved S08 `428:7931` context/screenshot and 20/35 interactions, not a full audit |
| Developer-provided environment and read-only ADB/Java/SDK checks | API34 emulator is reachable; no mobile app install/test follows from that fact |

The two product inputs were read in full during this conversation and their hashes
were rechecked unchanged for planning. Amended architecture SHA256:
`dfb8151289e8dde176c3484dcc74f9ea28f7630da4cb2fe0536c75a56f0f8a7f`.
Features SHA256: `9b5928f24f9d4a0c7b58ca5a59cad2231d17fe7b4a733bb72eddc8ba456f0556`.
Wiki SHA256: `20f1f82a79d90a22d2091f86031652c0d1183de0c95d665050d2b54c65cbbcf9`.
Referenced but unsupplied prototype audit/API-contract files are not claimed read.

Architecture section references use **A§N** below. Paths in PR file lists are
relative to `mobile/` unless prefixed with repository-root `.github/` or `backend/`.
File lists identify intended change boundaries, not instructions to generate empty
folders or a guarantee of an exact diff size.

### Decisions required before affected coding

| Decision | Proposed interpretation from architecture / required human action | Blocks |
| --- | --- | --- |
| H-BASE | Ensure existing skill/architecture/CI commits are on the implementation base. Cached origin/main is `db3ec1f`, behind local documentation commits; live merge/default-branch state was not checked | PR-01 branch/base setup; no duplicate setup PR |
| H-SCOPE | Approve inclusion of F1.4 batch and detailed Features scope; any removal must change traceability explicitly | PR-15 and final scope sign-off |
| H-DATA | Approve Uncategorized, non-destructive subject deletion, duplicate-name/title limits and captured-vs-saved date semantics in A§2/9/10 | PR-06/08/09/12 |
| H-SEARCH | Approve literal AND token-prefix, case/diacritic/đ folding, date interval and newest-first semantics | PR-12 |
| H-TEST | Approve a debug-only verification composition using existing ports for native probes and deterministic Gate D; architecture permits test harness composition but specifies no existing test APK/profile | PR-03 verification build configuration; no production Fake selection |
| H-NATIVE | Select exact compatible bundled ML Kit wrapper or the architecture's local Expo Module fallback after real spike | PR-04 merge and PR-16 |
| H-CATALOG | Approve read/select/local-import UX and suitability of public backend sample subjects | PR-17 |
| H-MONITOR | **Resolved / scope approved:** §4.3 requires actual interaction plus technical reliability, relevance, interpretation and limitations; §4.2 requires >=5 non-team participants. A§20/ADR-14 and monitoring.md permit the fixed success/failure catalog | Technical SDK/account/privacy/query/delivery gates PR-01/07/18; actual evaluation PR-19; final evidence PR-21. No further rubric decision |
| H-RELEASE | Confirm signing custodian, available API33 device/emulator, release version and authorized submission channel | PR-20/21 and Gate G |

H-TEST is a test-configuration proposal within existing manual composition, not a
new application architecture. If rejected, retain Fake only in unit/integration
tests and revise the deterministic device verification mechanism with the team;
do not claim Gate D passed or invent a runtime toggle. H-MONITOR is now resolved
by explicit authorization, not by substituting error issues for interaction data.
The approved extension uses application-only typed manual telemetry; resolved SDK,
account capabilities, privacy and actual collected results still require evidence.

## 3. Current Implementation Status

| Capability | Classification | Evidence / next action |
| --- | --- | --- |
| Agent framework/architecture documents | Implemented and verified as documentation | Local files and prior structural checks exist; architecture approval and default-branch integration remain separate |
| Expo/RN/TS/ESLint scaffold and minimal entry | Partially implemented | Sources/config present; dependencies and mobile lockfile absent; PR-01 verifies actual installation/build |
| Sentry initialization/Metro/plugin/privacy settings | Implemented but not verified at runtime | Conditional DSN code inspected; received event/standalone startup not proven; reuse in PR-01/07/18 |
| Android CI configuration | Implemented but not verified by this task | Relevant-mobile path filter and one APK job exist; missing mobile lockfile is a known prerequisite blocker |
| EAS APK profiles | Implemented but not verified | Optional existing path; not required for the planned local Gradle workflow |
| Dependency reproducibility | Blocked | No mobile package-lock.json/node_modules; historical registry restrictions need recheck during PR-01 |
| Navigation, composition root, tokens | Not implemented | Proposed Router/module/provider files exist only in architecture |
| SQLite/files/migrations/Library/Subjects | Not implemented | PR-05/06/08 |
| Capture/Gallery/review/batch/Preview | Not implemented | PR-09/10/14/15 |
| OCR/Fake engine/processing/recovery | Not implemented | PR-03/04/11/16 |
| Local search/metadata/deletion | Not implemented | PR-12/13 |
| Backend subject API source | Implemented but not verified against deployment | Source contract exists; mobile import not implemented; PR-17 |
| Operation monitoring/privacy verification | Partially implemented SDK infrastructure only | No Telemetry port, usage events or actual delivery/query data yet; foundation PR-07, feature-owned instrumentation, real validation PR-18 |
| Actual external-participant application evaluation | Not implemented | >=5 non-team participants mandatory under §4.2; observations/actual usage analysis PR-19, final review PR-21 |
| ADB/API34 emulator | Implemented and verified environment | Read-only planning recheck succeeded; app installation/behavior still Not Run |
| API33 runtime environment | Blocked final verification prerequisite | No confirmed API33 device/emulator; reserve one before PR-20 |
| Standalone submission APK and signing evidence | Not implemented | PR-21; no APK produced here |
| Auth/Cloud Sync/Backup/auto-classification | Deferred beyond MVP | Preserve A§15-17 seams; do not schedule implementation |

Declared versions: Expo `~58.0.26`, RN `0.88.1`, React `19.3.0`, TypeScript
`~6.0.3`, Sentry `~8.28.0`; npm. No navigation/test/storage/camera/OCR packages are
currently declared. Existing scripts: `start`, `android`, `typecheck`, `lint`,
`doctor`, `config`, `build:apk` (the last uses optional EAS). No test script exists.

## 4. Architecture Constraints

Apply A§3-17 without introducing alternatives: Presentation -> Domain <- Data,
public `index.ts` contracts, composition-only `module.ts`, UI-only `ui.ts`, acyclic
feature imports and explicit injected dependencies. Library owns documents,
subjects, OCR records and the transactional index; OCR owns engine/workflow policy.
Search consumes Library reads; Remote Catalog imports through Library subject API.
No Domain framework/SQL/HTTP/Sentry/native imports, service locator, global mutable
container, DI framework or screen-level API/DB calls.

Save permanent image/metadata/title index before OCR. Use stable UUIDs, immutable
image revisions, guarded claims and receipts; preserve originals on OCR failure.
SQLite remains UI truth, notifications are post-commit hints, and an in-memory feed
is not a durable job/sync queue. Keep foreground recovery semantics honest. New
native dependencies must support the resolved SDK/New Architecture/API33 runtime.
Retain SDK-supported target/compile levels rather than forcing them to 33.

No Auth/Sync implementation, global state/network library, generic plugin system,
automated deployment, new CI workflow or speculative observability framework.
The approved exception is the narrow existing-SDK telemetry port/manual Logs
adapter and fixed events in monitoring.md; no analytics module/backend/store/queue.
Domain remains independent of the application telemetry API as well as the SDK.
The test verification target is a bounded composition of the same operations,
never a second business implementation or a production feature flag.

## 5. MVP Scope and Deferred Features

| Scope | Delivery |
| --- | --- |
| F1.1 single Gallery; F1.5 Save | PR-09, supported by PR-05/06/08 |
| F1.2 Camera; F1.3 crop/rotate/review/change/retake | PR-09 baseline review, PR-10 completion |
| F1.4 ordered batch extension | PR-15, explicitly subject to H-SCOPE approval |
| F2.1 lifecycle; F2.2 retry/text/copy | PR-03/11/16; copy/expand completion PR-14 |
| F3.1-F3.3 global/scoped search and filters | PR-12 |
| F4.1-F4.3 Library/Subjects/browse/manage | PR-06/08/09; cross-flow verification PR-19 |
| F4.4 metadata; F4.5 document deletion | PR-13 |
| F5.1 Preview/Zoom/context restoration | PR-09 basic readable Preview; PR-14 full behavior |
| Meaningful online feature | PR-17 uses existing GET /api/subjects and local import |
| Required reliability/interaction monitoring | PR-07 foundation; PR-09/10/11/12/15/16/17 instrumentation/reuse; PR-18 delivery/queries/privacy; PR-19 actual evaluation; PR-21 final configuration/evidence |
| Independent tests/native/offline/release evidence | All PRs progressively, PR-19/20/21 acceptance milestones |

Deferred: US-07/X3/X6 Auth/Cloud Backup/Sync/multi-device/collaboration, X1 AI
classification/session clustering, X2 custom Side-Drawer, X4 advanced handwriting/
LaTeX, X5 office scanning/translation/signing; Favorites, manual OCR editing,
Docs/Notion export and theme toggle remain deferred. Basic date sorting is included;
unapproved advanced sorting/analytics are not silently added. Targets from the Wiki
are measurement goals until verified; do not report them as existing benefits.

### Source targets and original task allocation

Retain the Wiki's exact targets rather than substituting technical query speed
for successful human retrieval. The supplied >=5 external-participant minimum and monitoring analysis are mandatory.
Product/assignment reviewers confirm which remaining research targets are
mandatory submission gates in H-SCOPE; until then they remain unmeasured targets,
with explicit disposition required in PR-19/21, never silently dropped.

| Source target / task | Planned owner and evidence |
| --- | --- |
| >=5 actual application-test participants outside the development team (§4.2), target 5–10 | PR-19 mandatory consented participant/task/results evidence and actual metric interpretation, separate from emulator automation; PR-21 review |
| Correct-image retrieval >=80%, reported separately for Search and Browse | PR-19 paired, equivalent tasks with actual success denominators, not only query hits |
| Median time-to-find reduction >=50% against the default photo library without reducing successful retrieval | PR-19 equivalent baseline/app tasks; report failures and timing rules; no inferred benefit from latency |
| OCR ordinary-text accuracy >=80% on >=30 real images; separate code/formula/table findings | PR-04 feasibility, PR-16 declared metric/corpus/accuracy results, PR-19 review; Fake output is not accuracy evidence |
| SUS >=70 | PR-19 actual consented UX study if required, with participant count and calculation; no fabricated questionnaire responses |
| No crash during a 30-minute test session | PR-19 EMU-026 timed native session and crash/log evidence; PR-21 relevant final smoke/regression |
| Query latency <1 second on a declared corpus | PR-12/19 actual native measurements, dataset/device and distribution recorded; distinct from time-to-find |
| Coverage >=70% only if course/team explicitly requires it | PR-02 reporting support when justified, PR-19 real coverage and meaningful test review; no coverage-only tests |
| T23–T25 local model/files/subjects/Gallery | PR-05/06/08/09 |
| T26–T27 native OCR proof/benchmark/errors and Camera | PR-03/04/10/11/16 |
| T28–T30 Search/Browse/Preview/integration | PR-08/12/14/19 |
| T31–T34 data integration, approved instrumentation and hardening | PR-07 foundation; instrument/reuse in feature PRs; PR-18 technical verification; PR-19 actual usage/reliability analysis. H-MONITOR scope is resolved |
| T35–T36 Unit/Integration/end-to-end evidence | PR-02 onward continuously; PR-19/20 consolidate results, without requiring another UI automation framework |
| T37 APK; T38 reproducible Wiki/test/benchmark/demo evidence | PR-20/21 prepare results and handoff links; a maintainer updates the course Wiki only through a separately authorized action |

The Wiki treats backend work as deferred unless approved; the current task and
architecture require one bounded online integration. PR-17 therefore plans only
the approved public Subject import, with H-CATALOG review, not the old backend/
OAuth roadmap. Features.txt expands the minimal Wiki with batch and detailed UX;
H-SCOPE must confirm those additions before their PRs. The prior student role
table is historical allocation, not evidence of current ownership or completed work.

## 6. Agent Skill Orchestration Strategy

Read [AGENTS.md](../AGENTS.md), classify the PR, inspect relevant source, then load
only matching skills and references. Ordered lists in each PR specify activation;
testing can inform Design and run iteratively during Coding. The registry below
defines responsibilities once rather than duplicating SKILL.md instructions.

| Exact skill | Canonical local path | Responsibility when assigned |
| --- | --- | --- |
| spec-to-architecture | [.agents/skills/spec-to-architecture/SKILL.md](../.agents/skills/spec-to-architecture/SKILL.md) | Requirements/contracts, scope/dependency analysis, architecture traceability and blocking decisions |
| domain-layer | [.agents/skills/domain-layer/SKILL.md](../.agents/skills/domain-layer/SKILL.md) | Pure rules/use cases/ports and unit-test boundaries |
| data-layer | [.agents/skills/data-layer/SKILL.md](../.agents/skills/data-layer/SKILL.md) | SQLite/files/native/HTTP adapters, mapping, transactions and error translation |
| presentation-layer | [.agents/skills/presentation-layer/SKILL.md](../.agents/skills/presentation-layer/SKILL.md) | Native screens/state/accessibility and injected behavior |
| layered-testing | [.agents/skills/layered-testing/SKILL.md](../.agents/skills/layered-testing/SKILL.md) | Unit/Data/component/cross-layer scenarios, deterministic execution and honest evidence |
| figma-to-react-native | [.agents/skills/figma-to-react-native/SKILL.md](../.agents/skills/figma-to-react-native/SKILL.md) | Exact node/context/assets/tokens, native mapping and screenshot comparison |
| expo-overview | [.agents/skills/expo-overview/SKILL.md](../.agents/skills/expo-overview/SKILL.md) | SDK/CNG/tooling entry guidance before applicable Expo leaf |
| expo-native-ui | [.agents/skills/expo-native-ui/SKILL.md](../.agents/skills/expo-native-ui/SKILL.md) | Native UI, safe areas, camera/media/storage references; project architecture wins |
| expo-design-system | [.agents/skills/expo-design-system/SKILL.md](../.agents/skills/expo-design-system/SKILL.md) | One shared token system and small reusable components |
| expo-router | [.agents/skills/expo-router/SKILL.md](../.agents/skills/expo-router/SKILL.md) | Approved Router adoption, thin routes/history/layout integration |
| expo-data-fetching | [.agents/skills/expo-data-fetching/SKILL.md](../.agents/skills/expo-data-fetching/SKILL.md) | Catalog request/cancellation/error/config behavior in Data, not screen fetch examples |
| react-native-testing | [.agents/skills/react-native-testing/SKILL.md](../.agents/skills/react-native-testing/SKILL.md) | Version-matched RNTL component interactions/assertions |
| react-native-best-practices | [.agents/skills/react-native-best-practices/SKILL.md](../.agents/skills/react-native-best-practices/SKILL.md) | Measured native memory/performance/latency and release-size investigations |

For the monitoring amendment, consult spec-to-architecture, domain-layer,
data-layer, presentation-layer, layered-testing and expo-overview, plus actual
SDK documentation. Other previously consulted UI/Figma skills remain assigned
only to their existing UI PRs. No Sentry skill/provider is installed again.
The available host sentry-cli skill was additionally consulted for a read-only
account-access probe; it is optional host tooling, not a repository dependency.
The probe failed with Not authenticated and EPERM at its user-level CLI database.
No current account features/quotas/query permissions or dashboard results were read;
no login/config repair, feedback submission or Sentry mutation was performed.

`expo-project-structure` and `upgrading-react-native` are installed but not required
for this roadmap: preserve the approved feature layout and SDK. Uninstalled Expo
module/UI/device skills are not assumed available. Official module documentation
can support PR-04, without installing more skills. The host `android-cli` skill was
consulted for ADB/layout/screenshot/journey guidance; it is optional host tooling,
not a new global/project installation or portable dependency. User restrictions
override its generic installer advice. Use existing ADB directly when appropriate.

Verification roles: author implements/runs checks, module reviewer checks contracts
and integration, design reviewer compares UI, native verifier owns real device/
model evidence, maintainer inspects CI/signing/release. Roles are **unassigned**;
no student contributions/approvals are fabricated. Significant AI work updates
AI_ASSISTANCE.md during future authorized implementation PRs. This planning task
records Codex L3 authorship here. The monitoring amendment also records authorship
in the two authorized architecture/monitoring documents; AI_ASSISTANCE.md remains
unchanged because this task authorizes only these three documentation paths.

## 7. Mandatory Development Workflow

| Stage | Entry criteria | Required work | Exit criteria |
| --- | --- | --- | --- |
| Design | Approved task scope, prerequisites available, current base inspected | Read requirements/A§/skills/code/Figma, define contracts/data flow and test matrix, resolve blocking assumptions | Scoped plan/acceptance/tests agreed; significant decisions approved; trivial edits need no extra architecture document |
| Coding | Design exit met | Implement only scope with manual DI/public boundaries, preserve existing behavior | Coherent runnable capability, no placeholders/empty handlers or unrelated refactoring; diff review complete |
| Test | Testable code/increment available | Write and execute applicable unit/component/Data/integration/native tests, negative/boundary/regression cases | Tests executed with meaningful assertions and substitutions documented; failures repaired, not suppressed |
| Verify | Relevant tests pass | Run applicable quality/native/emulator/visual/privacy/acceptance gates | Actual evidence for all mandatory checks; Failed/Blocked mandatory checks prevent readiness |
| PR | Applicable local gates satisfied | Open scoped PR with evidence/dependencies/disclosure; inspect matching GitHub Actions | Required CI passes, reviewer checklist complete and human approval obtained before merge; no auto-merge |

Verification result vocabulary: **Passed, Failed, Blocked, Not Applicable**. Stage
trackers start Not Started; planned tests/CI/gates start Not Run. A skipped/unexecuted
check is not Passed. Explain each Not Applicable (for example documentation-only
path filtering), and record Blocked with command, cause and remaining action.
Failed verification returns to Coding/Test. A draft PR can explain a blocker, but
must not be labelled Ready for Review/merge-ready until mandatory gates pass.

Shared PR body: scope/motivation, F/US requirements, A§ references, modules/files,
tests and actual commands/results, screenshots/device/API/build/engine information,
limitations, dependency PR links, AI disclosure and reviewer checklist. Keep secret
values and document payloads out of evidence. Human review is required; this plan
does not authorize opening, merging or deploying anything now.

## 8. PR Decomposition Strategy

Use focused foundation/capability PRs only where they unblock multiple vertical
slices. Subjects, Gallery, Camera, Search, management, Preview, batch and catalog
each include their necessary Presentation/Domain/Data changes together. Avoid a
whole-app Domain PR followed by whole-app Data/UI PRs. Testing is continuous;
PR-19/20 consolidate cross-feature and compatibility evidence, not the first tests.

PR-01 verifies existing setup; it is not a duplicate Expo/Sentry/CI installation.
PR-04 is an early mergeable native capability/spike with a verified adapter and
tests, not an unverified package landed on main. PR-05/06 split platform persistence
from business transaction semantics to keep reviews manageable. New public API
methods are exposed only when backed by real implementations; no failing stubs.

Temporary native probes stay in the isolated development verification target;
production entry cannot import them. Before PR-16 the normal app may honestly show
OCR unavailable/pending while preserving stored images. It cannot silently select
Fake as the production fallback, and is not yet a complete submission APK.

## 9. Complete PR Inventory

| PR | Type | Capability | Hard prerequisites |
| --- | --- | --- | --- |
| PR-01 | Infrastructure | Locked dependencies and existing baseline verification | H-BASE |
| PR-02 | Infrastructure | Real deterministic tests/import boundary checks | PR-01 |
| PR-03 | Core | OcrEngine/Fake fixtures and approved isolated verification target | PR-02, H-TEST |
| PR-04 | Integration | Early bundled native OCR proof and adapter | PR-03, PR-05, H-NATIVE |
| PR-05 | Infrastructure | SQLite/migrations/private file capability | PR-02, PR-03 |
| PR-06 | Core | Atomic Library save/receipts/read model | PR-05, H-DATA |
| PR-07 | Infrastructure | Shell/manual DI/Router/tokens + typed monitoring foundation | PR-06 |
| PR-08 | Feature | Subject CRUD/browse/counts/Uncategorized | PR-07, H-DATA |
| PR-09 | Feature | Single Gallery -> Save -> Library/basic Preview | PR-08 |
| PR-10 | Feature | Camera and full review transformations | PR-09 |
| PR-11 | Core | Persistent OCR lifecycle using injected engine | PR-09 |
| PR-12 | Feature | Local title/OCR global/scoped search/filters | PR-11, H-SEARCH |
| PR-13 | Feature | Metadata editing and consistent deletion | PR-11 |
| PR-14 | Feature | Zoom/copy/expansion/return-context completion | PR-12 |
| PR-15 | Feature | Ordered batch/partial retry/recovery | PR-13, PR-14, H-SCOPE |
| PR-16 | Integration | Production adapter wiring and quality/offline evaluation | PR-04, PR-14 |
| PR-17 | Feature | Real backend subject catalog/local import | PR-08, H-CATALOG |
| PR-18 | Integration | Actual SDK success/failure delivery, metrics/queries/dashboard/privacy/limits | PR-15, PR-16, PR-17; H-MONITOR scope approved |
| PR-19 | Testing | Complete API34 regression + >=5 external-participant actual usage evaluation | PR-10, PR-18 |
| PR-20 | Testing | API33 production-candidate/recovery verification | PR-19, confirmed API33 environment |
| PR-21 | Release | Signed standalone production APK/handoff | PR-20, H-RELEASE |

Counts: **Infrastructure 4; Core 3; Feature 8; Integration 3; Testing 2; Release 1**.
PR numbering identifies work packages, not a claim that numeric merge order is valid.

## 10. PR Dependency Graph

Arrows mean must be merged/provided before the dependent PR can merge. Human
decision/environment gates are listed in inventory and risk register rather than
hidden as fake implementation PRs.

```mermaid
flowchart LR
    P01[PR-01 Baseline] --> P02[PR-02 Tests]
    P02 --> P03[PR-03 OCR contract and Fake]
    P02 --> P05[PR-05 Local platform storage]
    P03 --> P05
    P03 --> P04[PR-04 Native OCR spike]
    P05 --> P04
    P05 --> P06[PR-06 Library transactions]
    P06 --> P07[PR-07 Shell and telemetry foundation]
    P07 --> P08[PR-08 Subjects]
    P08 --> P09[PR-09 Gallery vertical slice]
    P09 --> P10[PR-10 Camera]
    P09 --> P11[PR-11 OCR lifecycle]
    P11 --> P12[PR-12 Search]
    P11 --> P13[PR-13 Document management]
    P12 --> P14[PR-14 Preview and context]
    P13 --> P15[PR-15 Batch]
    P14 --> P15
    P04 --> P16[PR-16 Production OCR]
    P14 --> P16
    P08 --> P17[PR-17 Catalog]
    P15 --> P18[PR-18 SDK delivery queries privacy]
    P16 --> P18
    P17 --> P18
    P10 --> P19[PR-19 API34 and participant evaluation]
    P18 --> P19
    P19 --> P20[PR-20 API33 acceptance]
    P20 --> P21[PR-21 Standalone production APK]
```

## 11. Critical Path and Merge Order

One structural critical chain (longest prerequisite chain, not a time estimate):
**01 -> 02 -> 03 -> 05 -> 06 -> 07 -> 08 -> 09 -> 11 -> 12 -> 14 -> 16 -> 18 ->
19 -> 20 -> 21**. Batch (15), catalog (17), camera (10), native spike (04), missing
credentials, account/query/privacy readiness, >=5 external participants and API33
access can become the actual schedule bottleneck. PR-07 already precedes every
instrumented feature transitively; no new graph edge or PR is required. Recompute
critical timing after team estimates; no unsupported fixed duration is promised.

Recommended merge order: **01, 02, 03, 05, 04, 06, 07, 08, 09, 10, 11, 12, 13,
14, 15, 16, 17, 18, 19, 20, 21**. Independent ready PRs may merge earlier when
their prerequisites are satisfied; for example 17 can merge after 08, and 13 can
merge independently of 12. Development with approved contract fakes can begin
before dependencies merge, but dependent PRs must rebase/retest and merge after
their providers. Do not merge a stacked PR with missing runtime dependencies.

| Milestone | Earliest PR / meaning |
| --- | --- |
| Runnable installed scaffold / first emulator app check | PR-01, Gate A0; source existence alone is not this milestone |
| Fake engine introduction | PR-03 unit/integration fixtures and isolated debug composition |
| First meaningful native platform persistence verification | PR-05 probes; durable document persistence Gate B completes PR-06 |
| Complete application-foundation navigation Gate A | PR-07; baseline PR-01 has no navigation |
| First user-facing complete document save/browse/basic-preview path | PR-09 with Gallery/subject metadata; Camera joins PR-10 |
| Fake processing/persistence/retry | PR-11, Gate D partial |
| Complete Fake OCR + Search + Preview workflow | PR-12, Gate D; before all advanced preview/management polish |
| Native production engine proof | PR-04 early; not yet full integrated workflow |
| Integrated production OCR | PR-16, Gate E; accuracy evidence separate from deterministic functional tests |
| Complete approved MVP / API34 | PR-19, Gate F |
| Android13 runtime candidate | PR-20, conditional on real API33 environment |
| Exact signed standalone final APK | PR-21, Gate G on both API34/API33 |

Monitoring milestones: typed/Noop/Fake/Sentry foundation PR-07; authoritative
events delivered with PR-09/11/12/17 (reused/verified by 10/15/16); actual SDK/
dashboard/query proof PR-18; real >=5 external-participant evaluation PR-19;
production configuration and evaluation evidence review PR-21. Native spike
PR-04 remains independent and never sends test traffic to evaluation.

## 12. Parallel Development Opportunities

| Work streams | Safe development overlap | Merge/conflict control |
| --- | --- | --- |
| Native OCR 04 and Library 06/shell 07 | After 03/05 freeze image/engine/work contracts; native adapter does not own Library tables | One maintainer serializes package-lock/app config/Metro changes; merge native dependencies once |
| Camera 10 and OCR lifecycle 11 | Both consume stable Capture/Library APIs after 09 | Keep native acquisition UI and headless worker changes separate; coordinate createModules imports |
| Search 12 and management 13 | Shared query/transaction contracts after 11 | Library projection/migration edits need a single owner and rebase; rerun metadata/delete/search regression |
| Catalog 17 and local features after 08 | Public subject import/duplicate policy independent of OCR/network-free documents | Coordinate subject public API and new route registration, not deep imports |
| Batch 15 and production integration 16 | After 14, batch reuses the common save/worker pipeline; native adapter independent | Avoid competing edits in capture session/composition/config and shared fixtures |
| Verification design/fixtures | QA can prepare cases and licensed fixtures while features are built | Execution waits for actual capabilities; no early Passed status |

Do not introduce parallel agents automatically. Team developers can take these
tracks after review. Architectural contracts, DB migration numbers, public index
exports, composition, package-lock and routes are deliberate coordination points.

## 13. Detailed Implementation Plan for Every PR

Each block instantiates the common workflow; Q/U/I/P/ALL/ARCH and build modes are
defined in §14/15/27. Existing vs proposed commands are distinguished there.
Acceptance IDs are stable for traceability. No implementation activity has started.
Monitoring additions use new .4/.5 criteria while retaining existing IDs. Read
monitoring.md alongside the affected A§20 sections; all listed implementation,
delivery and participant activities remain Not Started / Not Run.

### PR-01: Resolve the lockfile and verify the existing Expo, Sentry and Android baseline

**Branch:** `mobile/verify-mobile-baseline`  
**Type:** Infrastructure  
**Status:** Merged as PR#5 (2026-12-13); follow-up PR#6 is open for human review at 5f3803d on the same branch. Hosted workflow_dispatch run49056314194 Passed on that exact head (8m37s), including universal APK build/inspection/cleanup. Local application gates Passed. First run's sdkmanager failure remains recorded.  
**Objective:** Make the existing scaffold reproducibly installable/buildable and establish the first real application evidence without reinitializing Expo or reinstalling Sentry unnecessarily.

**Requirements:** Foundation, A§2/19/20; Android standalone prerequisite; existing SDK/Sentry/CI verification.  
**Architecture references:** A§2.2, 8.2, 19.4, 20.  
**Dependencies:** None beyond approved base and decisions.  
**Parallelization:** No implementation merge before H-BASE and this baseline. Later risk/test work can be designed against inspected contracts.  
**Required skills / activation order:** `spec-to-architecture` -> `expo-overview` -> `layered-testing`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Resolve a genuine npm lockfile, SDK-compatible dependency/toolchain issues and existing baseline startup/build checks. Reuse existing CI/Metro/plugin/APK profiles.  
**Out of scope:** New features, navigation, new workflows, analytics, broad dependency upgrades or native SDK downgrades.  
**Expected files and modules:** package-lock.json; package.json only for necessary compatible corrections; README.md/AI_ASSISTANCE.md evidence and prerequisite instructions. Existing Sentry/config files change only for a demonstrated blocking defect.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Recheck latest default branch includes the already-authored instructions/architecture/path-filter workflow. Resolve missing registry permissions without exposing credentials.
- Inspect resolved Expo template JDK/Gradle/AGP requirements. Local default Java 24 and installed build-tools 36 differ from CI Java 17/build-tools 37; choose a supported per-session JDK and install only missing SDK package(s) later if necessary.
- Define no-DSN startup and one baseline release-build acceptance. Transport credentials are a separately tracked PR-18/release requirement, not invented here.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Generate package-lock.json through npm/Expo-compatible dependency resolution, then prove a clean npm ci; do not hand-write a lockfile.
2. Correct only demonstrated baseline defects; document local JDK selection and actual resolved tool versions. Keep signing secrets out of source.
3. Preserve Sentry privacy defaults, conditional DSN, upload suppression, existing CI cache/cleanup and package identity.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | No new framework here. Existing config parsing/Expo compatibility and meaningful regression checks for any actual fix; defer configured Jest suites to PR-02. |
| Data / cross-layer integration | Real dependency install/config/Prebuild/Gradle baseline; no success inferred from a transpile-only check. |
| Presentation / regression | EMU-001 verifies actual rendered scaffold, empty-DSN startup and absence of crashes; no functional navigation exists yet. |
| Native boundary | Fresh native build once; inspect APK minimum/target/signature/embedded JS and install on the existing API34 emulator. |

Commands: Q0 and B0 (§14/27); npm install only for initial resolution, then npm ci --include=dev. No nonexistent test command is required before PR-02.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: B0: rebuild/install because no verified binary exists.
- Device scenarios: EMU-001; Gate A0 partial
- Evidence: Actual lockfile/install/check logs, resolved JDK/SDK/Gradle versions, baseline APK SHA/metadata, install/launch screenshot and filtered crash check.
- Blocking conditions: H-BASE, registry access, unsupported resolved toolchain, failed type/lint/Doctor/build or inaccessible emulator. Optional DSN transport remains explicitly pending for PR-18.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `chore(mobile): verify locked Expo and Android baseline`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [x] AC-01.1: A real lockfile is committed and clean npm ci succeeds. Committed a0e6c62 in merged PR#5; clean install Passed locally (579 packages) and in the hosted run.
- [x] AC-01.2: Existing TS/lint/Doctor/config and baseline standalone build checks have actual results and required ones pass. Doctor20/20, JDK17 native release build exit0 (11m29s); see baseline-verification.md.
- [x] AC-01.3: The empty-DSN scaffold installs/launches on API34; evidence does not claim feature or API33 verification. EMU-001 Passed; exact APK SHA and screenshot recorded.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Legacy README evidence is stale and cached main is not remote truth; default Java may not match generated Gradle. Author/maintainer owns baseline evidence.

**Capabilities unlocked:** PR-02 and meaningful application verification; Gate A0 only.

### PR-02: Configure deterministic tests and architecture boundary checks

**Branch:** `mobile/setup-mobile-tests`  
**Type:** Infrastructure  
**Status:** Ready for Review as PR#7 at 97c82ff; local28 tests/typecheck/lint/Expo/Doctor Passed and hosted Android CI49059182542 Passed (2026-12-13). Human review/merge not inferred.  
**Objective:** Provide one compatible test stack and enforceable architecture rules before feature implementation.

**Requirements:** Testing foundation; A§19; regression protection for existing Sentry/privacy defaults.  
**Architecture references:** A§6, 19, 20.  
**Dependencies:** PR-01.  
**Parallelization:** Native/feature test design can proceed, but dependent executable tests wait for this merge.  
**Required skills / activation order:** `spec-to-architecture` -> `layered-testing` -> `react-native-testing` -> `expo-overview`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Compatible Jest/jest-expo/RNTL and necessary transforms, deterministic test helpers, test:ci and architecture-boundary check scripts. Test meaningful existing DSN/privacy behavior rather than placeholders.  
**Out of scope:** New testing framework families, coverage-only tests, production monitoring events, feature code and workflow changes.  
**Expected files and modules:** package.json/package-lock.json; jest.config.js and narrowly required Babel/test setup; __tests__/unit/sentry-privacy.test.ts; scripts/check-architecture.mjs; test-support/testing/; AI_ASSISTANCE.md.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Match the installed React 19.3/Expo58/RNTL renderer and async APIs; inspect actual package compatibility before pinning.
- Define scripts U/I/P/ALL and ARCH (§14), with no --passWithNoTests masking. Unavailable groups are Not Applicable until substantive tests exist.
- Specify prohibited Domain/deep/circular/Core-to-feature imports and verify the checker using controlled invalid graphs.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Configure a single maintainable Jest setup; use Expo-specific setup only where needed. Add deterministic clocks/IDs/deferred-Promise helpers.
2. Add real tests around conditional SDK initialization and content-scrubbing callbacks with mocked Sentry transport; tests never contact a live project.
3. Implement import-boundary/cycle checks with clear paths and diagnostics; reuse existing lint configuration, without a lint overhaul.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Existing privacy/DSN invariants, checker rejects violations/cycles and accepts allowed type-only public imports. |
| Data / cross-layer integration | Test config can run real suites non-interactively and exits nonzero on deliberately failing fixture assertions; no backend/native proof. |
| Presentation / regression | Version-matched renderer setup verified with meaningful existing entry behavior when practical; no placeholder UI suite merely to populate a group. |
| Native boundary | Conditional smoke only if Babel/module resolution/runtime dependencies can change app startup. |

Commands: Q0 + ALL + ARCH; U/P only for actual suites. CI already discovers test:ci, so do not edit workflow YAML.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Conditional.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Reuse PR-01 binary for unaffected runtime. Rebuild only if actual native/runtime configuration changes.
- Device scenarios: Repeat EMU-001 if runtime startup/bundle resolution changed; otherwise explain Not Applicable for test-only changes.
- Evidence: Installed compatible versions, non-interactive command results, intentional failure propagation/checker fixtures and justified emulator classification.
- Blocking conditions: Incompatible Expo/React renderer or a test script that silently skips failures. No ready status until actual suites and check behavior work.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `test(mobile): configure deterministic tests and architecture checks`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-02.1: test:ci executes substantive tests and fails on real assertion failures.
- [ ] AC-02.2: Import/cycle checks enforce A§6 without importing native modules into Domain.
- [ ] AC-02.3: No production Sentry event or runtime testing claim is produced by mocks.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** RNTL v13/v14 APIs differ; global test mocks can hide native integration gaps. Test owner/reviewer must disclose boundaries.

**Capabilities unlocked:** PR-03/05 and all later testable feature slices.

### PR-03: Define OCR contracts, FakeOcrEngine and the isolated verification composition

**Branch:** `mobile/ocr-contract-and-fakes`  
**Type:** Core  
**Status:** In Review; PR#8 commit4d70f25 opened; local69 tests/Q/ARCH/guards and EMU-002 API34 offline Passed; hosted CI49064558507 Passed; human review pending (2026-12-13).  
**Objective:** Unblock OCR/business development with a pure engine contract, deterministic Fake and a strictly isolated native verification composition.

**Requirements:** F2.1/F2.2 testability, A§11/19; Gate D prerequisite.  
**Architecture references:** A§6-9, 11.1/11.4, 19.  
**Dependencies:** PR-02.  
**Parallelization:** After public image/work contracts freeze, native PR-04 and storage PR-05 can develop independently; merge dependencies still apply.  
**Required skills / activation order:** `spec-to-architecture` -> `domain-layer` -> `layered-testing` -> `expo-overview`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** OcrEngine/claim/result/public value contracts, FakeOcrEngine and deterministic fixtures; minimal approved debug-only verification entry for later native probes and same-app Gate D.  
**Out of scope:** Production recognition, application feature screens, persistent OCR implementation, generic scenario/plugin framework or a production engine toggle.  
**Expected files and modules:** src/core/contracts/{images,result,clock,ids}.ts as needed; src/features/ocr/domain/OcrEngine.ts and pure ProcessOcr operation backed by contract tests; Library public OcrWorkPort contract; test-support/ocr/FakeOcrEngine.ts; test-support/native/entry.tsx; scripts/build-verification.mjs and targeted build config (§15).  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Resolve H-TEST before adding the verification target. Preserve A§11 text-only contract, empty/failure/cancellation semantics and immutable image references.
- Define stable fixture IDs and explicit completion controls: success, empty, failure, delay, fail-then-success, multiple claims; no clocks/sleeps/network required.
- Review separate entry/import graph, proposed .test application ID/name, debug-only eligibility and production guard. Do not invent unsupported Expo configuration fields.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Implement only necessary pure types and tested processing behavior; consumer-owned contracts use Library public exports, not private Data imports.
2. Implement Fake with injected deferred controls/clock and predictable per-attempt outcomes, reused in automated tests.
3. Add the narrow verification build helper/entry using locked SDK-supported custom entry mechanics in an isolated build workspace. Production main stays index.ts and never imports test-support; no automatic Fake fallback.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | OcrEngine contract suite for success/no-text/failure, controlled delay/cancellation, retry sequence and multiple documents; invalid image/claim values. |
| Data / cross-layer integration | Fake + in-memory work-store contract fixture proves deterministic processing and stale-attempt handling without native/Google/network. |
| Presentation / regression | Verification host has an unmistakable test label and safe scenario/result display only; it is not a substitute MVP UI or a new design system. |
| Native boundary | Verify separate debug target startup/identity and engine guard on API34, without real OCR initialization. |

Commands: Q + U + I + ARCH; VBUILD (§15) after helper exists; production guard tests reject Fake/test-support selection.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: One isolated verification debug APK; reuse after this when native dependency fingerprint is unchanged.
- Device scenarios: EMU-002; Gate D preparation only, not a complete document flow.
- Evidence: Contract test output, host APK metadata/.test identity, explicit entry selection and proof production dependency graph excludes Fake. H-TEST approval recorded.
- Blocking conditions: Unapproved test configuration or inability to isolate production/test entry. Keep Fake tests, but do not claim device Gate D until an approved mechanism exists.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): add replaceable OCR contract and deterministic test engine`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-03.1: The Fake runs without native initialization, Internet, Google services or credentials.
- [ ] AC-03.2: Outcomes/timing are explicitly controlled and reproducible; no arbitrary sleep-based tests.
- [ ] AC-03.3: The verification build is distinct and production cannot choose/import Fake through a public runtime flag.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Architecture has no existing QA profile; this is a review-gated test composition, not implicit permission for a second app architecture. Test/native maintainer owns separation evidence.

**Capabilities unlocked:** Early native/storage probes and independent OCR lifecycle/Search development.

### PR-04: Prove the bundled native OCR adapter on the existing emulator

**Branch:** `mobile/spike-native-ocr`  
**Type:** Integration  
**Status:** Not Started  
**Objective:** Resolve native OCR compatibility risk before dependent UI work can hide it.

**Requirements:** F2/US-03, R1/R6, S-NATIVE-OCR; early native proof, not complete OCR workflow.  
**Architecture references:** A§11.2/11.3/11.5, 19.4.  
**Dependencies:** PR-03, PR-05.  
**Parallelization:** Develop alongside Library PR-06/shell PR-07 after 03/05; do not block their fake-driven work.  
**Required skills / activation order:** `spec-to-architecture` -> `expo-overview` -> `data-layer` -> `layered-testing` -> `react-native-best-practices`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Exact release inspection, bundled Latin ML Kit adapter and narrow native contract probes on API34; local Expo Module fallback only if needed and approved.  
**Out of scope:** A second OCR workflow, cloud OCR, unbundled first-use downloads, automatic classification and SDK downgrades.  
**Expected files and modules:** src/features/ocr/data/GoogleMlKitOcrEngine.ts; exact package/lock/native plugin additions when necessary; optional modules/scanner-ocr/ fallback; test-support/native/ocr-probes.ts; docs/verification/native-ocr.md; AI_ASSISTANCE.md.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Inspect the exact wrapper source/release/license/native model artifact and Expo58/RN0.88 New Architecture compatibility, not only peer ranges.
- Use architecture's bundled Latin decision; evaluate Infinite Red first and local Expo Module fallback. Approve H-NATIVE after evidence, not before assuming success.
- Define upright file input, empty/error/cancellation/disposal tests, native size/memory measurements and fixture licensing.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Implement adapter behind OcrEngine and inject its scoped file resolver; no Library Domain or screen imports of ML Kit.
2. Pin the verified native dependency/model and reproducible CNG/plugin/module configuration; do not hand-edit ignored native output.
3. Exercise the adapter through the isolated verification target with real still images. Normal app composition is not switched to production recognition until PR-16.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Mapper/error/provenance and adapter boundaries with native doubles; no unsupported confidence/box fields required. |
| Data / cross-layer integration | Same engine contract suite against native probe results plus URI/orientation/close/repeated-call behavior. |
| Presentation / regression | No new product UI. Verification host shows fixture/result metadata only, not real user content in logs. |
| Native boundary | Real API34 first-launch airplane recognition, English/Vietnamese fixtures, no-text and bad input, repeated calls and release packaging. API33 still separately pending. |

Commands: Q + U + I + ARCH + native rebuild B1; VBUILD/native probe; inspect resolved Gradle/model/minSdk/ABI and APK delta.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Rebuild/reinstall both verification binary and normal build for native dependency compatibility; one remote CI build.
- Device scenarios: EMU-003; Gate E early component proof only.
- Evidence: Exact package/native versions, actual Gradle build and API34 model-offline output, engine descriptor, APK size/ABI/resource results; no accuracy target claim from a few fixtures.
- Blocking conditions: Wrapper fails compilation/initialization, needs an initial model download, incompatible minSdk, resource leaks or no approved fallback. Do not merge an unverified broken package.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): verify bundled native OCR adapter`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-04.1: A locked bundled Latin adapter compiles with the selected SDK/New Architecture and honors OcrEngine semantics.
- [ ] AC-04.2: Fresh offline recognition succeeds on API34 without model download; errors/empty/disposal are verified.
- [ ] AC-04.3: Compatibility report clearly leaves API33 and full >=30-image evaluation pending.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Published wrapper may lag SDK58; memory/URI/ABI failures are high impact. Native verifier and reviewer own direct evidence.

**Capabilities unlocked:** Production adapter capability for PR-16; removes early native uncertainty without gating fake-driven features.

### PR-05: Establish SQLite migrations and app-private image storage

**Branch:** `mobile/local-storage-foundation`  
**Type:** Infrastructure  
**Status:** In Review; PR#9 commit31e0869 opened; 87 host tests/Q/ARCH and API34 fresh DB/storage8/8/restart3/3 Passed; CI49083835030 running; human review pending (2026-12-13).  
**Objective:** Provide verified native local storage primitives and non-destructive migration behavior.

**Requirements:** F1/F2/F4 persistence foundation; S-LOCAL-DATA, A§10.  
**Architecture references:** A§8-10, 19.2/19.4, 20.1.  
**Dependencies:** PR-02, PR-03.  
**Parallelization:** Freeze image/file/DB contracts with 03; 04 can prepare its adapter while storage is built, and runs once this merges.  
**Required skills / activation order:** `spec-to-architecture` -> `domain-layer` -> `data-layer` -> `expo-overview` -> `expo-native-ui` -> `layered-testing`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** SQLite opening/transactions/migration registry, current Library schema/FTS capability, private draft/permanent image operations, safe generated paths and cleanup primitives.  
**Out of scope:** Full business Save/UI, subject forms, a global store/ORM, automatic sync and unrelated dependencies.  
**Expected files and modules:** src/core/infrastructure/database/{openDatabase,WriteCoordinator}.ts and migrations/001-library.ts; core file adapter and Library ImageStore port; compatible expo-sqlite/expo-file-system packages/lock/plugin only if needed; native storage probes.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Confirm A§10 schemas, ownership, FTS5 availability, WAL/foreign keys, exclusive transaction handles and migration backup/rollback behavior.
- Define image staging/finalization/lease/known-root GC contracts; review permanent vs cache paths and orientation/format expectations.
- Resolve H-DATA at the contract level and agree migration numbering with future capture batch work. Decide private-data backup exclusions before real data tests.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Implement DB initialization/migrations and serialized writes with bound statements; no native file/HTTP await inside SQL transaction.
2. Implement private immutable image/draft key resolution and bounded file operations; do not store gallery URIs as permanent references.
3. Add native verification probes using controlled fixture roots for DB/FTS/files/restart/migration. No general debug database UI or test endpoint in production.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Path validation, generated keys, SQL mapping/error categories, migration ordering, file copy/finalize/cleanup failure with deterministic doubles. |
| Data / cross-layer integration | Real SQL constraints/FTS/rollback on supported host test boundary; explicitly identify mocks versus actual Expo native probes. |
| Presentation / regression | No feature UI; startup/migration errors are exposed through safe results for later shell. |
| Native boundary | API34 real SQLite/FTS create/query, persistent private image copy, reopen/migration and missing/low-storage failure behavior in verification host. |

Commands: Q + U + I + ARCH + B1/VBUILD because SQLite/files are new native dependencies.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Rebuild once for added native packages; later compatible JS/repository changes reuse this binary.
- Device scenarios: EMU-004; Gate B platform prerequisites, not complete user document creation.
- Evidence: Real API34 DB/FTS/file/reopen results, schema versions, safe directory boundaries, rollback/failure logs without raw content.
- Blocking conditions: Native FTS unavailable, destructive migration behavior, temp-only image storage or unbounded unsafe cleanup.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): add SQLite and private image storage foundation`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-05.1: SQLite migrations initialize/upgrade without silently dropping the library and enforce expected constraints.
- [ ] AC-05.2: Persistent images survive restart and cleanup is scoped to known unreferenced app-owned paths.
- [ ] AC-05.3: Native FTS5 and file behavior are verified on API34; host mocks are not labelled device proof.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** SQLite/file systems cannot share ACID; native behavior and backup defaults need evidence. Data/native reviewer owns recovery checks.

**Capabilities unlocked:** PR-04 probes, PR-06 transactions and progressive Gate B.

### PR-06: Implement atomic Library save, receipts and local read contracts

**Branch:** `mobile/library-persistence-core`  
**Type:** Core  
**Status:** Not Started  
**Objective:** Implement the real durable document-save capability, query read model and retry integrity used by every acquisition path.

**Requirements:** F1.5, F2 pending persistence, F4/F5 read foundation; T-SAVE-01/T-LIB-01.  
**Architecture references:** A§6, 8-10, 12.1/12.2.  
**Dependencies:** PR-05.  
**Parallelization:** Work alongside 04 after shared contracts; shell/feature developers can use approved read models but merge afterward.  
**Required skills / activation order:** `spec-to-architecture` -> `domain-layer` -> `data-layer` -> `layered-testing`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Library entities/public API/factory; common SaveDocument, validated permanent-image protocol, pending OCR record, title projection, save receipts and bounded document plus read-only subject/count query operations needed by the shell; Subject mutations remain PR-08.  
**Out of scope:** Product screens, Subject CRUD UI, OCR recognition/retry worker, metadata/delete features and deep cross-feature imports.  
**Expected files and modules:** src/features/library/{index,module}.ts; domain models/ports/SaveDocument; data SQLite document/read/projection/receipt and image-store implementations; transaction tests/native probes.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Approve canonical save-input identity, UUID/imageRevision/revision/date/subject rules and typed errors from A§9/10.
- Specify same-ID concurrency, ambiguous acknowledgement recovery and file compensation; return success only after durable commit.
- Define query/subscription contracts and minimum methods actually implemented; no large repository of future stubs.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Implement save validation, immutable file promotion and atomic document+pending OCR+title index+receipt commit.
2. Enforce same-ID serialization/uniqueness and different-input Conflict; preserve existing files on retries.
3. Implement document reads/lists and read-only subject/count queries, plus after-commit hints; compose dependencies in the module factory and keep Domain native-free.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Business validation, missing/deleted subject, retry identity, nonblank titles, typed failures and save receipts with fake clock/IDs/files/repositories. |
| Data / cross-layer integration | Fault injection at each file/DB/acknowledgement boundary, rollback/index consistency, duplicate same-ID saves, missing file/read mapping and no duplicate records. |
| Presentation / regression | No user feature screen yet; native probe can invoke the public operation and report stored identity without a parallel business implementation. |
| Native boundary | API34 public Save -> close/reopen -> same image/metadata/title index; staged orphan and failed commit reconciliation on synthetic data. |

Commands: Q + U + I + ARCH; reuse compatible verification binary, rebuild only if native footprint changed.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: B2 reuse for JS-only repository changes, plus existing CI build for relevant mobile source.
- Device scenarios: EMU-005/006; Gate B completes for real public document persistence.
- Evidence: Save/reopen/receipt/index assertions, original image survival under failure, safe storage error evidence and no raw private payloads.
- Blocking conditions: False success before commit, silent data reset, overwritten permanent image, duplicate receipt or unreferenced-file deletion of active data.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): implement atomic local document persistence`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-06.1: Common save commits image, metadata, pending OCR, title index and receipt before success.
- [ ] AC-06.2: Same-ID retries are idempotent and failure recovery preserves drafts/originals.
- [ ] AC-06.3: Public queries return consistent document identities after real API34 restart.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** The hardest boundary is file promotion vs DB commit; fault injection must be meaningful. Library owner/reviewer owns transaction invariants.

**Capabilities unlocked:** PR-07/08/09 and all acquisition paths through the same durable save API.

### PR-07: Compose the application shell, navigation and monitoring foundation

**Branch:** `mobile/application-shell`  
**Type:** Infrastructure  
**Status:** Not Started  
**Objective:** Create the application shell and a minimal typed, privacy-safe monitoring foundation using the existing Sentry SDK.  

**Requirements:** F4.1/S01/S06/S08 foundation; Assignment 3 §4.3 MON-FOUNDATION/NOOP/ISOLATION/PRIVACY; H-MONITOR scope approved.  
**Architecture references:** A§6-8, 13, 18, 20.  
**Dependencies:** PR-06.  
**Parallelization:** Design tokens/routes can be prepared against stable contracts during 06; do not merge nonfunctional navigation before dependencies.  
**Required skills / activation order:** `spec-to-architecture` -> `domain-layer` -> `data-layer` -> `expo-overview` -> `expo-router` -> `figma-to-react-native` -> `expo-design-system` -> `presentation-layer` -> `layered-testing` -> `react-native-testing`. Domain skill reviews independence; Data owns SDK adapter; testing owns FakeTelemetry/Noop/privacy verification.  
**Scope:** Existing manual bootstrap/navigation/tokens scope plus typed TelemetryEvent/Telemetry, SentryTelemetry, NoopTelemetry, FakeTelemetry, monotonic clock port, immutable environment/consent selection and fail-isolated injection. No feature-wide instrumentation yet.  
**Out of scope:** Dummy feature buttons, new global DI/state/UI/analytics framework/provider, automatic taps/console/native logs, Replay/profiling, sessions, persistent telemetry queue or broad Sentry collection changes.  
**Expected files and modules:** Existing shell/routes/token files plus core/contracts/{telemetry,clock}.ts; core/infrastructure/monitoring/{SentryTelemetry,NoopTelemetry,validateTelemetryEvent}.ts; test-support/monitoring/FakeTelemetry.ts; bootstrap wiring/tests. Future narrow index.ts manual-Logs options only after resolved SDK/privacy gates; retain current SDK/plugin/Metro.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Read exact Figma Library/tabs/components/tokens and A§18; verify assets/fonts/licenses before using them.
- Define startup ready/error/retry, Strict Mode behavior, idempotent lifecycle/disposal, narrow screen bindings and route context IDs.
- Review single Router root registration while preserving existing conditional Sentry initialization/wrapping; no blanket redirect/auth gate.

- Monitoring design: Read monitoring.md §§2-5/7/9 before coding; verify PR-01's resolved SDK exports/options, define strict event/envelope validation and immutable runtime selection. Keep public feature contracts and Domain independent; no-DSN or failed telemetry cannot block startup. Account/delivery validation remains PR-18.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Wire only already implemented factories (Library and existing infrastructure) once, passing narrow dependencies. Add Capture/Search/Catalog factories only in their delivering PRs. Persist pending OCR without a runner until PR-11; its normal composition then reports an honest unavailable engine until PR-16, never a Fake fallback.
2. Implement real empty/error/loading/content shell and routes only for available capabilities; planned unavailable actions remain absent or clearly disabled with reason.
3. Adopt approved tokens/native primitives, safe areas/keyboard/accessibility and preserve no-DSN behavior.

4. Monitoring implementation: Implement only the typed foundation/adapters and mocked SDK tests; configure manual JS Logs with automatic console/native logs off only in approved modes, fail closed when privacy/account readiness is absent. Pass one safe port and monotonic adapter through explicit factories; Fake/automated modes cannot initialize Sentry even with inherited DSN.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Bootstrap start/retry/dispose and subscription lifetimes, failure cleanup, unavailable catalog/OCR isolation. |
| Data / cross-layer integration | Module graph/startup and real local library initialization; no double DB/runner/root under repeated mounts. |
| Presentation / regression | RNTL tabs/navigation/empty/error/retry and accessibility; Figma comparisons for shell only. No placeholder complete-feature assertions. |
| Native boundary | API34 launch/navigation/back/background-resume, no startup crash or duplicate initialization; empty DSN and existing Sentry behavior. |
| Application telemetry / evaluation | MON-FOUNDATION/NOOP/ISOLATION/PRIVACY: typed/range/enum validation, unknown-attribute rejection, exact fixed names, metadata scrubbing, no service locator, SDK throw/rejection isolation and no real network. Verify Domain cannot import Telemetry/Sentry application adapters. |

Commands: Q + U + I + P + ARCH; B1 for Router/native dependencies, then compatible dev-client reuse.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Rebuild/install for Router/native changes; no new emulator.
- Device scenarios: EMU-007 and EMU-001 regression; Gate A complete.
- Evidence: Native tab/stack screenshots, accessibility/safe-area/large-text results, bootstrap lifecycle and single-root/no-DSN evidence.
- Blocking conditions: Unapproved navigation adoption, duplicate root registration, new global service locator or startup blocked by network/DSN/OCR.
- Monitoring/evaluation gate: EMU-007 regression covers startup/navigation with absent DSN and failed telemetry; architecture/clock tests prove the foundation. No actual delivery claim from mocks; real success/failure receipt is PR-18. Unsupported resolved options block remote enablement, not offline startup.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): compose application shell and navigation`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Monitoring/evaluation reviewer evidence: Include the monitoring.md contract/config diff, exact resolved SDK/type evidence, FakeTelemetry/Noop/privacy results and explicit pending account/wire verification.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-07.1: The shell initializes one scoped application graph, exposes safe retry on critical startup failure and disposes subscriptions.
- [ ] AC-07.2: Three primary tabs/navigation render real available states and match approved native design adaptation.
- [ ] AC-07.3: No-DSN startup and API34 navigation pass without Fake in production; only the approved gated manual monitoring capability is added.

- [ ] AC-07.4: Typed injected Sentry/Noop/Fake telemetry and monotonic timing contracts pass privacy/failure-isolation tests; no-DSN, automated and Fake modes cannot send real events.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Entry conversion can break Sentry or root lifetime; shared config/lock changes conflict with native work. Shell/design reviewer coordinates.

**Capabilities unlocked:** Gate A and feature vertical slices; provider seams remain ready for future Auth without implementing it.

### PR-08: Deliver subject management and subject-scoped browsing

**Branch:** `mobile/subject-management`  
**Type:** Feature  
**Status:** Not Started  
**Objective:** Deliver real subject organization before documents are imported, using Library-owned transactions and reusable subject forms.

**Requirements:** F4.2/F4.3, US-05; S06/S07/M02; H-DATA.  
**Architecture references:** A§6/9/10/12/18.  
**Dependencies:** PR-07.  
**Parallelization:** Catalog PR-17 can develop after this; Gallery PR-09 consumes stable selector/create contracts.  
**Required skills / activation order:** `spec-to-architecture` -> `domain-layer` -> `data-layer` -> `figma-to-react-native` -> `presentation-layer` -> `layered-testing` -> `react-native-testing`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
Optional monitoring decision: subject.created is deferred by monitoring.md; no new Subject telemetry/SDK calls. Existing Subject tests remain unchanged.

**Scope:** Create/rename/delete Subject, blank/duplicate validation, Name/Created sort, derived counts, virtual Uncategorized and real empty subject-document browse.  
**Out of scope:** Remote cascade deletion, auto-classification/detection keywords, document ingestion and fictional seed subjects in production.  
**Expected files and modules:** Library SubjectRepository/use cases/SQLite adapter and transaction tests; SubjectsScreen/SubjectDocumentsScreen/SubjectEditor/SubjectCard; subjects routes and public API/UI exports.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Confirm non-destructive subject deletion and normalized-name policy; define duplicate/race handling and caller return value for future Save editor reuse.
- Read S06 428:7847, S07 428:7859 and M02 nodes in Features; inspect menu anchoring and dynamic sort/list context.
- Define SQL counts and null-subject query semantics, including subjects with zero documents and no deleting/renaming Uncategorized.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Implement subject operations inside Library with bound SQL and atomic document unassignment on delete; tests can seed documents through Library fixtures.
2. Build list/editor/confirmation UI with correct validation timing, retained drafts and Save/Cancel return context.
3. Wire real subject browse/count/sort queries and invalidation; do not introduce a nonworking Add Document CTA before PR-09.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Blank/duplicate/Unicode normalization, rename revision conflict, create/cancel, real vs virtual subject rules and safe errors. |
| Data / cross-layer integration | Create/rename/delete transactions, document unassignment/count consistency and OCR/image preservation with controlled saved-document fixtures. |
| Presentation / regression | Editor focus/error/duplicate/cancel, sort/menu target identity, empty/loading/error states and accessible confirmations. |
| Native boundary | API34 subject operations and persistence/reopen, duplicate-name behavior and seeded-document deletion/unassignment in verification target. |

Commands: Q + U + I + P + ARCH; B2 unless a justified native component changes the native fingerprint.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Reuse installed compatible development build for JS UI/Data changes; CI still builds the PR once.
- Device scenarios: EMU-008; Gate C subject prerequisites.
- Evidence: S06/S07/M02 screenshots, real SQL count/unassignment assertions, restart and context/menu evidence.
- Blocking conditions: Unresolved H-DATA, cascaded document loss, stale counts/incorrect target identity or unimplemented advertised actions.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): add local subject management and browsing`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-08.1: Subjects create/rename/delete persist and duplicate/blank validation matches approved rules.
- [ ] AC-08.2: Deleting a real subject atomically moves its documents to Uncategorized without deleting image/OCR.
- [ ] AC-08.3: Lists/counts/sorts and editor Save/Cancel return the right subject/caller context on API34.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Backend cascade semantics must not leak into local behavior; prototype menu anchoring is not trusted. Library/design reviewer checks target identity.

**Capabilities unlocked:** PR-09 metadata selection/create and independent catalog PR-17.

### PR-09: Deliver Gallery review, durable Save, Library and basic Preview

**Branch:** `mobile/gallery-document-slice`  
**Type:** Feature  
**Status:** Not Started  
**Objective:** Deliver the first complete user-facing local document vertical slice through Gallery.

**Requirements:** F1.1/F1.5, baseline F1.3, F4.1/F4.2, baseline F5.1; US-01/05/06; FLOW-02/04.  
**Architecture references:** A§9/10/12.2/13/18.  
**Dependencies:** PR-08.  
**Parallelization:** After this, Camera PR-10 and OCR lifecycle PR-11 can proceed independently.  
**Required skills / activation order:** `spec-to-architecture` -> `domain-layer` -> `data-layer` -> `expo-overview` -> `expo-native-ui` -> `figma-to-react-native` -> `presentation-layer` -> `layered-testing` -> `react-native-testing`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** System Gallery selection into private drafts, single-image review/change/cancel, title/subject/create-subject Save, real Library thumbnails/date grouping and readable basic Preview.  
**Out of scope:** Batch, advanced crop/rotate before PR-10, full Zoom/Copy before PR-14, network/Auth and fake OCR success in the normal app.  
**Expected files and modules:** Capture acquisition/DraftStore/PrepareDraft/SaveCapture/module/UI; Library list/detail hooks/screens/image loader; source/gallery/review/save/document routes; justified image-picker/asset dependencies and lockfile.   src/features/library/application/withSaveTelemetry.ts and module-factory wiring; MON-SAVE fixtures/tests.
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Read S01/S02/S04/S05/S09, M01 and create-from-Save M02. Approve system-picker adaptation and exact origin/back behavior.
- Freeze draft metadata/image identity and save-pending/error state; reject blank title only on Save, preserve entered title after subject creation.
- Specify no camera permission for Gallery, safe cancel, duplicate taps and missing/expired content URI handling.

- Monitoring design: Design MON-SAVE around the Library internal created/receipt_replayed/not_committed/unresolved acknowledgement; no pre-read newness guess. Use monitoring.md §4.1 source/error enums and exclude validation/cancellation/unknown commit outcomes.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Copy selected readable image into owned draft, show real reviewed content and Change photo; cancellation cleans only unsaved drafts.
2. Connect existing Library Save/Subject commands through injected public APIs; keep pending/failure draft and navigate directly to Preview only after success.
3. Render real Library/Subject lists and basic current-ID Preview with stored OCR status; hide not-yet-implemented optional actions rather than empty handlers.

4. Monitoring implementation: Add Library application/withSaveTelemetry.ts at the common authoritative operation boundary, injected by module.ts. Emit only newly committed success or conclusive accepted operational failure; keep the public DocumentCommands API and Domain code independent.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Capture state/cancel/origin/default subject/metadata rules and validation/save-error transitions with fake ports. |
| Data / cross-layer integration | Gallery adapter boundary -> private draft -> common Save -> list/detail queries; duplicate save/acknowledgement recovery and create-subject return. |
| Presentation / regression | Figma-mapped title/selector/errors/keyboard, loading/empty/error/content, wrong-photo/ID prevention and back to originating Library/Subject. |
| Native boundary | API34 system picker using controlled media fixtures, durable image Save and force-stop/reopen; no camera permission requirement; basic readable Preview. |
| Application telemetry / evaluation | FakeTelemetry MON-SAVE: correct camera/gallery source and safe error_code, no success before commit, one event for a new record, no receipt replay, invalid/cancel/no-commit ambiguity exclusions, no private data and throwing telemetry cannot alter Save. |

Commands: Q + U + I + P + ARCH; B1 for new native picker packages, then B2 for compatible UI iterations.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Rebuild once for native dependencies; seed synthetic Gallery fixtures via controlled adb push/media scan (§17).
- Device scenarios: EMU-009/010; first real Gallery document workflow, Gate C partial.
- Evidence: Import/cancel/Save-error/retry screenshots, real file/DB persistence and same-image Preview after restart.
- Blocking conditions: Temporary URI as sole storage, title overwritten by fixture data, fake success before commit, lost draft or Gallery requesting camera permission.
- Monitoring/evaluation gate: Extend EMU-009/010 with local FakeTelemetry counting/evidence in the isolated verification composition. No synthetic traffic reaches evaluation; real SDK proof waits for PR-18.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): add gallery to local document workflow`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Monitoring/evaluation reviewer evidence: Attach committed-vs-replayed/ambiguous Save timing tests and privacy-safe event assertions; reviewer checks that Capture/UI/batch cannot emit a second success.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-09.1: Gallery cancel creates no document; valid import uses the same durable Library Save API.
- [ ] AC-09.2: Title/subject/create-subject flow preserves user input and failed drafts, then opens the saved image's Preview.
- [ ] AC-09.3: The same document appears in Library/Subject and survives app restart without Internet.

- [ ] AC-09.4: Newly durable saves and conclusive operational failures emit the exact approved events once through FakeTelemetry; replay/cancel/validation/ambiguous acknowledgement does not create false counts.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** System picker differs from custom Figma Gallery; staged URI lifetime and metadata dates need native checks. Capture/Library/design reviewers own the slice.

**Capabilities unlocked:** First useful offline document application; PR-10 and PR-11 independent implementation.

### PR-10: Deliver Camera capture and reviewed image transformations

**Branch:** `mobile/camera-review`  
**Type:** Feature  
**Status:** Not Started  
**Objective:** Add the Camera entry and complete basic image review transformations without changing persistence semantics.

**Requirements:** F1.2/F1.3, US-02; FLOW-01 and Camera branch of FLOW-04.  
**Architecture references:** A§10/11.3/12.1/18.  
**Dependencies:** PR-09.  
**Parallelization:** Develop beside PR-11; keep acquisition adapters/UI independent of OCR.  
**Required skills / activation order:** `spec-to-architecture` -> `data-layer` -> `expo-overview` -> `expo-native-ui` -> `figma-to-react-native` -> `presentation-layer` -> `layered-testing` -> `react-native-testing`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Just-in-time Camera permission/capture/retake, Gallery fallback, flash capability handling, basic manual crop/rotate for Camera and Gallery, source-aware review.  
**Out of scope:** Automatic perspective/edge/anti-glare guarantees, live-frame OCR, broad media/microphone permissions and new save implementation.  
**Expected files and modules:** Capture Expo camera/image-editor adapters and review model/screens; camera/review routes; compatible camera/manipulator dependencies/config/lock; fixture tests.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Read S03 428:7821, Camera Review 439:15667, denied/loading and crop/rotate states. Define device unsupported/denied/canAskAgain behavior.
- Map crop coordinates against the displayed upright image and immutable draft revision; decide acceptable file formats/dimensions without destroying the Gallery original.
- Separate emulator capture control tests from physical-camera focus/quality/flash/EXIF evidence.

- Monitoring design: Preserve the common MON-SAVE owner: Camera only supplies the stored source=camera; retake/cancel/review transforms are not separate Save events.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Implement Camera lifecycle only while focused, request permission on intent, handle unavailable/denied and offer Gallery.
2. Implement capture/retake/change source and basic crop/rotate with real transformations/new draft identity; no advanced auto-crop dependency.
3. Feed the same SaveCapture operation and origin context; release camera/image resources and keep safe-area/keyboard/accessibility behavior.

4. Monitoring implementation: Reuse PR-09's injected Save wrapper unchanged; do not add SDK calls or event emission to Camera, Capture screens or review transforms.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Permission/source transitions, retake/cancel cleanup, coordinate/rotation mapping and native error handling with doubles. |
| Data / cross-layer integration | Real transformed draft metadata -> persistent master, same save semantics and no accidental source Gallery file deletion. |
| Presentation / regression | Camera controls, denied fallback, loading/error/review, enabled actions/large text and source-specific Change photo vs Retake. |
| Native boundary | API34 permission denial/grant, virtual-camera capture/retake, review transformations; physical image quality/flash/orientation tracked separately. |
| Application telemetry / evaluation | FakeTelemetry regression: one committed camera Save -> one source=camera event; Gallery remains gallery; retake/cancel/permission denial emits no Save/failure event; retry acknowledgements do not duplicate. |

Commands: Q + U + I + P + ARCH; B1/native rebuild for Camera/manipulator; controlled fixture review tests.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Rebuild/reinstall native binary once; do not configure/create another ordinary emulator.
- Device scenarios: EMU-011/012; Gate C acquisition completion together with PR-09. EMU-028 later physical checks.
- Evidence: Permission and retake screenshots, before/after orientation/crop fixtures and correct saved master; explicit emulator-vs-physical limitations.
- Blocking conditions: Permission requested without action, unusable denial recovery, corrupt orientation/crop, unreleased Camera or advertised transform that is only visual.
- Monitoring/evaluation gate: EMU-011/012 include source-classification and no-duplicate local assertions alongside permission/image checks; telemetry failure must not block capture.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): add camera capture and image review editing`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Monitoring/evaluation reviewer evidence: Include common-wrapper reuse/source tests; state that no camera tap-tracking or second telemetry boundary was introduced.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-10.1: Camera permission/retake and Gallery fallback function on API34 without gating Gallery on Camera.
- [ ] AC-10.2: Crop/rotate produce readable saved output through the shared draft/save pipeline.
- [ ] AC-10.3: Virtual-camera evidence and still-pending physical quality/flash checks are clearly separated.

- [ ] AC-10.4: Camera/Gallery source classification is correct through the common durable Save instrumentation, with no additional UI/capture emissions.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Emulator camera is not classroom optics; optional hardware controls must reflect availability. Native/design reviewer confirms limitations.

**Capabilities unlocked:** Complete add-image sources; production OCR can consume normalized reviewed masters.

### PR-11: Integrate persistent OCR processing, retry and restart recovery

**Branch:** `mobile/ocr-lifecycle`  
**Type:** Core  
**Status:** Not Started  
**Objective:** Deliver durable engine-independent OCR processing, independent of production native adapter readiness.

**Requirements:** F2.1/F2.2, US-03; FLOW-09; A§11 lifecycle/recovery.  
**Architecture references:** A§6/8/9/10/11/12.4/12.5/13.  
**Dependencies:** PR-09.  
**Parallelization:** Independent of native PR-04; Search PR-12 and management PR-13 can develop after its public work-state contracts.  
**Required skills / activation order:** `spec-to-architecture` -> `domain-layer` -> `data-layer` -> `presentation-layer` -> `layered-testing` -> `react-native-testing`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Library OcrWorkStore atomic claims/results/index, OCR use cases/foreground runner, retry/recovery, current OCR status/text UI and fully injected Fake in verification target.  
**Out of scope:** Production Fake fallback, native adapter migration, terminated-app background-service claims, generic job framework and app-specific metrics.  
**Expected files and modules:** Library OcrRecord/OcrWorkPort/SqliteOcrWorkStore/projection/change-feed; OCR ProcessOcr/RetryOcr/ForegroundOcrRunner/module; bootstrap lifecycle bindings; Library OcrStatus/OcrSection and injected retry callback; tests.   src/features/ocr/application/OcrTelemetryObserver.ts; neutral internal commit facts/existing OcrStateChanged observer tests; existing public method signatures remain unchanged.
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Define pending/processing/completed/no_text/failed transitions, attempt/imageRevision/process-owner guards and bounded interrupted recovery policy.
- Specify one worker, background pause/no new claims, subscription disposal and atomic result+index update; no DB transaction around native work.
- Use controllable Fake outcomes through verification composition, and label normal intermediate app OCR unavailable until PR-16.

- Monitoring design: Read monitoring.md §4.2 and define MON-OCR's authoritative engine-call/applied-terminal/requeue points, monotonic interval and process-local guard. Preserve public requeue Result<void>; observe the existing committed OcrStateChanged reason=explicit_retry only for accepted transitions, with one bounded application subscription. Domain receives no telemetry dependency.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Implement guarded claim/finish/fail/requeue and OCR projection commits through Library ownership.
2. Implement process/runner/retry with foreground lifecycle and missed-hint startup scans, cooperative cancellation and no infinite failure loop.
3. Bind status/text/retry to persisted reads; navigation/zoom/metadata do not mutate OCR state. Preserve images when outcome or DB persistence fails.

4. Monitoring implementation: Add application/OcrTelemetryObserver.ts around runner-injected engine/work boundaries. Emit started once per invocation, completed only after current accepted recognized/no_text persistence, failed only after genuine persisted failure, retried only after accepted explicit transition. Exclude cancellation/stale/deleted/recovery/DB-failed terminal writes.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Fake success/empty/error/delay/fail-then-success, repeated retry, stale image/attempt and unrelated metadata changes. |
| Data / cross-layer integration | Real Library repositories + runner + Fake: multiple documents, atomic index/status, lost notifications, failed result commit, old process recovery and one-worker concurrency. |
| Presentation / regression | Correct states and retry eligibility; image remains readable, no falsely completed sample text and no business/ML Kit imports in UI. |
| Native boundary | API34 same-app Fake workflow through isolated target, force-stop/reopen persisted jobs/results and foreground behavior with controlled pauses. |
| Application telemetry / evaluation | FakeOcrEngine + FakeTelemetry MON-OCR: success/empty/failure/deferred/retry/restart, exact duration boundaries, duplicate ack/retry, deletion/image revision/cancellation, failed persistence and started-only interruption. No native SDK/network; throwing telemetry never changes workflow. |

Commands: Q + U + I + P + ARCH; B2 for unchanged native binary; reuse deterministic fixture/control APIs from PR-03.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Reuse compatible verification development binary; no native ML Kit dependency required for Fake tests.
- Device scenarios: EMU-013/014; Gate D processing/persistence partial, full retrieval Gate D waits PR-12.
- Evidence: Persisted state/attempt transitions, restart screenshots/logs, deterministic empty/failure/retry outputs and safe image access after failure.
- Blocking conditions: In-memory-only queue, stale result writes, synchronous OCR-before-Save, infinite reprocessing on screen mounts or claims of post-termination execution.
- Monitoring/evaluation gate: Extend EMU-013/014 local assertions to all four OCR event types and incomplete-attempt behavior. Fake builds inject FakeTelemetry for every feature, even Save/Search, and cannot initialize Sentry.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): add persistent OCR lifecycle and recovery`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Monitoring/evaluation reviewer evidence: Attach event/transition matrix, monotonic-clock tests, accepted-retry notification evidence with unchanged public contracts and explicit no-text/stale/interrupted exclusions; no telemetry row/queue/migration.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-11.1: Committed documents remain usable regardless of recognition outcome or navigation.
- [ ] AC-11.2: Guarded status/text/index persistence and bounded interrupted recovery work with Fake on API34.
- [ ] AC-11.3: Duplicate Retry and stale callbacks cannot create duplicate work or overwrite a newer image.

- [ ] AC-11.4: OCR event names/fields/counts/timing follow accepted lifecycle transitions, with no false failure or duplicate terminal/retry events and no Domain SDK/telemetry dependency.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Subtle resource/attempt races; JS async is not a native background scheduler. OCR/Library reviewer verifies failure injection and recovery.

**Capabilities unlocked:** PR-12 Search and PR-13 management; Fake-driven processing no longer waits for PR-04.

### PR-12: Deliver global and subject search with independent filters

**Branch:** `mobile/local-search`  
**Type:** Feature  
**Status:** Not Started  
**Objective:** Deliver usable local retrieval by title/OCR with correct scope/filter/restoration behavior.

**Requirements:** F3.1/F3.2/F3.3, US-04; FLOW-05/06 and Gate D completion.  
**Architecture references:** A§10.4/12.6/13/18/19.  
**Dependencies:** PR-11.  
**Parallelization:** Develop beside PR-13 against stable Library queries/projection contracts; merge independently after PR-11.  
**Required skills / activation order:** `spec-to-architecture` -> `domain-layer` -> `data-layer` -> `figma-to-react-native` -> `presentation-layer` -> `layered-testing` -> `react-native-testing` -> `react-native-best-practices`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Global/scoped Search, literal token-prefix normalization, title/OCR FTS reads, subject/date filters, independent clears, bounded pages/sort and safe snippets/highlights.  
**Out of scope:** Remote search, raw-query/keystroke analytics, fuzzy/semantic search, raw FTS operator support and a second search database.  
**Expected files and modules:** Search domain/model/screens/reducer/public/module/UI; Library query/FTS adapters; core/text/foldText.ts if not already supplied by indexing; search routes/filter UI; only justified compatible date-picker dependency if needed.   src/features/search/application/acceptedSearchTelemetry.ts and model/factory injection/tests.
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Resolve H-SEARCH and date semantics; read S08 428:7931, scoped examples, subject/date/calendar overlays and actual Figma context.
- Specify all/subject/Uncategorized scope, Apply/Cancel draft filters and three distinct Clear actions, request generations and stable result identity.
- Agree original-offset snippets, newest/oldest ordering and benchmark fixture/device parameters; query latency is not user time-to-find.

- Monitoring design: Specify MON-SEARCH for latest accepted nonempty user intent after debounce/submit, initial page length, global/subject scope and query-through-mapping/acceptance interval. No keyword/subject identifiers or raw keystroke emission; auto refresh/pagination excluded.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Implement pure criteria/normalization/snippet rules and parameterized Library FTS+metadata queries without deep imports.
2. Implement real query/filter/date UI and route-local restoration; title-only pending/failed/no_text records remain discoverable.
3. Add loading/error/empty distinctions, stale-content refresh and keyboard/accessibility behavior; return current ID to Preview.

4. Monitoring implementation: Add application/acceptedSearchTelemetry.ts in the real query/model acceptance path using injected port/monotonic clock; deduplicate intent completion without changing search/filter semantics.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Vietnamese marks/đ, punctuation/quotes/operators, prefix AND, date boundaries/DST and clear/scope/sort/cursor rules. |
| Data / cross-layer integration | Real local FTS projection after save/OCR, duplicate title+text hit suppression, current-image indexing and stale-response handling. |
| Presentation / regression | Global/scoped Search, Apply/Cancel/Clear semantics, no-results vs no-documents/error, snippet spans, Back retaining query/filter context. |
| Native boundary | API34 complete Fake import -> OCR -> search-by-fixture-token -> Preview, scope/date tests and declared local-query timing. |
| Application telemetry / evaluation | FakeTelemetry MON-SEARCH: correct numeric duration/result_count/scope; empty initial result, latest vs superseded, cancel/error/browse/refresh/pagination, repeated acknowledgements; no query/filters/IDs in payload, no-op/failure isolation. |

Commands: Q + U + I + P + ARCH; B2 normally, B1 only if an approved native date picker changes dependencies; native FTS benchmark.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Reuse compatible verification binary for deterministic flows; one necessary native rebuild if date control adds a module.
- Device scenarios: EMU-015/016; Gate D complete with Fake, not production accuracy.
- Evidence: Search/filter/Back screenshots, real native FTS hits and unique IDs, accent-safe spans, device/data-size/p50/p95 timings.
- Blocking conditions: Unresolved semantics, lost subject on clearing query, missing title-only documents, SQL/FTS injection or copied fixture results instead of queries.
- Monitoring/evaluation gate: Extend EMU-015/016 with observed local event counts and accepted-result timing; explain executions versus human search sessions. Actual SDK numeric query proof is PR-18.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): add local document search and filters`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Monitoring/evaluation reviewer evidence: Include accepted-intent boundary and exclusion tests, count definition, monotonic interval and privacy evidence; no raw-query analytics.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-12.1: Title/current OCR search is offline, unique per document and includes failed/no-text metadata matches.
- [ ] AC-12.2: Global/scoped/date filtering and independent Clear behavior match approved requirements.
- [ ] AC-12.3: Gate D complete deterministic workflow passes on API34 and performance results are measured/disclosed.

- [ ] AC-12.4: One fixed search.performed event represents a current accepted completed nonempty initial query; cancelled/superseded/errored/automatic queries and raw private criteria are excluded.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Unicode/highlight offsets and tokenizer semantics can differ; verify native support and benchmark before optimization. Search/data/design reviewers own evidence.

**Capabilities unlocked:** First complete OCR+Search workflow; PR-14 and production integration.

### PR-13: Deliver document metadata editing and consistent deletion

**Branch:** `mobile/document-management`  
**Type:** Feature  
**Status:** Not Started  
**Objective:** Complete safe document editing and deletion while preserving storage/OCR/index consistency.

**Requirements:** F4.4/F4.5, FLOW-07/08; T-META-01/T-DEL-01.  
**Architecture references:** A§9/10/12.7/12.8/13/18.  
**Dependencies:** PR-11.  
**Parallelization:** Independent of Search UI PR-12 after PR-11; coordinate shared projection files and rerun combined tests after merge.  
**Required skills / activation order:** `spec-to-architecture` -> `domain-layer` -> `data-layer` -> `figma-to-react-native` -> `presentation-layer` -> `layered-testing` -> `react-native-testing`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Edit title/subject with Save/Cancel/revision conflicts; confirmed document delete, title projection/count updates, deleted receipts/known-root GC and in-flight OCR handling.  
**Out of scope:** Post-save image replacement, manual OCR text editing, destructive subject cascade and remote deletion/sync.  
**Expected files and modules:** Library UpdateDocumentMetadata/DeleteDocument and SQLite adapters/GC/receipts; EditDocumentScreen/menu/confirm; edit routes; transaction and behavior tests.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Read editor 437:14649, subject selector 437:14573, document menu 530:26502 and confirmation 530:26477.
- Specify editor origin, frozen expectedRevision, failed-draft recovery, no OCR rerun on metadata and idempotent delete outcome.
- Define DB-first removal/index/tombstone receipt/GC ordering and native file-read lease behavior for deletion during OCR.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Implement atomic metadata update+title index/revision and typed conflict; Cancel discards only editor draft.
2. Implement confirmed record/OCR/projection deletion, deleted receipt and queued safe file cleanup; ignore stale OCR completion.
3. Wire exact-target menus and list/Preview refresh; preserve images when merely editing subject/title.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Metadata validation/revision conflicts, cancel no-op, delete/cancel/AlreadyDeleted and safe failure mapping. |
| Data / cross-layer integration | Atomic metadata/index/count updates, failed transactions, GC retry and active reader, deletion while controlled Fake is pending and no later resurrection. |
| Presentation / regression | Save/error/retry/cancel return caller, target-specific confirmation, list/count refresh and no stale document after deletion. |
| Native boundary | API34 edits/restart, delete/confirm/cancel and controlled delayed Fake result after deletion; image/index/count consistency. |

Commands: Q + U + I + P + ARCH; B2 reuse with native dataset verification.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: No native rebuild for unchanged adapter footprint; existing CI still verifies source build.
- Device scenarios: EMU-017/018; regression for Gate B/C/D invariants.
- Evidence: Editor/confirmation screenshots, before/after read/index/count and delayed-result/GC assertions; no sensitive paths in logs.
- Blocking conditions: Lost OCR on title edit, accidental source Gallery deletion, record resurrected by Fake/native callback or wrong-target menu.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): add document editing and safe deletion`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-13.1: Metadata Save updates queries atomically, Cancel makes no mutation and OCR remains unchanged.
- [ ] AC-13.2: Confirmed deletion removes visibility/index and persists cleanup intent; cancel preserves the document.
- [ ] AC-13.3: In-flight OCR and retry/GC cannot recreate deleted data or remove another document's file.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Non-atomic file deletion and concurrency require honest cleanupPending semantics; Library/native reviewer owns integrity.

**Capabilities unlocked:** Batch retry/deletion safety and complete management workflows.

### PR-14: Complete Preview zoom, clipboard and navigation restoration

**Branch:** `mobile/preview-and-context`  
**Type:** Feature  
**Status:** Not Started  
**Objective:** Complete readable Preview interactions and reliable return to the originating document context.

**Requirements:** F5.1/F2.2, US-06; FLOW-05/06/07/09; S09/Zoom/OCRSection.  
**Architecture references:** A§12.5/12.6/13/18.  
**Dependencies:** PR-12.  
**Parallelization:** Develop Preview components against stable contract during PR-12; merge after Search origin behavior exists.  
**Required skills / activation order:** `spec-to-architecture` -> `figma-to-react-native` -> `expo-overview` -> `expo-native-ui` -> `presentation-layer` -> `layered-testing` -> `react-native-testing`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Real zoom/pan, OCR expansion/copy, safe native clipboard feedback, current-ID preview/error handling and Library/Subject/global/scoped Search/Save return-context restoration.  
**Out of scope:** Custom Side-Drawer animations, screenshot-as-UI, generic navigation state persistence and unapproved UI frameworks.  
**Expected files and modules:** Library PreviewScreen/ZoomScreen/OcrSection/image loader, context model/hooks and relevant thin routes; shared accessibility primitives; justified clipboard/gesture native packages only if necessary.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Read S09 428:7919, zoom 428:9332, OCRSection 428:7759 and batch Zoom reference without hardcoding fixture subjects.
- Define actual pinch/pan/zoom/back and complete-line text expansion, correct Copy completion/error; keep OCR state independent.
- Map origin/query/filter/scroll-anchor behavior and deleted/missing-file recovery; agree any minimal additional native gesture dependency.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Implement readable original image/zoom with safe area and responsive/large-text behavior, using existing native components where possible.
2. Implement expansion and clipboard adapter through Presentation bindings; never treat prototype Copy feedback as native success.
3. Restore route instance/context after Zoom/edit/Save/Preview and requery latest data without losing independent global/scoped Search state.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Origin/return descriptor validation, scroll-anchor fallback, expansion and clipboard result-state rules. |
| Data / cross-layer integration | Current document read/image source + route context; missing/deleted image/reference and updated results; no OCR work triggered by zoom/back. |
| Presentation / regression | RNTL accessible actions, complete lines/large text, copy failure feedback and precise callback/context behavior. |
| Native boundary | API34 real gestures/clipboard/safe areas/keyboard, global/scoped Search -> Preview -> Zoom -> Back and Save -> Preview -> origin. |

Commands: Q + U + I + P + ARCH; B2 or B1 only for new justified native gesture/clipboard packages.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Reuse native binary if footprint unchanged; never rebuild just for every visual edit.
- Device scenarios: EMU-019; complete Preview/context aspect of Gate C/D.
- Evidence: Actual emulator screenshots compared to exact nodes plus gesture/clipboard/back interaction evidence; screenshots alone do not prove behavior.
- Blocking conditions: Unsupported advertised pinch/Copy, wrong image/title/subject identity, resetting query/scope or re-running OCR on navigation.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): complete document preview and context restoration`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-14.1: Preview/Zoom show the same stored image and return to the correct document/list/query/filter context.
- [ ] AC-14.2: Copy reports actual native success/failure and OCR expansion preserves complete readable lines.
- [ ] AC-14.3: Missing images/deleted records, safe areas, keyboard and accessibility have verified recovery behavior.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Prototype Back handlers and iOS chrome are not implementation specifications for Android; visual and interaction checks stay separate.

**Capabilities unlocked:** PR-15 batch Preview reuse, PR-16 complete native OCR presentation and Gate D regression.

### PR-15: Deliver ordered batch import and partial-failure recovery

**Branch:** `mobile/batch-import`  
**Type:** Feature  
**Status:** Not Started  
**Objective:** Extend the proven single-save workflow into ordered, recoverable batch import without shared OCR results or duplicate documents.

**Requirements:** F1.4/F1.5, FLOW-03; batch Preview/Zoom reuse; H-SCOPE.  
**Architecture references:** A§9/10/12.3/13/18.  
**Dependencies:** PR-13, PR-14.  
**Parallelization:** Develop alongside PR-16 after Preview/query contracts stabilize; coordinate Capture composition and migration numbering.  
**Required skills / activation order:** `spec-to-architecture` -> `domain-layer` -> `data-layer` -> `figma-to-react-native` -> `presentation-layer` -> `layered-testing` -> `react-native-testing`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Multi-selection confirmed order/removal, base title/subject, stable item IDs, private staged drafts, persistent batch plan, per-item progress/failure/retry and reconciliation.  
**Out of scope:** One PDF/multipage document, shared batch OCR text, unbounded parallel copies/recognition or unsupported picker-order guarantees.  
**Expected files and modules:** Capture ImportBatch/batch models/SqliteBatchDraftStore/BatchScreen; migrations/002-capture-drafts.ts; Gallery multi-selection and batch route; tests/support fixtures; existing Preview/worker reused.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Approve H-SCOPE and review Batch Setup 551:27636, Preview 551:28059 and Zoom 680:43522.
- Verify Android picker order; require explicit order review/reorder or approved picker adaptation rather than infer iOS ordering semantics.
- Freeze title numbering/item UUIDs before import, bounded selection limit and cancel/storage-full/resume policy with deleted save receipts.

- Monitoring design: Verify the same MON-SAVE boundary serves every batch child; no batch.completed event is selected. A replayed child receipt/restart reconciliation cannot create another saved event.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Persist readable staged drafts and ordered manifest before saves; invoke the same Library document API per item.
2. Report partial success truthfully, stop new copies when storage-full and retry only unsaved/failed items with unchanged IDs/titles.
3. Reconcile ambiguous progress against saved/deleted receipts after restart and reuse per-document OCR/Preview/Subject context.

4. Monitoring implementation: Reuse existing per-document Save instrumentation only. Keep batch progress/retry UI and OCR observers from duplicating child success or treating partial completion as shared success.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Order/removal/numbering, empty selection, per-item outcome, cancel, duplicate retry and bounded concurrency. |
| Data / cross-layer integration | Real repository+batch manifest, simulated interruption between document commit and item acknowledgement, saved/deleted receipt handling, partial storage failure and draft cleanup. |
| Presentation / regression | Selection counts/base title/subject, per-item progress/errors, pending controls and batch Preview/Zoom context without incorrect document identity. |
| Native boundary | API34 controlled multi-image import, selected order, partial failure/restart/retry, Subject counts and independent OCR results. |
| Application telemetry / evaluation | FakeTelemetry: N newly committed children -> N saved events, failed child -> one conclusive failure per accepted execution, retry receipt -> zero new success; partial failure/restart/deleted receipt and SDK failure remain safe. |

Commands: Q + U + I + P + ARCH; B2 reuse unless a newly approved picker native dependency is required.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Reuse installed verification binary where compatible; no parallel native OCR jobs merely to speed tests.
- Device scenarios: EMU-020; Gate C/D batch extension.
- Evidence: Ordered item/receipt/count assertions and screenshots of partial outcome/recovery; numbered titles and no duplicate saved items.
- Blocking conditions: Unapproved scope/order policy, shared OCR result, false all-success, duplicate/recreated deleted documents or unsafe draft cleanup.
- Monitoring/evaluation gate: EMU-020 records per-child local counters before/after retry/restart without sending Fake/test traffic; counts follow durable created records, not batch UI callbacks.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): add ordered batch import and recovery`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Monitoring/evaluation reviewer evidence: Attach per-document/batch receipt dedup tests and state that optional batch-summary instrumentation is deferred.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-15.1: Each retained selected image becomes one document with stable order/title/identity and its own OCR state.
- [ ] AC-15.2: Partial failures preserve saved items and retry only unsaved items without duplication/resurrection.
- [ ] AC-15.3: Restart/cancel/storage-full behavior and batch Preview/Subject context are verified on API34.

- [ ] AC-15.4: Batch counting is exclusively per newly committed document/conclusive execution failure, with no receipt-replay or batch-summary double count.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Picker order and storage/memory pressure require real checks; title numbering cannot change on retry. Capture/Library reviewer owns recovery.

**Capabilities unlocked:** Complete designed acquisition scope and monitoring/regression coverage.

### PR-16: Activate and evaluate production OCR in the complete local workflow

**Branch:** `mobile/production-ocr-integration`  
**Type:** Integration  
**Status:** Not Started  
**Objective:** Activate the verified production OCR engine and evaluate the real offline document-to-search flow.

**Requirements:** F2/US-03 and F3/US-04; R1/R6; Gate E.  
**Architecture references:** A§8/11/19/20.  
**Dependencies:** PR-04, PR-14.  
**Parallelization:** Develop alongside batch 15/catalog 17 once 04 and 14 contracts exist; no need to rewrite Fake-driven lifecycle.  
**Required skills / activation order:** `spec-to-architecture` -> `expo-overview` -> `data-layer` -> `layered-testing` -> `react-native-best-practices`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Production composition selects the bundled adapter from PR-04; real OCR persists/indexes/displays through unchanged workflow; offline/quality/resource evaluation.  
**Out of scope:** Replacing OcrEngine contract to fit wrapper quirks, rewriting Save/Search/Preview, cloud fallback, unsupported handwriting/formula claims and Fake in production.  
**Expected files and modules:** bootstrap/createInfrastructure.ts production engine wiring; OCR adapter only for verified defects; exact version/config corrections if justified; engine contract/native/regression fixtures and docs/verification/ocr-benchmark.md.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Review PR-04 native evidence and exact locked versions; define production engine descriptor/guard and no-network fresh-install test.
- Predeclare >=30-image consented/licensed benchmark, ordinary-text metric (e.g. WER/CER with defined aggregation) and separate code/formula/table categories before measuring.
- Define full failure/retry/result/index/search scenarios, memory/serial-worker observation and physical-camera quality requirements.

- Monitoring design: Verify Engine=mlkit_latin from the actual production adapter, Fake values only in FakeTelemetry, no engine version/content attributes, and separate functional/accuracy/telemetry evidence.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Switch only the production engine binding to verified ML Kit; keep Fake isolated in verification entry/automated tests.
2. Fix adapter-specific URI/orientation/resources issues at Data boundary while keeping business ports and consumers unchanged.
3. Add release preflight assertion that normal app resolves production engine and never falls back to Fake on missing model/init.

4. Monitoring implementation: Wire the production observer to the same existing lifecycle; release selection rejects Fake and transmitted Fake traffic. Keep the independent >=30-image benchmark; telemetry completion is not accuracy.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Engine selection/failure invariants and shared OcrEngine contract suite; compare Fake/production result mapping semantics. |
| Data / cross-layer integration | Real engine -> same runner/Library atomic state/index -> Search/Preview; unsupported/empty/native failure and retry paths. |
| Presentation / regression | Existing OCR states/Preview/Search must work unchanged with real results; no sample fixture text shown as actual recognition. |
| Native boundary | API34 fresh install offline model availability, real English/Vietnamese image OCR/persistence/search, restart/failure/resource behavior; physical camera corpus separately. |
| Application telemetry / evaluation | Real/fake composition guards, production engine classification, accepted recognized/no_text/failure duration fields and inherited-DSN Fake isolation; automated suites still use FakeTelemetry and no real network. |

Commands: Q + U + I + P regression + ARCH; B1 if native dependencies changed since 04, otherwise compatible build reuse plus a production-mode release candidate.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: One production-mode candidate with real engine; record native fingerprint and avoid unnecessary reinstallation for unchanged JS checks.
- Device scenarios: EMU-021 and EMU-028; Gate E complete on API34; API33 remains required later.
- Evidence: Real fixture-specific OCR/storage/search, model/engine version, APK/ABI/size/resource data and honest >=30-image benchmark with category counts/metric.
- Blocking conditions: Model needs first-use Internet, missing x86_64/required device ABI, invalid engine selection, no real recognition evidence or unreviewed quality failures.
- Monitoring/evaluation gate: EMU-021 verifies real-engine local counters/persisted outcomes offline; actual SDK traffic only in the controlled PR-18 environment. Distinguish original benchmark metrics from received telemetry ratios.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): integrate production offline OCR workflow`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Monitoring/evaluation reviewer evidence: Include engine/model/ABI manifest, production-vs-Fake guard and evidence proving no synthetic contamination; no claim of Sentry receipt from a local observer.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-16.1: Normal app binds only the production bundled engine and same business workflow/tests remain valid.
- [ ] AC-16.2: Fresh offline API34 recognition persists real text and retrieves the matching image through local Search.
- [ ] AC-16.3: Accuracy/resource evaluation is measured with declared fixtures/metrics and limitations; no perfect-recognition claim.

- [ ] AC-16.4: Production telemetry classifies the real engine correctly, Fake traffic cannot transmit, and OCR completion/no-text rates remain separate from recognition accuracy.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Synthetic Fake tests cannot establish model accuracy; emulator optics are insufficient physical-camera quality proof. Native/OCR reviewer owns results.

**Capabilities unlocked:** Production OCR milestone/Gate E, privacy monitoring and full-MVP acceptance.

### PR-17: Deliver validated backend subject catalog import

**Branch:** `mobile/remote-subject-catalog`  
**Type:** Feature  
**Status:** Not Started  
**Objective:** Implement a meaningful existing-backend workflow that produces useful local data without making the core online-dependent.

**Requirements:** Assignment 3 backend integration; F4 subject import addition approved by H-CATALOG.  
**Architecture references:** A§12.9/14/20.  
**Dependencies:** PR-08.  
**Parallelization:** Independent after 08; can merge before later Capture/OCR/Search PRs if contracts and CI pass.  
**Required skills / activation order:** `spec-to-architecture` -> `domain-layer` -> `data-layer` -> `expo-overview` -> `expo-data-fetching` -> `figma-to-react-native` -> `presentation-layer` -> `layered-testing` -> `react-native-testing`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Shared minimal HTTP transport, actual GET /api/subjects DTO validation, sample review/selection, transactional local import/provenance and failure/offline states.  
**Out of scope:** Invented /catalog endpoint, API write keys, Auth/cloud sync, server slide upload/search, auto-classification and generic networking/state framework.  
**Expected files and modules:** core/infrastructure/http/HttpClient/FetchHttpClient; Remote Catalog domain/provider/mapper/module/UI; Library importSelected/catalog_origins; catalog route and approved Subjects entry; .env.example/README public URL documentation.   src/features/remote-catalog/application/withImportTelemetry.ts, narrow import acknowledgement and MON-CATALOG tests.
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Confirm the source/deployed public GET envelope and sample suitability; no live-contract success inferred from docs.
- Approve new catalog entry/screen because it lacks a verified Figma frame. Define selection/duplicate/source-ID mapping and local count semantics.
- Specify timeout/cancellation/status/invalid/oversized-response behavior and offline fallback; no unimplemented pagination query parameters.

- Monitoring design: Include only catalog.import_completed/import_failed from monitoring.md §4.4. Define actual new-row count after selected local import; GET load/network errors, no-change reimport, validation and cancel are not import terminal events.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Build the minimal injected fetch adapter using configured trusted HTTPS origin; missing base URL disables only catalog.
2. Map validated unknown DTOs into candidates; require explicit selection before importing local UUID subjects/provenance atomically.
3. Handle same-origin reimport idempotently, keep local renamed subjects, resolve same-name conflicts explicitly and never copy remote counts into local counts.

4. Monitoring implementation: Add application/withImportTelemetry.ts using Library import acknowledgement/internal created count, injected by Catalog factory. Emit safe optional events only after actual committed import or conclusive accepted local operational failure.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | DTO schema/bounds/envelope mapping, errors/timeouts/cancellation and local import identity/duplicate rules. |
| Data / cross-layer integration | HTTP controlled boundary -> provider -> Library transaction -> offline Subjects; success/malformed/server errors/network loss and repeat import. |
| Presentation / regression | Loading/content/stale error/empty/selection/import pending/retry, explicit duplicate choice and no core-navigation block. |
| Native boundary | API34 successful live approved backend GET and selected import, restart/offline local use, separate controlled failure scenarios. Real deployment evidence distinct from stubbed HTTP. |
| Application telemetry / evaluation | MON-CATALOG FakeTelemetry: actual imported_count, no event before commit/no-change/replay/cancel/GET failure, safe error enum, no names/remote IDs/bodies, transport failure isolation. Existing HTTP success/timeout/error tests remain. |

Commands: Q + U + I + P + ARCH; B2 generally, no additional network library unless justified.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Reuse compatible installed build; rebuild release only when native/config fingerprint requires it.
- Device scenarios: EMU-022/023; Gate F online integration component.
- Evidence: Sanitized request route/status, selected sample/local-ID/count evidence and offline persistence, live-contract vs simulated-failure labels.
- Blocking conditions: H-CATALOG unresolved, live API unavailable without a documented blocker, bad data accepted, secret bundled, local workflows gated or remote cascade reused.
- Monitoring/evaluation gate: EMU-022/023 includes local counters and offline imported-data availability; verify Catalog loading errors are not miscounted as import failures. Real SDK optional-event receipt/query checks are PR-18.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): import backend sample subjects for offline use`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Monitoring/evaluation reviewer evidence: Include the optional-event inclusion rationale and clearly distinguish local import counts from network fetch reliability.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-17.1: The real reviewed GET contract supplies selectable validated sample subjects without credentials.
- [ ] AC-17.2: Selected imports persist locally/idempotently with derived local counts and preserved local edits.
- [ ] AC-17.3: Offline/server/timeout/invalid-response failures do not break Gallery/Save/OCR/Search/Preview.

- [ ] AC-17.4: Approved optional Catalog events reflect new local imports/conclusive local failures without names/IDs or duplicate/no-change/GET-load counts.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Public service cold-start/availability and unpaginated growth; planned sample UI must be approved. Backend/mobile/design reviewer verifies actual contract.

**Capabilities unlocked:** Meaningful backend requirement without Auth/Sync; PR-18/19 integration evidence.

### PR-18: Verify Sentry monitoring delivery, queries and privacy

**Branch:** `mobile/monitoring-and-privacy`  
**Type:** Integration  
**Status:** Not Started  
**Objective:** Verify actual success/failure Sentry delivery, numeric metric aggregation, dashboards/query views, isolation, privacy and collection limits after feature instrumentation has landed.  

**Requirements:** Assignment 3 §4.3 approved interaction/reliability evaluation; monitoring.md MON-SDK-QUERY/PRIVACY; H-MONITOR scope resolved; actual SDK/account evidence still required.  
**Architecture references:** A§15.3/20.  
**Dependencies:** PR-15, PR-16, PR-17.  
**Parallelization:** Prepare account/query/SDK/privacy checklist alongside feature development; merge after 15/16/17 and all upstream event boundaries exist.  
**Required skills / activation order:** `spec-to-architecture` -> `domain-layer` -> `data-layer` -> `expo-overview` -> `layered-testing`. Review Domain independence; adapter/metadata/account behavior and real-vs-mocked evidence are the focus.  
**Scope:** End-to-end validation of existing feature instrumentation, actual SDK receipt for success/failure events, final JS/native payload audit, dashboard or equivalent query/report setup, numeric aggregation/count reconciliation, environment/release filters, quota/sampling/offline review.  
**Out of scope:** Late first-time instrumentation of every feature, Sentry reinstallation, Domain SDK imports, automatic tap/console/native log capture, Replay/profiling, raw content, new provider/backend/persistent event queue or unverified session metrics.  
**Expected files and modules:** docs/monitoring.md verified implementation notes and docs/verification/monitoring-api34.md; saved dashboard/query definitions and redacted evidence. Minimal demonstrated adapter/filter/query fixes only in owning files; no CI change or permanent production test UI.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Use monitoring.md as the approved catalog/formula source; confirm resolved SDK/JS/native versions and actual account Logs/queries/permissions. H-MONITOR is not a pending rubric decision.
- Define an authorized content-free monitoring-verification API34 build/window, immutable production-engine binding, expected sequence/counts and isolation from real evaluation; safe checkpoints only.
- Preflight numeric aggregation/percentiles or complete-export report alternative, release/environment field mapping, quota/sampling/query/retention limits and automatic metadata/IP scrubbing before real participant traffic.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Configure supported dashboard or equivalent saved-query/report views for the approved interaction/reliability metrics with identical filters and visible counts/denominators; do not create another analytics service.
2. Make only demonstrated focused fixes to already implemented feature adapters/filters/deduplication; preserve manual Logs-only scope and current CI DSN/upload restrictions.
3. Prepare reproducible actual-delivery/query/privacy verification and safe evidence manifests; no permanent production test controls, arbitrary success error issues or fabricated dashboard values.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Application / unit | Run all MON-FOUNDATION/NOOP/ISOLATION/SAVE/OCR/SEARCH/CATALOG/PRIVACY tests with FakeTelemetry/mocked transport; exact names/fields/timing/dedup/exclusions and no real network. |
| Data / cross-layer integration | Existing real business boundaries plus safe diagnostics; controlled actual SDK receipt is a separate native verification, not a mocked integration pass. |
| Presentation / regression | Save/Search/Retry interactions remain functional with absent DSN/offline/throwing telemetry; no automatic tap or private text capture. |
| Native / account | Actual API34 success and failure Logs, real engine classification where OCR is involved, final safe envelope inspection, counts/numeric aggregates/percentiles, queries/environment/release, quota/sampling/drop review. |

Commands: Q + U + I + P relevant regression + ARCH; controlled network-enabled SDK delivery only outside deterministic tests; B2 or release-equivalent verification build as needed.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Reuse compatible dev binary for boundary tests; one release-equivalent controlled build if required for native delivery. No debug interface in final production artifact.
- Device scenarios: EMU-024; Gate F monitoring component, final artifact config/privacy rechecked in PR-21.
- Evidence: Actual received success/failure log references, safe final envelopes, exact SDK/engine/release/APK/environment/window, query/view URLs and numeric results/count denominators, account quota/sampling/retention/drop evidence; label candidate-vs-final limits.
- Blocking conditions: Unsupported/unresolved required SDK or account query capability, missing actual success/failure receipt, private metadata/content, evaluation contamination, invalid numeric aggregates or unreported loss; mocked callbacks/screenshots alone cannot pass.
- Monitoring/evaluation gate: EMU-024 runs actual SDK success/failure collection and count reconciliation in monitoring-verification only. Prove dashboard/saved-query numeric aggregations and environment/release isolation; inspect final JS/native payloads and verify offline/no-DSN behavior. Fake/sentinel tests never transmit.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `feat(mobile): verify privacy-safe reliability monitoring`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Monitoring/evaluation reviewer evidence: Include dashboard/query definitions and actual count/percentile/ratio reconciliation, payload/metadata audit, drop/sampling/quota review and separately named verification environment. Feature instrumentation should already have landed in its delivering PR.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-18.1: Actual Sentry receives approved successful user-operation and technical-failure signals in a controlled API34 verification environment; error issues alone do not satisfy interaction evidence.
- [ ] AC-18.2: Actual payload/metadata and environment/release/Fake/test isolation meet monitoring.md; business operations remain unaffected by monitoring failure/offline state.
- [ ] AC-18.3: Dashboard or supported query/report aggregates are reconciled to received counts and numeric samples, with denominators, quota/sampling/retention/delivery limitations documented.
- [ ] AC-18.4: All instrumented-feature FakeTelemetry regressions pass without real network, and candidate-vs-final evidence plus unconfigured crash-free sessions are labelled honestly.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** SDK default enrichment, account permissions/query window and selective loss remain risks. A validated supported report/export is acceptable where a widget formula is unavailable; fabricated or truncated population metrics are not.

**Capabilities unlocked:** Complete monitoring requirement for Gate F; final release still requires approved config/privacy evidence.

### PR-19: Verify the API34 MVP and evaluate actual participant usage

**Branch:** `mobile/mvp-regression-acceptance`  
**Type:** Testing  
**Status:** Not Started  
**Objective:** Verify the complete API34 MVP and perform Assignment 3 product evaluation with at least five actual participants outside the development team.  

**Requirements:** F1-F5/FLOW-01-FLOW-09, Assignment 3 §4.2 >=5 non-team participants and §4.3 actual interaction/reliability analysis; monitoring.md MON-EVALUATION; Gate F.  
**Architecture references:** A§12/18-20/22-25.  
**Dependencies:** PR-10, PR-18.  
**Parallelization:** QA can author cases/fixtures while features develop; execution/merge waits for actual integrated prerequisites.  
**Required skills / activation order:** `spec-to-architecture` -> `layered-testing` -> `react-native-testing` -> `react-native-best-practices` -> `figma-to-react-native` -> `presentation-layer`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Existing complete offline/online/native regression scope plus actual external-participant testing, production-engine evaluation telemetry, metric formulas/counts/denominators, observations, limitations and evidence-based improvement recommendations.  
**Out of scope:** First introduction of missing features, massive cleanup/refactor, weakened tests, fabricated usability/coverage or treating API34 as API33.  
**Expected files and modules:** Existing cross-layer/Presentation/native regression tests and docs/verification/api34-mvp.md plus docs/evaluation/assignment3-results.md (future). Restricted consent/recruitment/raw observation records remain outside Git/Sentry. Focused actual defect fixes return to owning modules.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Freeze approved scope, exact candidate/code/native fingerprint, fixture reset/restoration and complete EMU inventory.
- Define independent Fake functional vs production accuracy results, offline/backend-unavailable combinations, large text/keyboard and physical-only gaps.
- Prepare the mandatory >=5 external-participant application evaluation and actual telemetry analysis; retain the Wiki target protocols and never treat unmeasured goals as achieved.

- Monitoring design: Recruit >=5 eligible external participants, consent and no-telemetry option; freeze evaluation release/dist/APK/window/tasks. Use monitoring.md §13 procedure, separate synthetic verification, plan actual counts/denominators/observations and retention-safe evidence. Participant minimum is mandatory, not an optional Wiki target.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Add maintainable cross-feature tests that use real module contracts and label all mocks; reuse existing harness/fixtures.
2. Correct demonstrated integration defects at the owning layer in focused commits/PRs, then invalidate and rerun affected evidence.
3. Write exact-source/build evidence and unresolved target/physical-device gaps rather than summary percentages without denominators.

4. Monitoring implementation: Prepare reproducible study scripts/safe evidence templates and conduct real evaluation only after feature/PR-18 gates. Record findings -> evidence -> recommendation -> focused fix/retest; no invented follow-up defect PR or broad feature work. Baseline inventory stays 21.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | All established meaningful unit regressions unchanged; add targeted regressions for actual integration defects. |
| Data / cross-layer integration | Full Save/OCR/index/browse/search/edit/delete/subject/batch/catalog invariants, failure injection and persistence across restarts. |
| Presentation / regression | User journeys and Back/filter/scroll restoration, actions/error recovery, accessibility/large text and actual emulator screenshot comparison. |
| Native boundary | API34 full production OCR offline, native permissions/files/SQLite/clipboard/zoom, monitored safe errors and complete online/offline catalog behavior. |
| Application telemetry / evaluation | MON-EVALUATION: >=5 actual non-team participants and actual task counts; production OCR, real Save/Search/retry/offline/catalog journeys, observed successes/failures. Preserve automated regression and independent OCR accuracy/usability protocols; Fake data cannot satisfy participant evidence. |

Commands: Q + ALL + ARCH; one candidate build if required, then reuse same installed binary/session with explicit dataset/engine variant.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Use one integrated candidate per native/source fingerprint; fixes require targeted re-verification and rebuilt release candidate when appropriate.
- Device scenarios: EMU-025/026 plus regression EMU-009-024; Gate F complete only after all approved scenarios pass.
- Evidence: Per-case actual results/screenshots/logs/fixture state/build SHA, full traceability and actual latency/quality/usability data with explicit remaining limitations.
- Blocking conditions: Any missing approved requirement, mandatory regression/privacy/backend/monitoring failure or unexecuted Gate F scenario. No acceptance based only on CI.
- Monitoring/evaluation gate: EMU-025/026 verifies device behavior; separate human study evidence must show actual received S/Fs/Q/Q0/A/C/F/N/R counts, all denominators/sample n, query URLs, interpretation/limitations and recommendations. Missing participants, meaningful actual interaction/reliability data or interpretation blocks Gate F.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `test(mobile): verify complete MVP journeys on Android API 34`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Monitoring/evaluation reviewer evidence: Include actual eligible participant/task counts without identities, release/window/query definitions, denominators/received results, study limitations, findings, scoped improvements and retest disposition. Screenshots alone are insufficient.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-19.1: All approved F/US/FLOW requirements map to executed passing tests or an explicitly nonmandatory documented limitation.
- [ ] AC-19.2: Production offline and backend-unavailable journeys preserve saved documents and correct retrieval/context.
- [ ] AC-19.3: Evidence distinguishes Fake results, real model evaluation, API34 runtime, CI and unmeasured research targets.

- [ ] AC-19.4: At least five participants outside the development team actually test the application, with consented task counts and observation evidence.
- [ ] AC-19.5: Actual interaction and reliability metrics are interpreted with relevance, denominators, offline/sampling/retention limitations and evidence-based recommendations; synthetic data is excluded.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Broad acceptance can hide flaky data/reset assumptions; keep cases deterministic and preserve failure evidence. QA/module/design reviewers inspect actual run artifacts.

**Capabilities unlocked:** Gate F, PR-20 API33 acceptance and final release preparation.

### PR-20: Verify Android 13 runtime compatibility and recovery evidence

**Branch:** `mobile/android13-acceptance`  
**Type:** Testing  
**Status:** Not Started  
**Objective:** Verify the production candidate on Android13 and close native/recovery compatibility risks before release.

**Requirements:** Android13/API33 runtime, A§19.4/24, storage/OCR recovery and physical capture gaps.  
**Architecture references:** A§11.5/19.4/20/24.  
**Dependencies:** PR-19.  
**Parallelization:** Reserve API33/physical device and prepare cases much earlier; do not wait to discover availability at final submission.  
**Required skills / activation order:** `spec-to-architecture` -> `layered-testing` -> `react-native-best-practices`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Real API33 install/launch/offline native journey, min/target/compile distinction, interruption/upgrade candidate evidence and remaining physical camera/ABI checks.  
**Out of scope:** Claiming API33 from API34/minSdk only, forcing target/compile to 33, new ordinary emulator or unapproved tool/config changes.  
**Expected files and modules:** docs/verification/api33-runtime.md and fixture/result manifests; narrowly scoped device regression tests if useful. No CI workflow edit; native fixes return to owning module and rerun relevant gates.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Confirm H-RELEASE API33 device or explicitly approved final compatibility AVD; verify serial/API/ABI/boot each session.
- Define controlled clean/upgrade datasets and safe recovery/failure methods; do not fill the whole emulator disk or destroy unrelated app data.
- Trace all native modules/model ABI requirements and compare exact candidate/signing/configuration with API34 evidence.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Add only necessary reproducible regression fixtures/scripts/reports; repair actual compatibility defects at their own boundary.
2. Keep minimum <=33 and SDK-supported target/compile; record actual merged APK metadata rather than source assumptions.
3. Complete physical camera/flash/focus/orientation checks not reproducible with virtual Camera and record limitations.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Run changed-area regressions for any fix; pure evidence-only changes may reuse exact-code prior results with clear source hashes. |
| Data / cross-layer integration | Storage/index/recovery/claim and model contract regressions where compatibility fixes affect implementation. |
| Presentation / regression | Verify native UI/permission/keyboard/safe-area behavior on API33; no full redesign. |
| Native boundary | Real API33 production OCR fresh offline install, Gallery/Camera/Save/search/Preview/restart/management and physical ABI/camera checks. |

Commands: ENV/metadata/signature routines (§17/27), Q/ALL/ARCH for changed code, B1 if native changes; never substitute API34 or metadata checks for runtime.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: Reuse the integrated candidate if unchanged; record its exact SHA. PR-21 final signing/version artifact requires its own final API33 smoke.
- Device scenarios: EMU-027/028; API33 prerequisite for Gate G. API34 regression rerun when any source/native dependency changes.
- Evidence: Confirmed API33 serial/ABI, install/launch/standalone/offline/results and native recovery evidence, physical-only test record and separate min/target values.
- Blocking conditions: No API33 environment, real native/runtime failures, missing production ABI or unresolved data-loss/privacy/physical-camera acceptance requirement.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `test(mobile): verify Android 13 runtime and recovery`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-20.1: The production candidate actually installs and executes required offline/native flows on API33.
- [ ] AC-20.2: Metadata, API34 runtime and API33 runtime evidence are separate and tied to known builds.
- [ ] AC-20.3: Mandatory recovery/physical compatibility defects are resolved and affected regressions rerun.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** API33 is not currently confirmed; this PR cannot be marked ready merely by documenting a missing device. Native QA/maintainer owns allocation and evidence.

**Capabilities unlocked:** Android13 evidence and PR-21 release gate, subject to retesting the exact final artifact.

### PR-21: Prepare and verify the signed standalone production APK

**Branch:** `mobile/standalone-apk-release`  
**Type:** Release  
**Status:** Not Started  
**Objective:** Produce, verify and prepare authorized distribution of the exact signed standalone production APK.

**Requirements:** Complete approved MVP, required backend/monitoring, production OCR, standalone/API33 assignment acceptance; Gate G.  
**Architecture references:** A§11/19/20/22-25.  
**Dependencies:** PR-20.  
**Parallelization:** Signing/custodian/channel can be prepared early; final build/verification waits for accepted integrated source.  
**Required skills / activation order:** `spec-to-architecture` -> `expo-overview` -> `layered-testing` -> `react-native-best-practices`. Use §6 responsibilities in that order; each owner supplies the applicable outputs below.  
**Scope:** Release preflight/engine guard, version/build identity, maintainer-owned signing, local Gradle APK, metadata/signature/content checks, exact-artifact API34/API33 verification and submission documentation.  
**Out of scope:** Fake production engine, Expo Go/Metro-dependent submission, new release/deploy automation, CI artifact uploads, committed APKs/keys or unapproved publication.  
**Expected files and modules:** app.config.js/package version as approved; scripts/release-android.mjs or minimal equivalent and targeted signing/config helper only if necessary; README/release notes/AI_ASSISTANCE.md; ignored release-output location and verification manifest. No GitHub workflow changes.  
**Estimated complexity:** Medium.

#### Stage 1 — Design

Entry: §7 Design entry and this PR's dependencies/decisions are satisfied.

- Freeze approved requirements/results and all release blockers; select actual version/versionCode, supported ABIs, final signing identity and authorized handoff channel.
- Review production-vs-verification entry/config/import graph and deny Fake, debug routes and source-map/token leakage.
- Define clean install, cold start, matched-signature upgrade/persistence and exact SHA testing on both APIs; no re-signing or asset modification afterward.

- Monitoring design: Freeze monitoring.md release/environment/real-engine configuration, actual participant report and query evidence; distinguish evaluation APK/source from exact final production binary and its synthetic smoke window.

Exit: scoped contracts, affected modules/data flow, acceptance criteria and the
following test matrix are agreed; blocking assumptions resolved before coding.

#### Stage 2 — Coding

Entry: Design exit met. Ordered work:

1. Implement minimal release helper using existing Prebuild/Gradle path, fail closed on verification variant/Fake/test-support or missing private signing configuration.
2. Build one production candidate, sign through approved local secure mechanism and record certificate fingerprint/version/SHA; do not expose credentials or require EAS Cloud.
3. Prepare human-readable install/build/known-limitations/evidence manifest and distribution package outside Git. No code change after freeze without affected re-verification.

4. Monitoring implementation: Preserve the verified minimal Sentry manual-event adapter/release association and fail-closed test exclusion in the final build. Package actual evaluation findings/limitations/improvements with handoff docs; no new provider, session tracking or event queue.

Exit: the scoped capability is integrated/buildable, public boundaries hold and
the diff has no speculative functionality or unrelated refactor.

#### Stage 3 — Test

Entry: relevant code/increments can be executed; tests may guide coding iteratively.

| Boundary | Expected tests/output |
| --- | --- |
| Domain / unit | Release preflight rejects wrong entry/variant/engine, absent signing and forbidden test dependencies without real credentials; preserve all previous suites. |
| Data / cross-layer integration | Full regression/source traceability, packaging/native dependency manifest and no external runtime prerequisite. |
| Presentation / regression | Final launcher/app identity and real full-flow smoke; no debugging/error-injection interface left in final artifact. |
| Native boundary | Exact signed final APK on API34 and API33: clean install/cold start with Metro stopped, offline OCR/data/search, restart and compatible upgrade; full required native/privacy gates. |
| Application telemetry / evaluation | MON-RELEASE: reject Fake/test initialization, bad environment/unknown events/private attributes and wrong engine; no-DSN/telemetry failure regression. All automated tests use FakeTelemetry/Noop with no SDK network. |

Commands: Q + ALL + ARCH + RBUILD/VERIFYAPK (§27); actual final install/launch/environment routines (§17); inspect matching CI QA build without confusing its artifact/signature with the final APK.
Exit: applicable suites executed successfully with real/mock boundaries labelled;
failed assertions are repaired, not weakened. Unavailable groups have an explicit reason.

#### Stage 4 — Verify

Entry: applicable Test stage succeeds. **Emulator verification: Required.**

- Static gates: applicable Q/ARCH and test commands above; validate acceptance and privacy.
- Build/reuse: One final local production Gradle build/signing pass after gates; rebuild only for actual changes/failures, invalidating affected evidence.
- Device scenarios: EMU-029/030/031/032; Gate G on exact final SHA, all other gates remain satisfied.
- Evidence: Final APK path/size/SHA256/version/application ID/min/target/ABI/certificate/embedded bundle, engine guard, per-API standalone/upgrade results, backend/monitoring/privacy evidence and manual handoff record.
- Blocking conditions: Any missing required feature/test/CI/runtime/monitoring/backend/privacy evidence, Fake selection, missing signing, unavailable API33 or dependency on Metro/Expo Go.
- Monitoring/evaluation gate: EMU-029/030/032 separately verify final production configuration/release/engine/privacy and test exclusion. Reconcile the actual >=5 participant report and validated metrics; do not relabel synthetic final smoke as evaluation or claim unconfigured crash-free sessions.
- Responsibilities: author runs checks; affected module/native/design reviewer
  independently examines the applicable evidence; maintainer checks CI/base.

Exit: required local checks are Passed; no mandatory Failed/Blocked result is
mislabelled ready. Conditional/Not Applicable checks include the stated rationale.

#### Stage 5 — PR

Entry: Verify exit met. Proposed commit: `release(mobile): prepare verified standalone Android APK`.
Use the §7 PR body, attach actual tests/device/build evidence, link prerequisite
PRs and update AI_ASSISTANCE.md for significant AI contributions. Inspect the
existing Android APK verification job when path filters trigger. A docs-only
result may be Not Applicable only after checking actual changed paths/run state.
Reviewer checklist: scope/AC, A§ boundaries/contracts, negative tests, privacy,
recorded device classification, CI result and regression impact. Human approval
is required; never automatically merge.

Monitoring/evaluation reviewer evidence: Attach final config/engine/environment/release evidence, actual evaluation report/queries/count denominators/limitations and human-reviewed improvement/retest disposition; retain exact-APK identity and signing requirements.

Exit: the PR contains complete evidence/dependency/disclosure links; required CI
has passed and reviewers have approved it before a maintainer may merge manually.
A draft or pending review is not a completed PR stage.

**Acceptance criteria:**

- [ ] AC-21.1: The exact final signed APK contains approved MVP/native modules and only production OCR, with JS/assets bundled.
- [ ] AC-21.2: It installs/cold-starts and runs required offline/persistent workflows on API34 and API33 with Metro stopped.
- [ ] AC-21.3: Signing/version/SHA/metadata/privacy/evidence and authorized distribution instructions are complete; no APK/secret is committed.

- [ ] AC-21.4: Final production monitoring/privacy/release/test isolation and actual external-participant metric analysis are verified, with candidate-vs-final artifact evidence clearly separated.

**Definition of Done:** all above ACs and applicable §25 gates met, evidence tied
to tested source/build, CI truthfully recorded and human review approved.

**Risks and limitations:** Signing mismatch can invalidate upgrade tests; final artifact changes invalidate earlier hashes/evidence. Release maintainer and human reviewers own final approval/handoff.

**Capabilities unlocked:** Gate G and a submission-ready APK only after actual evidence and approval; no automatic distribution/merge.

## 14. Shared Testing Strategy

### Command profiles and result recording

All commands below are **future implementation commands**, not executions in this
planning task. Existing scripts are identified explicitly; proposed scripts must
be implemented/tested by their owning PR before another PR invokes them.

| Profile | Commands / availability | Expected verification output |
| --- | --- | --- |
| Q0 | Existing `npm run typecheck`, `npm run lint`, `npm run config`; `npx --yes expo-doctor@1.21.9` matches existing CI; `npx expo install --check` for dependency changes | Actual exits/output with source/lock versions; installation required first |
| Q | Q0 plus applicable established tests and ARCH | No silently ignored errors; no global tool installation |
| U | Proposed PR-02 `npm run test:unit -- --runInBand` | Pure rule/adapter/error/privacy tests with controlled clock/IDs/native boundaries |
| I | Proposed PR-02 `npm run test:integration -- --runInBand` | Real use cases/repositories where possible; identify host SQLite, file/network/native doubles |
| P | Proposed PR-02 `npm run test:components -- --runInBand` | Compatible RNTL behavior/state tests, not implementation-only/snapshot assertions |
| ALL | Proposed PR-02 `npm run test:ci` | Non-interactive substantive suites; no pass-with-no-tests or production network calls |
| ARCH | Proposed PR-02 `npm run check:architecture` | Pure Domain/public feature imports, no cycles/Core-to-feature/Domain-to-UI/factory violations |
| B0 | Initial normal native Prebuild/Gradle release build (§27) | Real baseline APK/config metadata, not only JS transpilation |
| B1 | Native dependency/config fingerprint changed -> rebuild/install appropriate binary | Matching ABI/native modules; no stale binary used as verification |
| B2 | JS-only change with compatible installed development binary -> Metro reload/reconnect | Exact JS source/lock/native fingerprint recorded; CI still builds relevant code once |
| VBUILD | Proposed PR-03 `npm run android:verify:build`; `npm run android:verify:start` | Isolated debug verification target, proposed ID/name and controlled engine composition |
| RBUILD | Proposed PR-21 `npm run build:android:release` | Production preflight, generated native config, Gradle release, private signing and evidence manifest |
| VERIFYAPK | SDK metadata/signature/embedded JS/alignment/hash checks (§27) | Actual package/version/min/target/ABIs/certificate/hash, no inferred runtime success |

Use `--runTestsByPath` with actual changed test paths through the configured Jest
scripts for targeted iteration. PR-02 must document exactly how the selected
compatible Jest version partitions U/I/P; no suite is claimed present beforehand.
If a group does not exist yet, record Not Applicable with reason, not a fake Passed.
Run full relevant suites once at Verify after targeted tests stabilize. Re-run
when new changes/failures warrant it; do not repeat full native builds for prose.

### Boundary matrix

| Test category | Real behavior | Controlled substitutes / limitation |
| --- | --- | --- |
| Domain Unit | Rules, validation, use cases, lifecycle/query/subject errors | Fake repository/engine/time/IDs; no mobile app, native SDK or backend required |
| Data Unit | DTO/row parsing, normalization/serialization, safe errors | Explicit input/native/transport results; no proof of native runtime |
| Repository Integration | SQLite transaction/projection/receipt and file protocol | Host SQLite/files only prove that boundary; actual Expo database/files verified separately on device |
| Presentation | Real reducers/hooks/components and observed actions/states | Native/navigation contracts mocked where appropriate; screenshots and actual gestures separate |
| Cross-feature | Public module APIs, real Library/worker/Search/Capture interactions | Fake engine/network/acquisition fixtures named; no deep imports or test-only business workflow |
| Native/API34 | Actual SDK/model/files/DB/permission/clipboard/gesture operations | Controlled synthetic/consented images; emulator camera is not physical optics |
| API33 | Actual compatible production candidate/final APK runtime | Requires confirmed API33 environment; cannot be substituted by metadata/API34 |

Reuse A§19 scenario IDs T-CAP, T-SAVE, T-OCR, T-SEARCH, T-LIB, T-SUB, T-META,
T-DEL, T-UI, T-CAT and T-ARCH. Add concrete test file/case references as PRs land.
Every test records source/build/fixture, real-vs-mocked boundary and actual result.
Never weaken tests to pass CI, use arbitrary delays, production services/private
documents, or coverage-only assertions. Coverage targets apply only if the course/
team actually requires them; percentages without meaningful tests do not satisfy DoD.

### Monitoring test overlay (approved amendment)

Instrumented PRs also execute monitoring.md MON-* scenarios with FakeTelemetry:
exact name/attribute allowlist, authoritative commit/accepted timing, negative/
cancel/stale/no-text semantics, receipt/retry/batch deduplication, monotonic timing,
Noop/throwing adapter, private-data rejection and **no real network**. Pure Domain
has no Telemetry/Sentry dependency. Feature tests use FakeOcrEngine where relevant;
all Fake compositions inject Fake/Noop telemetry for Save/Search too.

PR-07 establishes these fixtures/contracts without actual SDK receipt claims.
PR-18's controlled API34 real-SDK checks separately prove success/failure receipt,
final metadata/privacy, account numeric queries/dashboard or supported report,
environment/release filtering and collection limits. PR-19's >=5 actual external
participants and actual metric analysis are human evaluation, not a mocked test
suite or emulator automation. PR-21 verifies final production configuration and
reviews evidence. No synthetic data substitutes for actual evaluation results.

## 15. FakeOcrEngine Strategy

### Introduction and deterministic contract

PR-03 provides Fake through the exact A§11 OcrEngine contract. PR-11 composes it
with real SQLite processing/runner in tests; PR-12 proves the full UI retrieval
flow. PR-04/16 native work is not a dependency of these deterministic results.

| Fixture behavior | Control / assertion |
| --- | --- |
| Success | Fixed text for an immutable fixture image key; assert persisted text/search matches that document |
| No text | Empty/whitespace result -> persisted no_text; metadata/title still discoverable |
| Failure | Safe RecognitionFailed outcome; original remains readable and retryable |
| Delay | Explicit deferred completion/release control, not a wall-clock sleep |
| Retry | First attempt failure, next explicit attempt success; verify attempt IDs and no repeated mount-triggered work |
| Multiple documents | Per-image scripted outcomes, serial worker and independent states; deterministic order asserted |
| Restart | Persistent Library claim/owner state and verification fixture manifest survive process restart; new process reconstructs Fake, never expects an old Promise to survive |
| Races | Release stale completion after deletion/image-generation change; assert no resurrection/overwrite; duplicate retries cannot claim twice |

Use immutable image-key -> scenario mapping registered by the test driver and
controlled per-attempt outcome sequences. Do not infer Fake behavior from user
titles, fabricate OCR words in production, or change Domain entities to carry test
flags. Unit tests use in-memory fixtures. Restart device cases may persist a tiny
verification-only fixture manifest inside the isolated test app's storage; never
use it as production job truth or a generic scenario/plugin framework.

### Approved debug verification target — conditional H-TEST decision

Architecture defines test injection but **no existing dedicated test APK/profile**.
To execute Gate D on the emulator without a real model, this plan recommends one
review-gated **debug verification composition**, using the same module factories,
repositories/screens and a distinct entry. It is justified for native storage
probes and deterministic device flows, not as a second product implementation.

- Proposed identifier `com.smartstudyscanner.mobile.test`, name
  `Smart Study Scanner (Verification)`, visible verification/Fake label.
- Proposed entry `test-support/native/entry.tsx`; normal production main remains
  `index.ts` and must have no transitive `test-support`/Fake dependency.
- PR-03 must derive a supported entry mechanism from the **installed SDK**. A
  small helper can use an isolated verification build workspace/manifest with the
  alternate main and build-time app identity. Do not invent an Expo config field
  or mutate/commit the normal package main to run a test.
- Reuse one installed verification debug binary while native fingerprints match;
  Metro serves that explicit entry/source snapshot. Its APK may depend on Metro
  and is never the standalone submission. No separate standalone Fake release APK
  is required by this plan, and no new EAS profile/cloud service is necessary.
- Disable Sentry initialization/real network in every automated/Fake composition,
  even if a DSN is inherited; use FakeTelemetry or Noop for all events. Native production-engine
  factory initialization must never occur in Fake tests, even if the binary also
  contains the native package. Assert this with a spy/guard.
- Production uses a separate explicit composition with real adapter (or honest
  unavailable state before PR-16), not a runtime/public `EXPO_PUBLIC_*` engine flag.
- Release preflight rejects verification variant/main/Fake imports or engine
  descriptor and missing model binding; final APK identity/contents are inspected.
  Separate filenames/install IDs prevent a test artifact replacing the production
  app. Unknown build variants fail closed.

If H-TEST is not approved, do not implement this configuration automatically.
Keep pure Fake suites and obtain an approved device-test approach before Gate D;
do not mark Gate D Not Applicable merely because the native engine later works.
This is a clearly recorded test-configuration decision, not a hidden architecture
rewrite. See [Expo custom entry guidance](https://docs.expo.dev/router/installation/)
when implementing; preserve single root registration and existing Sentry startup.

## 16. Verified Local Android Environment

Planning performed only non-destructive reads. The developer's previously verified
values below were rechecked where indicated; **no app installation/launch/test**
was performed during this planning task.

| Component | Observation / status |
| --- | --- |
| Host | Windows; Android Studio/SDK already installed according to developer; no reinstall/config change |
| ADB | `1.0.41`, build `37.0.1-15733141`; planning `adb version` Passed |
| ADB executable | `C:\Users\ACER\AppData\Local\Android\Sdk\platform-tools\adb.exe` |
| PATH availability | Developer verified; plan command examples use this explicit path or confirmed `adb` |
| Emulator | `emulator-5554`, state device; `adb devices -l` Passed during planning |
| Runtime | API **34**, x86_64, boot completed `1`; getprop rechecks Passed |
| ADB input | Developer previously verified Home key; not repeated because planning is read-only |
| Node | Planning read reports `v22.17.1` |
| Default Java | Planning read reports **24.0.2**; CI uses Java17. Verify resolved Gradle/AGP support in PR-01 and choose an appropriate per-process JDK; no configuration change here |
| SDK local packages | Planning inventory shows `platforms/android-37.0` and `build-tools/36.0.0`. CI requests build-tools37.0.0; verify/install only necessary missing package in PR-01, not Studio/ADB again |
| API33 environment | Not confirmed. Required final compatibility prerequisite, currently Blocked |
| App/runtime/build evidence | Not Run. ADB readiness is not evidence that Smart Study Scanner is installed or works |

ADB/build-tools version numbers do not select emulator OS level. Recheck serial,
boot/API/ABI and permissions before **every** verification session. The agent can
currently read the ADB environment; future sessions can still lose access or the
emulator can stop. Report actual failure instead of treating historical access as
permanent. Registry/GitHub/Sentry restrictions in older README evidence were not
retested by installing/logging in during planning; PR-01/18 must recheck when needed.

## 17. Emulator Verification Strategy

### Session and evidence protocol

1. Confirm device/API/boot/ABI and explicitly choose `-s`; never auto-pick another
   connected device. Use existing API34 emulator for ordinary work.
2. Record source SHA, lock/native fingerprint, app ID/version/engine/variant,
   installed binary and Metro JS source when applicable. Rebuild only on changed
   native config/dependencies or release needs; old native binaries are not valid
   proof for new native code.
3. Use synthetic/licensed fixtures and app-specific reset procedures. Clean
   uninstall/data clear is only for an explicitly disposable test install, after
   confirming no personal data; preserve prior evidence and test upgrade separately.
4. Interact through observed UI hierarchy/coordinates and inspect resulting state,
   screenshots, persistent data and relevant logs. A successful tap command alone
   proves neither behavior nor an automated UI test suite.
5. Keep expected outcomes/actual results separate. Record Failed/Blocked with
   reproduction and safe evidence, repair at owning module, rerun affected cases.
6. Restore test-altered radio/permission/fixture state. Keep only relevant redacted
   evidence outside Git or in approved small review artifacts; never raw personal
   logs/images/APKs in commits or CI artifact storage.

### Environment, install and actual launch component

These commands are a **future test runbook**, not actions executed by this task:

```powershell
$adbScanner = 'C:\Users\ACER\AppData\Local\Android\Sdk\platform-tools\adb.exe'
$scannerSerial = 'emulator-5554' # reselect explicitly from devices output
& $adbScanner devices -l
& $adbScanner -s $scannerSerial shell getprop ro.build.version.sdk
& $adbScanner -s $scannerSerial shell getprop ro.product.cpu.abi
& $adbScanner -s $scannerSerial shell getprop sys.boot_completed
# Set from the inspected APK/manifest. Current normal config uses this ID:
$scannerAppId = 'com.smartstudyscanner.mobile'
# Verification target, only after PR-03 approval/build: com.smartstudyscanner.mobile.test
& $adbScanner -s $scannerSerial install -r $scannerApkPath
if ($LASTEXITCODE -ne 0) { throw 'APK installation failed; do not continue as passed' }
$scannerResolved = & $adbScanner -s $scannerSerial shell cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.LAUNCHER $scannerAppId
$scannerComponent = ([string]($scannerResolved | Where-Object { $_ -match '^[A-Za-z0-9_.$]+/[A-Za-z0-9_.$]+$' } | Select-Object -Last 1)).Trim()
if (-not $scannerComponent) { throw 'No verified launcher component' }
& $adbScanner -s $scannerSerial shell am start -n $scannerComponent
```

`scannerApkPath` must be the verified existing artifact chosen for the case;
§27 defines its discovery/metadata. The current application ID is sourced from
app.config.js, while the launch Activity must be resolved from that actual build.
Do not assume `.MainActivity`. Handle signing/version mismatch by the approved
clean-test or matched-key upgrade protocol, not silent uninstall of real data.

### Inspection, interaction, restart and logs

```powershell
# Dedicated fixture/evidence folder; do not overwrite arbitrary user files.
& $adbScanner -s $scannerSerial shell mkdir -p /sdcard/scanner-verification
& $adbScanner -s $scannerSerial shell uiautomator dump /sdcard/scanner-verification/window.xml
& $adbScanner -s $scannerSerial pull /sdcard/scanner-verification/window.xml $scannerEvidenceDirectory
& $adbScanner -s $scannerSerial shell screencap -p /sdcard/scanner-verification/screen.png
& $adbScanner -s $scannerSerial pull /sdcard/scanner-verification/screen.png $scannerEvidenceDirectory
# Derive coordinates from the observed hierarchy/screenshot, not this document.
& $adbScanner -s $scannerSerial shell input tap $scannerTapX $scannerTapY
& $adbScanner -s $scannerSerial shell input swipe $scannerX1 $scannerY1 $scannerX2 $scannerY2 500
# Focus the real field first; ASCII fixtures avoid adb input Unicode limitations.
& $adbScanner -s $scannerSerial shell input text 'Lecture%sFixture'
& $adbScanner -s $scannerSerial shell input keyevent 4
& $adbScanner -s $scannerSerial shell am force-stop $scannerAppId
& $adbScanner -s $scannerSerial shell am start -n $scannerComponent
$scannerPid = ([string](& $adbScanner -s $scannerSerial shell pidof -s $scannerAppId)).Trim()
if ($scannerPid) { & $adbScanner -s $scannerSerial logcat -d --pid=$scannerPid -v threadtime }
& $adbScanner -s $scannerSerial logcat -d -b crash
```

Use Unicode fixtures via approved clipboard/test-data mechanisms when validating
Vietnamese, not an assumption that `adb input text` types every character correctly.
Record a test-time window and relevant package/PID stack for crash evidence;
new process means new PID. Inspect/redact crash buffer locally rather than attach
whole system logs. Do not clear unrelated device logs merely for convenience.

Seed Gallery with known test images using `adb -s ... push` into a dedicated
`/sdcard/Pictures/scanner-fixtures/` folder and refresh/select through the platform
media picker. Record exact source/attribution/hash and media indexing success.
Camera emulator tests use its available virtual source/controlled fixtures;
focus/glare/real board readability/flash require physical-device cases.

For offline cases, record prior connectivity, disable applicable networks through
observed Android controls/available ADB commands, verify the device is actually
offline (airplane icon alone is insufficient, Wi-Fi may remain active), then test
fresh-launch recognition/local flows. Restore prior connectivity afterward.
No network-toggle command is executed in this planning task.

Emulator classification per PR: Required for runnable startup/navigation/UI/native/
storage/OCR/search/backend/release changes; Conditional for isolated tooling with
no runtime impact; Not Applicable only with a justified pure-doc/test/domain-only
scope. All feature PRs here are Required. PR-02 is Conditional. Documentation-only
evidence in PR-20 still contains a Required actual runtime gate.

## 18. Progressive Emulator Verification Gates

| Gate | Owning PR(s) | Observable acceptance | Initial state |
| --- | --- | --- | --- |
| A0 baseline | PR-01 | Existing app installs/launches/renders without DSN/startup crash; no navigation claim | Not Run |
| A foundation | PR-07, baseline retained | Single initialization, real tab/stack navigation, native UI/safe areas and no startup crash | Not Run |
| B local persistence | PR-05 platform, PR-06 completion | Real SQLite/migration + public document creation/permanent image/index survive force-stop/reopen | Not Run |
| C capture/management | PR-08/09/10, PR-13/14/15 extensions | Subject assignment, Gallery/Camera permission/review/Save/Library/Preview; later editing/deletion/zoom/batch regressions | Not Run |
| D deterministic OCR | PR-03 setup, PR-11 processing, PR-12 complete | Same-app import/review/Save -> controlled OCR -> persisted text -> Search -> Preview; empty/error/retry/restart; no real model required | Not Run |
| E production OCR | PR-04 component proof, PR-16 completion | Real bundled native model, fresh offline recognition, failures/retry/persistence/search; accuracy measured separately | Not Run |
| F complete MVP/evaluation | PR-19, with PR-17/18 evidence | Approved API34 journeys + actual monitored interaction/reliability analysis + >=5 non-team participant tests. Human evaluation is separate from emulator proof | Not Run |
| API33 prerequisite | PR-20 | Actual production candidate runtime on confirmed API33, not inferred from minSdk/API34 | Blocked: environment unconfirmed |
| G standalone final | PR-21 | Exact final signed production APK on API34/API33, Metro stopped, real engine, bundled JS/assets and all release gates | Not Run |

Gate B via a public-operation verification probe is native persistence evidence,
not a user-facing Gallery flow. Gate D partial processing in PR-11 is not complete
until Search exists in PR-12. Gate E early native recognition is not full app
integration until PR-16. A later source/native/signing change invalidates affected
evidence; gate ownership includes targeted regression after each such change.

## 19. Emulator Test Case Inventory

Monitoring overlays below extend the existing cases; they do not create another
emulator suite or change their Not Run status. Local deterministic observations
use FakeTelemetry, never real Sentry; actual SDK transmission is isolated to the
authorized EMU-024 environment and separately approved final smoke window.

| Cases / PRs | Additional monitoring verification |
| --- | --- |
| 007 / PR-07 | Typed injection/Noop, absent DSN and throwing telemetry preserve startup/navigation |
| 009/010 / PR-09 | Post-commit new Save vs receipt/validation/cancel/unresolved exclusions; safe source/error fields |
| 011/012 / PR-10 | Common Camera source classification; no review/permission/retake duplicate counts |
| 013/014 / PR-11 | Fake success/no_text/failure/deferred/retry/restart events, accepted CAS/requeue, monotonic boundaries and stale/deleted exclusions |
| 015/016 / PR-12 | Latest accepted initial query, numeric duration/page count/scope; no keystroke/query content/refresh/pagination counts |
| 020 / PR-15 | Per-document batch counts and receipt/partial-retry/restart deduplication; no batch summary |
| 021 / PR-16 | Real production engine classification; Fake traffic cannot transmit; accuracy benchmark remains independent |
| 022/023 / PR-17 | New local Catalog import count/conclusive failure, no GET-load/no-change replay misclassification |
| 024 / PR-18 | Actual success and failure SDK receipt, final metadata, aggregation/query/filter/quota/sampling audit |
| 025/026 / PR-19 | Complete device journeys/observations; >=5 external-participant study and actual metric analysis recorded separately |
| 029/030/032 / PR-21 | Exact final production engine/adapter/release/privacy/test exclusion; distinguish evaluation candidate and final artifact |

All cases start Not Run. Available ADB environment evidence is not application-case
execution. API33/physical prerequisites remain explicit blockers until allocated.
Follow §17 for safe reset, observed UI interaction, evidence and state restoration.

### EMU-001

**Test ID:** EMU-001  
**Related PR:** PR-01  
**Requirement:** Foundation / empty DSN  
**Objective:** Verify baseline installation and startup.  
**Environment:** Normal baseline APK, engine not implemented.  
**Preconditions:** Baseline installable APK and ENV verified; no DSN; no existing personal dataset.  
**Test data:** Synthetic empty installation.

**Steps:**

1. Install verified baseline APK and resolve its actual launch component.
2. Launch, inspect visible scaffold and filtered current-process/crash logs.
3. Force-stop and relaunch without a DSN.

**Expected result:** Scaffold opens and stays responsive without SDK/DSN startup crash. No feature/navigation/API33 claim.

**Evidence:** Install exit, source/APK hash, launch screenshot and relevant crash-window review. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** 2026-12-12 API34 emulator-5554; APK d275102d02d0b38b2a796f79264570291f0ba5b074718716a9c7796bf50dbab1 installed successfully. Resolved .MainActivity; first cold launch1759ms/PID21895; force-stop confirmed absent, second cold launch520ms/PID22211. Both layouts rendered the source scaffold, screenshot visually inspected, filtered crash buffers empty and no JS/native startup failure observed in the bounded window. No Metro listener/ADB reverse; installed SHA matched local APK. See [evidence](../docs/baseline-verification.md).  
**Status:** Passed (Gate A0 only; no feature/API33 claim).

### EMU-002

**Test ID:** EMU-002  
**Related PR:** PR-03  
**Requirement:** F2 testability / H-TEST  
**Objective:** Verify isolated Fake composition and production exclusion.  
**Environment:** Verification debug APK, API34, Fake.  
**Preconditions:** H-TEST approved; helper/entry/identity guard implemented.  
**Test data:** Success/empty/failure fixture manifest.

**Steps:**

1. Inspect package/name/debug metadata and confirm distinct verification installation.
2. Open the labelled verification host; run controlled Fake contract outcomes.
3. Run production preflight negative checks against verification/Fake selection.

**Expected result:** Fake needs no native model/network; test identity/label are explicit and production rejects test graph.

**Evidence:** Metadata/guard output, host screenshot and Fake/native-factory-not-called assertion. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-003

**Test ID:** EMU-003  
**Related PR:** PR-04  
**Requirement:** F2 / US-03 / early Gate E  
**Objective:** Prove bundled native model component offline.  
**Environment:** Verification target with real native adapter, API34.  
**Preconditions:** Exact native package built; controlled clean dataset; model must be bundled.  
**Test data:** Licensed English/Vietnamese image, blank image, malformed input.

**Steps:**

1. Start offline before first recognition in a fresh test install.
2. Run actual adapter on each fixture through the native probe.
3. Repeat calls/orientation cases, inspect resources and close/disposal.

**Expected result:** Real text/empty/error results follow contract without downloading a model; resources remain bounded.

**Evidence:** Resolved model/native versions, screenshots/safe result assertions, timing/size/resource notes. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-004

**Test ID:** EMU-004  
**Related PR:** PR-05  
**Requirement:** Local DB/files foundation / Gate B  
**Objective:** Verify real native SQLite, FTS and private files.  
**Environment:** Verification debug target, API34.  
**Preconditions:** Storage native modules and migration probes installed.  
**Test data:** Small generated image, fresh DB and prior-version fixture.

**Steps:**

1. Open/migrate fresh and controlled prior-version test DBs.
2. Create/query FTS and copy/finalize an app-owned image through public storage probes.
3. Restart/reopen and exercise a controlled failing migration without deleting data.

**Expected result:** Real native DB/FTS/file persistence works; migration failure is safe and non-destructive.

**Evidence:** Schema/FTS/readback assertions, restart screenshot and safe failure record. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-005

**Test ID:** EMU-005  
**Related PR:** PR-06  
**Requirement:** F1.5 / Gate B  
**Objective:** Verify public durable Save and reopen.  
**Environment:** Verification target, API34, no OCR dependency.  
**Preconditions:** Library factory and native storage ready.  
**Test data:** Controlled reviewed image, title and subject fixture.

**Steps:**

1. Invoke the public Save command through the verification driver.
2. Read its ID/metadata/title projection and actual image through normal query/image-loader ports.
3. Force-stop/relaunch and requery the same ID.

**Expected result:** One saved document and permanent image/title index survive restart with pending OCR.

**Evidence:** Known fixture ID/receipt/status assertion and matching Preview/probe screenshot. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-006

**Test ID:** EMU-006  
**Related PR:** PR-06  
**Requirement:** F1.5 / failure integrity  
**Objective:** Verify Save compensation and idempotent retry.  
**Environment:** Verification target, API34.  
**Preconditions:** Controlled file/DB fault hooks exist only in test composition.  
**Test data:** Same-ID save request, failed copy/DB/ack cases.

**Steps:**

1. Inject each supported failure boundary without filling unrelated device storage.
2. Retry the identical intended ID after failure or ambiguous acknowledgement.
3. Inspect saved rows/index/receipt and referenced/private orphan handling.

**Expected result:** No false success, duplicate, overwritten master or lost draft; mocks/fault injection labelled accurately.

**Evidence:** Per-boundary command/result log and count/receipt/file-integrity assertions. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-007

**Test ID:** EMU-007  
**Related PR:** PR-07  
**Requirement:** F4.1 / Gate A  
**Objective:** Verify actual shell, navigation and startup lifecycle.  
**Environment:** Normal/verification compatible build, API34.  
**Preconditions:** Router/shell/bootstrap integrated; fresh empty library.  
**Test data:** Empty DB, large text setting where safe.

**Steps:**

1. Launch and navigate available Library/Subjects/Search shell routes.
2. Exercise Back and background/resume; observe initialization counts/error retry.
3. Inspect safe areas, tabs, accessibility and no-DSN behavior.

**Expected result:** One application graph and valid available states; no double root or inaccessible controls.

**Evidence:** Native screenshots, lifecycle assertions and filtered startup logs. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-008

**Test ID:** EMU-008  
**Related PR:** PR-08  
**Requirement:** F4.2/F4.3 / US-05  
**Objective:** Verify subject management and non-destructive deletion.  
**Environment:** Normal/verification build, API34.  
**Preconditions:** Subject UI ready; seeded public Library fixtures for contained-document case.  
**Test data:** Blank/duplicate/new names and two subject fixtures.

**Steps:**

1. Create/rename/cancel subjects and sort Name/Created; inspect target menus.
2. Delete a subject containing controlled documents after confirmation.
3. Restart and browse Uncategorized/counts.

**Expected result:** Validation and caller identity are correct; documents/images/OCR remain, counts reflect actual data.

**Evidence:** Form/menu/confirmation/screenshots and real persisted count/unassignment assertions. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-009

**Test ID:** EMU-009  
**Related PR:** PR-09  
**Requirement:** F1.1/F1.5/F4.1/F5.1 / FLOW-02  
**Objective:** Verify single Gallery to saved image workflow.  
**Environment:** Normal build, API34, OCR pending/unavailable honest.  
**Preconditions:** Seeded synthetic Gallery image; camera permission unavailable/denied if declared.  
**Test data:** Lecture Fixture JPEG with known appearance.

**Steps:**

1. Choose Gallery then cancel; confirm no new document.
2. Select image, review/change as needed, enter title/subject or create a subject.
3. Save, view the matching Preview and Library/Subject entry, restart.

**Expected result:** No camera permission needed; cancellation saves nothing; correct image/metadata persist and Back returns origin.

**Evidence:** Picker/review/Save/Preview screenshots, counts and restart readback. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-010

**Test ID:** EMU-010  
**Related PR:** PR-09  
**Requirement:** F1.5 / Save recovery  
**Objective:** Verify draft preservation and correct validation timing.  
**Environment:** Verification composition with controlled failure, API34.  
**Preconditions:** Single import draft and fault seam ready.  
**Test data:** Empty then valid title; one fail-then-success save.

**Steps:**

1. Focus/leave title field without Save and observe validation policy.
2. Attempt invalid Save, then enter valid metadata/create Subject.
3. Cause Save failure, retain/retry the same draft and verify resulting ID.

**Expected result:** Only valid committed Save navigates to Preview; title is not overwritten and failed work is retained.

**Evidence:** Error/retained-draft/retry screenshots plus one-ID receipt assertions. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-011

**Test ID:** EMU-011  
**Related PR:** PR-10  
**Requirement:** F1.2 / US-02 / FLOW-01  
**Objective:** Verify Camera intent/permission/retake and Gallery fallback.  
**Environment:** Normal build, API34 virtual Camera.  
**Preconditions:** Camera module configured; disposable permission state.  
**Test data:** Virtual-camera image and seeded Gallery fallback image.

**Steps:**

1. Open Camera through explicit user action, deny permission and use Gallery fallback.
2. Return, grant permission when requested and capture/retake/confirm.
3. Save through normal metadata path and reopen the photo.

**Expected result:** Permission timing/recovery and same save model work; hardware limitations are labelled.

**Evidence:** Permission/retake/review/Preview screenshots and no unexpected audio permission. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-012

**Test ID:** EMU-012  
**Related PR:** PR-10  
**Requirement:** F1.3  
**Objective:** Verify genuine crop/rotate/orientation.  
**Environment:** Normal/verification build, API34.  
**Preconditions:** Image editor ready.  
**Test data:** Known grid/orientation and EXIF fixtures.

**Steps:**

1. Review fixture, rotate and crop a known region.
2. Confirm saved output and reopen after restart.
3. Retake/Change photo and cancel a new draft without changing saved original.

**Expected result:** Transforms affect the reviewed master correctly; original Gallery file and existing saved document remain intact.

**Evidence:** Before/after fixture geometry and orientation screenshots/readback. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-013

**Test ID:** EMU-013  
**Related PR:** PR-11  
**Requirement:** F2.1/F2.2 / Gate D partial  
**Objective:** Verify success, no-text and failure states with Fake.  
**Environment:** Verification target, API34, Fake.  
**Preconditions:** Real runner/SQLite lifecycle and fixture controller ready.  
**Test data:** Three immutable keys with success/empty/failure outcomes.

**Steps:**

1. Import/review/Save fixtures using normal UI.
2. Release controlled recognition outcomes and inspect Preview/list statuses.
3. Browse failed/no-text originals and inspect persisted text/index.

**Expected result:** Independent durable completed/no_text/failed states, no image loss and no invented sample recognition.

**Evidence:** State/text/index assertions and matching status/image screenshots. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-014

**Test ID:** EMU-014  
**Related PR:** PR-11  
**Requirement:** F2 retry/recovery  
**Objective:** Verify delay, retry, duplicate claims and restart.  
**Environment:** Verification target, API34, Fake.  
**Preconditions:** Durable runner/fixture restart manifest ready.  
**Test data:** Held result; fail-then-success and multiple-document scenarios.

**Steps:**

1. Hold one recognition and attempt repeated Retry/navigation without duplicate processing.
2. Release failure, explicitly Retry, then release success.
3. Force-stop during a processing claim, relaunch and inspect bounded recovered work.

**Expected result:** One worker/guarded attempts, explicit retry and new-process recovery; no old Promise or terminated-job claim.

**Evidence:** Attempt/owner/state assertions and restart evidence. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-015

**Test ID:** EMU-015  
**Related PR:** PR-12  
**Requirement:** F3.1/F3.2/F3.3  
**Objective:** Verify local search scope/filter/clear semantics.  
**Environment:** Verification target, API34, Fake-known texts.  
**Preconditions:** Search/real FTS ready; subjects/dates controlled.  
**Test data:** Title-only, accented OCR and multi-match fixtures.

**Steps:**

1. Search globally then inside a Subject; use keywords and subject/date Apply.
2. Exercise Clear query, Clear dates and Clear filters independently.
3. Check punctuation/quotes/no-result/error/stale response, page/sort and return from Preview.

**Expected result:** Correct unique hits, title fallback, preserved intended scope/criteria and Unicode-safe native highlights.

**Evidence:** Criteria/result-ID assertions, filter/search/Back screenshots and query timing context. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-016

**Test ID:** EMU-016  
**Related PR:** PR-12  
**Requirement:** F1/F2/F3/F5 / Gate D  
**Objective:** Verify complete deterministic same-app OCR retrieval journey.  
**Environment:** Verification target, API34, Fake.  
**Preconditions:** Gallery/save/worker/FTS/Search/Preview integrated.  
**Test data:** Predictable OCR token unrelated to document title.

**Steps:**

1. Import/review/Save a controlled image through the real flow.
2. Release Fake text, search its unique token and open the matching image.
3. Repeat empty/failure/Retry and force-stop/reopen persisted results.

**Expected result:** Full Fake workflow works without Google/model/Internet; image remains available on failure and retrieval survives restart.

**Evidence:** End-to-end screenshots, stable IDs/text/index and restart results. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-017

**Test ID:** EMU-017  
**Related PR:** PR-13  
**Requirement:** F4.4 / FLOW-07  
**Objective:** Verify metadata editor and count/search refresh.  
**Environment:** Normal/verification build, API34.  
**Preconditions:** Editor and real repository ready; search suite available when merged.  
**Test data:** Saved document with completed Fake/real OCR.

**Steps:**

1. Edit title/subject from Preview, cancel and confirm no mutation.
2. Save an edit, inspect caller/list/count/title query and persisted OCR.
3. Simulate revision/write failure and preserve the edit draft.

**Expected result:** Metadata/index/count update atomically; OCR/image unchanged; correct origin restored.

**Evidence:** Editor/return screenshots and record/projection/OCR revision assertions. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-018

**Test ID:** EMU-018  
**Related PR:** PR-13  
**Requirement:** F4.5 / OCR deletion race  
**Objective:** Verify confirmed delete, GC and stale result guard.  
**Environment:** Verification target, API34, delayed Fake.  
**Preconditions:** Deletion and safe GC implemented; disposable dataset.  
**Test data:** One saved document with held recognition and one control document.

**Steps:**

1. Cancel a delete first and confirm persistence.
2. Confirm deletion while recognition holds an image reference; release its old result.
3. Restart and retry GC/old save receipt, then inspect search/count/control image.

**Expected result:** No resurrection or stale index, cleanup retry is safe and control document remains intact.

**Evidence:** Confirmation/status screenshots, receipts/index/GC assertions and safe logs. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-019

**Test ID:** EMU-019  
**Related PR:** PR-14  
**Requirement:** F5.1/F2.2 / US-06  
**Objective:** Verify Zoom/Copy/expansion and origin restoration.  
**Environment:** Normal/verification build, API34.  
**Preconditions:** Preview/gesture/clipboard bindings ready.  
**Test data:** Long OCR text and global/scoped/date-filtered lists.

**Steps:**

1. Open Preview from each supported origin, Zoom/pan and return.
2. Expand/collapse complete OCR lines and Copy with real native confirmation; exercise copy failure in verification target.
3. Return to prior list/query/filter/scroll anchor and check deleted/missing-file recovery.

**Expected result:** Correct image/state retained; actual clipboard/gestures work; safe-area/accessibility and context survive.

**Evidence:** Rendered screenshots plus real interaction/clipboard readback where permitted. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-020

**Test ID:** EMU-020  
**Related PR:** PR-15  
**Requirement:** F1.4 / FLOW-03  
**Objective:** Verify batch order, partial failures and restart retry.  
**Environment:** Verification target, API34, per-item Fake.  
**Preconditions:** H-SCOPE approved; multi-image drafts and manifest ready.  
**Test data:** Ordered 3-5 fixtures; one controlled failing save.

**Steps:**

1. Select/review order, remove one item, set base title/Subject and import.
2. Interrupt after one document commit or inject an item failure.
3. Relaunch/retry remaining items, open batch Preview/Zoom and inspect counts/states.

**Expected result:** Stable numbering/order/IDs, preserved partial successes, no duplicate/resurrected documents and per-image OCR.

**Evidence:** Manifest/receipt/count assertions, partial-progress and batch-context screenshots. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-021

**Test ID:** EMU-021  
**Related PR:** PR-16  
**Requirement:** F2/F3 / Gate E  
**Objective:** Verify integrated production recognition offline.  
**Environment:** Normal production-mode candidate, API34, bundled real engine.  
**Preconditions:** Adapter/lifecycle/search ready; clean synthetic install and offline state.  
**Test data:** English/Vietnamese/blank corpus with known image IDs.

**Steps:**

1. Disable/verify network before first app recognition, then import/capture/review/Save.
2. Wait for actual persisted native result, search recognized text and Preview image.
3. Exercise empty/failure/retry/restart and record resource/quality measurements separately.

**Expected result:** No model download, real text/status/index persistence and correct image retrieval; no Fake marker/selection.

**Evidence:** Native/model/candidate metadata, real results, screenshots and measured corpus report. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-022

**Test ID:** EMU-022  
**Related PR:** PR-17  
**Requirement:** Backend import / F4  
**Objective:** Verify live selected subject import then offline use.  
**Environment:** Normal candidate, API34, approved HTTPS backend.  
**Preconditions:** H-CATALOG approved and real deployment reachable.  
**Test data:** Reviewed sample subjects; local renamed/conflicting subject fixture.

**Steps:**

1. Load actual GET /api/subjects and review mapped candidates.
2. Select/import, resolve duplicates explicitly and repeat import.
3. Restart offline and select imported subjects in Save/browse.

**Expected result:** Local UUID/provenance/count correctness, idempotency and offline availability; no remote write/key needed.

**Evidence:** Sanitized request route/status, local mapping/readback and offline screenshots. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-023

**Test ID:** EMU-023  
**Related PR:** PR-17  
**Requirement:** Backend failure isolation  
**Objective:** Verify failed catalog cannot break the local app.  
**Environment:** Verification/normal candidate, API34.  
**Preconditions:** Controlled invalid/timeout/server-error fixtures and offline state.  
**Test data:** Known local document and unmodified local subjects.

**Steps:**

1. Exercise timeout/server error/malformed response using controlled transport and label it as stubbed.
2. Attempt live refresh offline and inspect safe recovery/stale states.
3. Save/browse/OCR/search/Preview local data and verify imported/local counts remain correct.

**Expected result:** No corrupt imports or local-data changes on failure; offline workflow independent of backend.

**Evidence:** Safe error-state screenshots and local record/count invariants with real/stub boundary labels. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-024

**Test ID:** EMU-024  
**Related PR:** PR-18  
**Requirement:** Assignment 3 §4.3; monitoring.md MON-SDK-QUERY/PRIVACY/ISOLATION  
**Objective:** Verify actual success-event and technical-failure receipt, metric queries and privacy separately from deterministic mocks and actual participant evaluation.  
**Environment:** Existing API34 emulator, authorized content-free real-SDK candidate, real OCR engine if OCR is transmitted, environment=monitoring-verification and exact release/build/time window.  
**Preconditions:** PR-07 and feature observers landed; resolved SDK/options known; account Logs/query/privacy gates ready; approved DSN/project access; no user study data; no Fake composition initializes Sentry.  
**Test data:** Controlled safe Gallery image/native OCR fixture, known matching/nonmatching query fixtures (queries never sent), replayable Save receipt and reversible conclusive storage/import fault. Private sentinel values exist only in mocked tests.

**Steps:**

1. Run all deterministic MON-* applicable suites with FakeTelemetry/mocked transport: names, attributes, timing, dedup, cancelled/stale/replayed exclusions, no-op and failure isolation. These are not SDK-delivery evidence.
2. Recheck ADB/API/boot, install/launch the controlled build; record actual SDK/engine/release/APK/environment. Define the expected operation sequence/counts before execution.
3. Perform a new durable Gallery Save and successful completed Search; replay the Save receipt and repeat a stale/cancelled query acknowledgement. Capture locally expected emitted counts and confirm replay/excluded operations add no new event.
4. Exercise real OCR completion/no_text and valid retry where the native fixture supports it, plus a genuine controlled conclusive Save/import failure. Verify actual applied states; never fabricate an OCR failure to fill a chart or transmit Fake output as real recognition.
5. Inspect **actually received** success and failure Logs and sanitized final SDK/native envelopes, fixed names/numeric attributes/environment/release and absent forbidden metadata/content. Separate safe crash/ErrorReporter evidence from usage Logs.
6. Validate count/avg/P50/P95 and the documented rate numerator/denominator queries against received rows; verify no verification traffic appears in evaluation views. Use a supported complete report/export if a widget formula is unavailable, or mark the metric Blocked.
7. Exercise absent DSN, disabled collection, offline/SDK failure and resumed connectivity without changing business success; record actual delivery/drop/late behavior, quota/sampling/query/retention settings and remove/exclude all production test controls.

**Expected result:** Independently received success/failure signals and validated numeric/query evidence, privacy-safe final payloads, isolated synthetic data and unaffected local workflows. Required missing delivery/query/privacy proof is Blocked, not Passed.

**Evidence:** Actual log/query/dashboard references, local expected-versus-server-received counts, numeric samples/denominators, SDK/engine/release/APK/window, redacted envelope/metadata audit, quota/sampling/drop limits and test-build distinction. No mock dashboard values.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-025

**Test ID:** EMU-025  
**Related PR:** PR-19  
**Requirement:** F1-F5 / FLOW-01-09 / Gate F  
**Objective:** Verify complete production MVP journeys.  
**Environment:** Integrated production candidate, API34, real engine; Fake target only for deterministic cases.  
**Preconditions:** All feature/monitoring/catalog prerequisites merged and scope frozen.  
**Test data:** Controlled diverse corpus, subjects, dates and online samples.

**Steps:**

1. Execute both Camera/Gallery add-organize and browse/search-find-verify paths.
2. Execute edit/delete/subject/batch, all filter clears, retry and Back/context cases.
3. Restart and run core offline; then online catalog and backend-unavailable recovery.

**Expected result:** All approved journeys pass with correct persisted image/data; Fake/native/online evidence separated.

**Evidence:** Per-step actual results/screenshots/logs, build hash and full traceability review. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-026

**Test ID:** EMU-026  
**Related PR:** PR-19  
**Requirement:** Resilience/performance/accessibility  
**Objective:** Verify hard cases with declared fixture/device limits.  
**Environment:** Integrated candidate, API34.  
**Preconditions:** Safe fixture reset/fault controls; no personal data.  
**Test data:** Declared 1,000-document/10 MB OCR set, long text and bounded large images.

**Steps:**

1. Measure native local query latency with fixture/device definition, not perceived retrieval claims.
2. Test large text/keyboard/long lists, missing images and controlled storage/DB failure recovery.
3. Exercise foreground/restart/serial OCR in a timed 30-minute native session and inspect relevant crash/resource windows.

**Expected result:** No data loss/unbounded work; meaningful measurements and limitations, not assumed target success.

**Evidence:** Measured timing/memory/fixture sizes, screenshots and safe fault/crash results. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-027

**Test ID:** EMU-027  
**Related PR:** PR-20  
**Requirement:** Android13 runtime prerequisite  
**Objective:** Verify the integrated production candidate on API33.  
**Environment:** Actual confirmed API33 device/emulator, real engine.  
**Preconditions:** API33 environment allocated; no substitution by API34/minSdk.  
**Test data:** Same representative offline/management corpus as Gate F.

**Steps:**

1. Recheck selected serial/API33/ABI and inspect candidate APK metadata/signature.
2. Install/launch, test fresh offline native OCR and complete representative local journeys/restart.
3. Exercise permissions/recovery and record exact candidate/source/signing.

**Expected result:** Candidate actually functions on API33; metadata and API34 results are independent.

**Evidence:** API33 device properties, install/launch/flow results, screenshots and candidate hash. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-028

**Test ID:** EMU-028  
**Related PR:** PR-16, PR-20  
**Requirement:** F1.2/F1.3/F2 physical limits  
**Objective:** Verify real-camera quality and physical ABI/orientation.  
**Environment:** Available authorized physical Android device; preferably API33 for final compatibility coverage.  
**Preconditions:** Confirmed physical device/camera and consented images; not currently assumed available.  
**Test data:** Realistic board/slide/rotation/flash scenarios.

**Steps:**

1. Capture/refocus/retake and review/crop/rotate actual lecture-like material.
2. Save/recognize offline and inspect readability, memory and supported hardware controls.
3. Compare with controlled imported image and record hardware-specific limitations.

**Expected result:** Real capture integration works; handwriting/code/formulas/lighting limitations reported honestly.

**Evidence:** Device/API/ABI and physical fixture metrics/screenshots without publishing private material. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-029

**Test ID:** EMU-029  
**Related PR:** PR-21  
**Requirement:** Standalone final / Gate G  
**Objective:** Verify exact signed final artifact on API34.  
**Environment:** Final production APK, API34, real engine, Metro stopped.  
**Preconditions:** Final hash/signing/version recorded; disposable clean test install.  
**Test data:** Small approved regression corpus.

**Steps:**

1. Clean-install final artifact using approved fixture protocol, resolve launcher and cold-start with Metro stopped.
2. Run offline Save/OCR/search/Preview, restart/persist and approved online catalog behavior.
3. Compare package/engine/version/config and relevant crash/privacy evidence with release manifest.

**Expected result:** Self-contained production operation, no Expo Go/Metro/Fake/debug interface or missing native model.

**Evidence:** Exact final SHA, install/cold-start/flow evidence and metadata/release manifest. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-030

**Test ID:** EMU-030  
**Related PR:** PR-21  
**Requirement:** Standalone API33 / Gate G  
**Objective:** Verify the same signed final artifact on Android13.  
**Environment:** Exact same final SHA, confirmed API33 device, real engine.  
**Preconditions:** Gate F/PR-20 candidate evidence plus current API33 access; no new artifact modification.  
**Test data:** Same final small offline/online regression corpus.

**Steps:**

1. Confirm the APK hash equals EMU-029 artifact and device reports API33.
2. Clean-install/cold-start without Metro, test offline real OCR/retrieval/restart and relevant permissions.
3. Record actual results and blockers separately from candidate/metadata evidence.

**Expected result:** Final submission artifact functions on Android13; no inferred API33 pass.

**Evidence:** Same-SHA verification, API33 device/installation/flow screenshots and final checklist. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-031

**Test ID:** EMU-031  
**Related PR:** PR-21  
**Requirement:** Upgrade and persistent data  
**Objective:** Verify a matched-signature update preserves local data.  
**Environment:** Signed pre-release baseline and final APK, API34 plus applicable API33.  
**Preconditions:** Both builds signed with the approved same custodian key; version progression valid; fixture data only.  
**Test data:** Saved document/subject/OCR/index/receipts and known image.

**Steps:**

1. Install the compatible signed baseline and create/verify known local records.
2. Install final with -r, then launch/reopen all prior fixtures and Search.
3. Keep clean-install evidence separate and do not silently uninstall on signature mismatch.

**Expected result:** Approved migration/update preserves private image/data/index; mismatch is reported rather than deleting real data.

**Evidence:** Both versions/certificate hashes, installation exits and before/after record assertions. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

### EMU-032

**Test ID:** EMU-032  
**Related PR:** PR-21  
**Requirement:** Artifact identity/signature/Fake exclusion  
**Objective:** Verify release packaging matches installed production identity.  
**Environment:** Final APK and installed production app, APIs as available.  
**Preconditions:** Release helper/SDK tools and manifest ready.  
**Test data:** Final file; deliberately wrong verification artifact only for negative preflight tests.

**Steps:**

1. Inspect nonempty APK, package/version/min/target/ABIs/embedded JS, alignment/signature and SHA.
2. Run negative release checks rejecting test identity/entry/Fake/missing signing.
3. Confirm installed launcher/version is the production package, then freeze artifact for handoff.

**Expected result:** One traceable signed production artifact; QA .test APK cannot be substituted or labelled as final.

**Evidence:** Tool outputs, source/native/engine manifest, certificate fingerprint and installed identity evidence. Record command exits, observed UI/data and actual build/engine identity; no private payloads.

**Actual result:** To be recorded during implementation.  
**Status:** Not Run.

## 20. Android API Compatibility Strategy

API34 emulator is the primary progressive environment; re-use emulator-5554 while
available. ADB37/build-tools37/platform37 do not change its API34 runtime. Three
separate facts must be recorded: **(1)** successful API34 execution, **(2)** APK
minimum SDK <=33 and actual target/compile values, **(3)** actual API33 execution.
Neither of the first two proves the third.

Current architecture expects Expo58 min24/target36/compile37; preserve supported
resolved values and inspect merged native dependency requirements. Do not lower
target/compile to33 or downgrade SDK to avoid a native integration problem.
PR-04 verifies native ABI/model/component behavior early on API34; PR-20 verifies
the complete production candidate on Android13; PR-21 repeats final-artifact smoke
on both APIs. Maintain universal APK support for the tested x86_64 emulator and
the selected physical ABI (usually arm64-v8a), verifying actual native libraries.

Reserve an existing Android13 physical device where possible. If unavailable,
arrange an explicitly approved API33 AVD for final compatibility verification only;
none is created/downloaded during planning. Missing environment is a release blocker,
not a Passed/Not Applicable runtime check. A newly fixed native dependency or signed
artifact requires affected device cases again.

## 21. Backend Integration Strategy

Use the actual public **GET /api/subjects** from inspected backend routes/service.
Envelope is `{ success: true, data: [...] }` with mapped subject fields `id`, `name`,
`code`, `color`, `description`, `slideCount`, `keywordCount`, `createdAt`. GET is
public in inspected code; deployed availability/schema remains unverified. There
is no asserted `/catalog`, user session, binary upload or synchronization contract.

PR-17 owns minimal HTTP/config/mapping/selection UI and Library import transaction.
Keep the URL public/environment-configured, HTTPS/trusted-origin constrained and
absent-URL failure local to Catalog. No server master API key in the APK. Use the
current unpaginated contract; negotiate real server pagination if needed, not
invent query parameters. Validate envelope/shape/bounds/types before import.

Selected candidates get local UUIDs and provider/external-ID provenance; local
counts derive from local documents. Reimport is idempotent and does not overwrite
a locally renamed subject; duplicate name choices are explicit. Existing server
cascade/auto-classification/keyword rules do not become mobile behavior.

Success/live deployment and network-unavailable/timeout/server-error/invalid-response
tests are separately labelled. Imported data must survive restart/offline use in
normal Save/Subject workflows. No catalog request at app startup, no Auth/Sync and
no remote search/document upload to demonstrate connectivity. H-CATALOG approves
the small useful read/select/persist workflow and its new UI entry before coding.

## 22. Monitoring and Privacy Strategy

**H-MONITOR is resolved and approved.** Assignment 3 §4.3 (10 points) requires
meaningful actual user-interaction and technical-reliability data, relevance,
interpretation and collection limits. §4.2 requires **>=5 actual participants
outside the team**. Error reporting alone, installed SDK or dashboard screenshots
without analysis are insufficient. [monitoring.md](../docs/monitoring.md) is the
source of truth; A§20/ADR-14 authorizes the narrow extension.

Core catalog: document.saved/source, document.save_failed/error_code,
ocr.started/engine, ocr.completed/engine+duration_ms+recognized-or-no_text outcome,
ocr.failed/engine+duration_ms+error_code, ocr.retried/no attributes,
search.performed/duration_ms+initial-page result_count+global-or-subject scope.
Include catalog.import_completed/imported_count and catalog.import_failed/safe
local import error_code. Defer preview, subject-created and batch-summary events.
Exact types/enums/units/ranges/semantics are in monitoring.md, not arbitrary fields
chosen by individual developers.

| Owner | Planned monitoring responsibility |
| --- | --- |
| PR-01 | Resolve actual SDK/lock/JS/native versions; no duplicate Sentry installation |
| PR-07 | Typed port, strict validator, Sentry/Noop/Fake adapters, manual DI, monotonic clock, mode/privacy/no-op/failure tests and narrow gated manual JS Logs options |
| PR-08 | No subject instrumentation because optional subject.created is deferred |
| PR-09/10/15 | One common Save boundary after new durable commit; stable source, genuine terminal failure and receipt/batch deduplication |
| PR-11/16 | Actual attempt/applied-terminal/accepted-retry lifecycle, recognized/no_text split, monotonic engine-through-commit duration and real-vs-Fake isolation |
| PR-12 | Latest accepted completed initial query only; numeric duration/count/scope, no keyword or per-keystroke/refresh events |
| PR-17 | Actual new local Catalog import/failure; not initial GET load errors or no-change replay |
| PR-18 | Real SDK success/failure receipt, final JS/native metadata/privacy, queries/dashboard/counts/percentiles, environment/release, quota/sampling/retention/offline review |
| PR-19 | >=5 actual non-team participants, real usage/reliability counts/denominators, observations, interpretation, limitations and focused improvement recommendations |
| PR-21 | Final production engine/config/release/privacy/test isolation and reviewed actual evaluation evidence |

Proposed transport is manual Structured Logs through the existing SDK; routine
success never becomes an error issue and breadcrumbs are not countable product
events. **No resolved SDK is present yet**, and account Logs/aggregation access
is unverified. PR-01/07 prove exports/types/options, PR-18 proves actual delivery/
numeric queries or a complete supported export/report. SDK/account capability
failure is a technical blocker, not missing H-MONITOR authorization. Do not silently
switch transport/provider. No new framework, analytics module/backend/persistent
queue, automatic console/native logs/taps, Replay or profiling.

Key formulas on identical real-engine/environment/release/time filters:
Save success S/(S+Fs); no-result Q0/Q; OCR completion C/A, failure F/A, no-text N/A.
All are percentages with visible received denominators; zero denominator is N/A.
Duration avg/P50/P95 includes valid defined samples with n. No-text is completion,
not technical failure or accuracy. Start/terminal gaps, delayed windows and loss
limit ratios; crash-free sessions remain Not configured while automatic sessions
are off. monitoring.md §8 supplies the full metric definitions and caveats.

Privacy is an allowlist for both application attributes **and final SDK metadata**.
No raw images/OCR/titles/keywords/subject names/paths/document or personal IDs,
credentials, bodies or unsafe causes. Verify logs separately from beforeSend,
including native/crash/console/network/default scope fields and server IP policy.
Fake/automated compositions never initialize Sentry even with an inherited DSN.
Use monitoring-verification for synthetic real-SDK checks; evaluation for consented
real participants; production separately. An evaluation candidate is not necessarily
the exact final APK.

SDK/transport failures never alter persisted results or block workflows. No
exactly-once/offline replay promise, historical backfill or monitoring outbox.
PR-18 records account capacity/sampling/query window/retention and ingestion loss;
PR-19 interprets actual collected results and observations with those limits.
The independent >=30-image OCR accuracy study and human retrieval/SUS research
remain separate. Findings drive scoped owner fixes and re-verification; do not
invent defect PRs or expand the baseline 21-PR inventory prospectively.

## 23. CI and Resource Management

Existing Android CI targets `main` PR opened/synchronize/reopened and manual
dispatch. Path patterns include `mobile/**` and exclude mobile docs/Markdown/text;
no push duplicate, matrix/emulator/EAS Cloud dependency is introduced. Workflow
uses contents:read, nonpersistent checkout credentials, concurrency cancellation,
npm/Gradle dependency caches, quality checks before native build, one release APK
inspection and `if: always()` cleanup of known safe build outputs. Source-map
uploads/DSN/token are disabled; no APK Actions artifact upload exists.

| Verification layer | What it proves / recording rule |
| --- | --- |
| Local static | Actual TS/lint/Doctor/config/import checks for source; not native execution |
| Local automated suites | Real tested contract boundaries with mocks declared; not native model accuracy |
| Local emulator/native | Runtime on named API/device/build with actual fixtures/evidence |
| GitHub Actions | Actual applicable job/source outcome, remote Gradle/APK verification; no runtime API33 proof |
| Final release | Exact signed production artifact and standalone/API34/API33 evidence |

Run targeted checks during iteration, then applicable complete gates once before
opening a PR. Reuse a compatible installed development binary for JS-only changes;
rebuild on native dependency/config changes and for real release verification.
Avoid new workflow runs while the same commit already has one running. Inspect
the actual applicable CI run after opening; failed mandatory CI must be resolved,
not ignored because local tests passed. Preserve caches and cleanup; never cache,
commit/upload CI APKs. Manual release output is a separate authorized deliverable
outside Git/CI artifact storage.

Docs-only PR-20 evidence changes may have no workflow by design; record Not
Applicable only when changed paths and actual run state justify it. Do not label a
skipped workflow Passed or leave a misleading required check unresolved: maintainer
must confirm branch-protection/manual-dispatch policy if needed. `.github/`-only
changes do not automatically satisfy a `mobile/**` trigger; no such CI changes
are scheduled here. A demonstrated workflow blocker requires a separately approved
minimal correction, never a parallel replacement pipeline.

## 24. Requirements Traceability Matrix

Tests reference A§19 scenario IDs plus concrete future suites/U/I/P and device IDs
below. ACs refer to §13. Every approved detailed sub-feature has an owner; none is
removed because implementation is difficult. Source research targets remain
measurements/approval decisions, not fabricated results.

| Requirement | User story | Feature | Module | PR(s) | Unit / component tests | Integration tests | Emulator cases | Acceptance criteria | Release gate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Reuse/verify scaffold, real lockfile/build | Foundation | Infrastructure | Shell/bootstrap | 01/02/07 | DSN/privacy/startup/checker U | Install/config/module composition | 001/007 | AC-01.1-3, AC-02.1-3, AC-07.1-3 | A0/A/G |
| Gallery import/cancel without Camera permission | US-01 | F1.1 | Capture -> Library | 09 | T-CAP-01; state/cancel P | Native acquisition/private draft/Save | 009/010 | AC-09.1-3 | C/F/G |
| Camera permission/capture/retake/fallback | US-02 | F1.2 | Capture | 10 | T-CAP-02; permission UI P | Acquisition/shared Save | 011/028 | AC-10.1-3 | C/E/F/G |
| Review/change/crop/rotate/orientation | US-01/02 | F1.3 | Capture | 09/10 | T-CAP-03; review P | Immutable draft transform/master | 009/012 | AC-09.1-2, AC-10.2-3 | C/F/G |
| Ordered per-image batch/removal/partial retry | US-01 extension | F1.4 | Capture -> Library | 15 | T-BATCH-01; progress P | Manifest/receipt/restart/worker | 020 | AC-15.1-3; H-SCOPE | C/D/F/G |
| Metadata/subject selection/create/durable Save | US-01/02/05 | F1.5 | Capture, Library | 05/06/08/09 | T-SAVE-01; form validation P | File+DB+title index+receipt | 005/006/010 | AC-06.1-3, AC-09.1-3 | B/C/F/G |
| Offline OCR state/persist/index; image survives fail | US-03 | F2.1 | OCR -> Library | 03/04/11/16 | T-OCR-01/02; Fake contract | Real work store/guarded index; native adapter | 003/013/014/021 | AC-03.1-3, AC-11.1-3, AC-16.1-3 | D/E/F/G |
| Retry/no-text/copy/expand | US-03/06 | F2.2 | OCR, Library UI | 11/14/16 | Retry/empty/deferred U; text/copy P | Attempt/index/clipboard boundaries | 013/014/019/021 | AC-11.2-3, AC-14.1-3 | D/E/F/G |
| Title+OCR global retrieval/unique hits/empty/error | US-04 | F3.1 | Search -> Library | 12 | T-SEARCH-01/03; query/result P | Native FTS/current projection | 015/016/026 | AC-12.1-3 | D/E/F/G |
| Subject-scoped query/clear/back | US-04/06 | F3.2 | Search, shell | 12/14 | T-SEARCH-02; reducer/route P | Scope/current-ID read/context | 015/019 | AC-12.2, AC-14.1 | D/F/G |
| Subject/date/keyword Apply/Cancel and independent clears | US-04/05 | F3.3 | Search | 12 | Dates/DST/clear semantics U/P | Bound metadata/FTS criteria | 015 | AC-12.2-3; H-SEARCH | D/F/G |
| Library thumbnails/title/date/status/navigation | US-05/06 | F4.1 | Library, shell | 07/09/11 | T-LIB-01; list states P | Real DB read/invalidation | 007/009/013 | AC-07.2, AC-09.3, AC-11.1 | A/C/F/G |
| Subject Documents/count/name-created sort/add/search origin | US-05 | F4.2 | Library, Capture, Search | 08/09/12/14 | Count/sort/null scope U/P | Derived SQL counts and origin | 008/009/015/019 | AC-08.1-3, AC-14.1 | C/F/G |
| Subject create/rename/delete/duplicates/Uncategorized | US-05 | F4.3 | Library | 08 | T-SUB-01; editor/menu P | Atomic unassignment without image/OCR loss | 008 | AC-08.1-3; H-DATA | C/F/G |
| Metadata Save/Cancel/conflict; no OCR rerun | US-05/06 | F4.4 | Library | 13 | T-META-01; editor P | Record/title index/count transaction | 017 | AC-13.1 | C/D/F/G |
| Confirm/cancel/delete/GC/stale recognition | US-05 management | F4.5 | Library, OCR guard | 13 | T-DEL-01; target confirmation P | Receipt/index/file lease/race | 018 | AC-13.2-3 | B/D/F/G |
| Readable original/zoom/Back to same query/filter/scroll | US-06 | F5.1 | Library, shell | 09/14 | T-UI-01; missing image/context P | Same-ID image/read/navigation | 009/019 | AC-09.3, AC-14.1-3 | C/F/G |
| Required meaningful backend workflow | Assignment 3, H-CATALOG | Online addition | Remote Catalog -> Library | 17 | T-CAT-01/02 DTO/error/P | Live GET + selected local transaction; failure doubles | 022/023 | AC-17.1-3 | F/G |
| Actual interaction and reliability metrics with relevance/interpretation/limits | Assignment 3 §4.3, H-MONITOR resolved | Product evaluation | Application wrappers/bootstrap | 07/09/10/11/12/15/16/17/18/19/21 | MON-FOUNDATION/SAVE/OCR/SEARCH/CATALOG/NOOP/ISOLATION/PRIVACY with FakeTelemetry | Post-commit/CAS/query timing + real SDK success/failure/numeric query reconciliation | 007/009-016/020-024/029/032 | AC-07.4, AC-09.4, AC-11.4, AC-12.4, AC-18.1-4, AC-19.5, AC-21.4 | A foundation/F/G |
| Save count/success rate and batch/source dedup | §4.3 user interaction + reliability | F1.5, F1.4 | Library application Save wrapper | 09/10/15/18 | MON-SAVE receipt/cancel/unknown-ack tests | One boundary, terminal received S/Fs denominators | 009/010/011/020/024 | AC-09.4, AC-10.4, AC-15.4, AC-18.3 | C/F/G |
| OCR attempts/completion/failure/no_text/retry/duration | §4.3 reliability + retry interaction | F2.1/F2.2 | OCR application observer | 11/16/18 | MON-OCR fake engine/deferred/monotonic/CAS tests | Real accepted transitions/native engine and actual numeric samples | 013/014/021/024 | AC-11.4, AC-16.4, AC-18.3 | D/E/F/G |
| Search usage/no-result rate/duration without keywords | §4.3 user interaction + latency | F3 | Search acceptance boundary | 12/18 | MON-SEARCH intent/count/scope/privacy tests | Received Q/Q0 and query duration n/percentiles | 015/016/024 | AC-12.4, AC-18.3 | D/F/G |
| At least five actual application-test participants outside development team | Assignment 3 §4.2 | Complete MVP | Actual product evaluation, not a new feature module | 19/21 | Automated tests do not satisfy participation | Consented real tasks + actual logs/counts/denominators/observations/interpretation | 025/026 provide runtime only; separate human study mandatory | AC-19.4-5, AC-21.4 | F/G |
| Pure Domain/manual DI/public APIs/OCR replacement | Architecture | All | All five/bootstrap | 02/03/06/07/11 | T-ARCH-01/T-EXT-01/03 | Replacement/failing subscriber/startup | 002/014 | AC-02.2, AC-03.1-3, AC-07.1 | All/G |
| Migration/file/receipt/index/restart resilience | US-01/03/05 | F1/F2/F4 | Library/Data/OCR | 05/06/11/13/15 | Fault/boundary U | T-SAVE/OCR/DEL/BATCH integration | 004/006/014/018/020/026 | AC-05.1-3, AC-06.1-3, AC-13.2-3 | B/D/F/G |
| Actual ordinary-text OCR benchmark >=30 images; R1/R6 | US-03 | F2 | OCR native | 04/16/19 | Contract tests not accuracy proof | Declared real model/corpus evaluation | 003/021/028 | AC-16.2-3; approved metric/target disposition | E/F/G |
| Query <1s target vs actual user finding benefit; R2/R3 | US-04/05 | F3/F4 | Search/Library | 12/19 | Normalization/criteria U | Native timing and separate usability tasks | 015/026 | AC-12.3, AC-19.3; target decision | D/F/G |
| 5–10 participants, retrieval >=80%, median time-to-find reduction >=50% without reduced success, SUS >=70 | Wiki success targets, US-04/05/06 | F3/F4/F5 | Search/Library UI | 19/21 | Test fixtures do not prove human outcomes | Consented paired usability protocol/results with denominators; explicit target disposition | 025/026 only cover device behavior, not a human study | AC-19.3, AC-21.3; H-SCOPE target decision | F/G evidence review |
| Android13 / native compatibility / standalone | Build requirement | All | Native/shell | 01/04/20/21 | Release guard U | Native build/metadata/signature, not runtime substitute | 027/029/030/031/032 | AC-20.1-3, AC-21.1-3 | G |
| Auth/Sync/Backup/multi-device | US-07, X3/X6 | Deferred | Future modules | None | Future plan only | Preserve A§15-17 seams | None planned | Not current MVP AC | Deferred |

FLOW-01 -> PR-10/09/11/14; FLOW-02 -> PR-09/11/14; FLOW-03 -> PR-15;
FLOW-04 -> PR-08/09/10/14; FLOW-05 -> PR-12/14; FLOW-06 -> PR-12/14;
FLOW-07 -> PR-13; FLOW-08 -> PR-08/13; FLOW-09 -> PR-11/12/14/16.
PR-19/21 recheck all approved flows. Literal test file names/run links replace
these planning references as implementations land; no current Passed status implied.

## 25. Shared Definition of Done

Each PR uses the applicable subset with explicit Not Applicable reasons:

- [ ] Approved scope/requirements and acceptance criteria completed; blocking decisions resolved.
- [ ] Relevant skills consulted; A§ architecture/public ownership/DI respected; no cycles/deep imports.
- [ ] Real implementation integrated with existing behavior; no false success/empty feature handlers.
- [ ] Required unit/component/Data/integration/regression tests written and actually passing.
- [ ] Applicable typecheck/lint/Expo/import checks pass with correct dependencies/lockfile.
- [ ] Applicable Android build/native compatibility and emulator cases executed on a named build/device/API.
- [ ] Required Figma/visual/accessibility/keyboard/safe-area verification completed where applicable.
- [ ] Instrumented PRs pass FakeTelemetry name/attribute/timing/dedup/exclusion/privacy/Noop/failure-isolation tests without real network; Domain stays telemetry independent.
- [ ] Monitoring integration/evaluation/release PRs provide actual success/failure SDK and numeric query evidence with identical filters, denominators and collection limitations.
- [ ] PR-19/21 include actual >=5 non-team participant evidence and interpretation/improvement recommendations; synthetic verification and screenshots alone do not satisfy the assignment.
- [ ] Required CI actually passes; docs/path-filter nonexecution explicitly classified, not called Passed.
- [ ] No credentials/private content/Fake selection/test interface leaks into production.
- [ ] No unrelated changes, unsafe cleanup, new unapproved dependency/framework or architectural change.
- [ ] Appropriate docs/known limitations and accurate AI_ASSISTANCE.md disclosure updated.
- [ ] Evidence identifies source/lock/native/build/engine/fixture and limitations honestly.
- [ ] Human reviewers approve before manual merge; no automatic merge.

Unresolved mandatory verification failures/blockers mean the PR is not ready for
merge. Documenting failure is necessary but does not make it Passed. Nonmandatory
research targets/known limitations need explicit disposition and must never be
described as achieved; mandatory approved product/offline/privacy gates cannot be
waived silently to meet a date.

## 26. Risk Register and Technical Spikes

Likelihood values are qualitative planning estimates, not measured failure rates.

| Risk | Impact / likelihood | Mitigation / focused spike | Responsible PR | Required verification | Blocking status |
| --- | --- | --- | --- | --- | --- |
| R-BASE cached default branch lacks existing docs/config; no mobile lockfile | High / known local gap | H-BASE; use latest approved base, generate real lock, npm ci; do not recreate finished infrastructure | 01 | Actual base/lock/install/CI baseline | Blocks dependent implementation readiness |
| R-JDK local Java24/build-tools36 vs CI17/tools37 | High / Medium | Inspect resolved SDK/Gradle; per-process compatible JDK and only required missing SDK package, no Studio/ADB reinstall | 01 | Real native compilation and recorded tool versions | Unverified toolchain, blocks baseline if incompatible |
| R-NATIVE wrapper/New Architecture/model/ABI compatibility | High / Medium | S-NATIVE-OCR early; exact release/source, bundled Latin, x86_64 and target-device ABI; local Expo Module fallback per A§11 | 04,16 | Actual API34 native/offline/size/resource plus API33 later | Blocks production adapter/release until passed |
| R-FAKE test entry accidentally ships or unsupported test build mechanism | High / Medium | H-TEST, separate debug entry/ID/label, no production imports, fail-closed release guard | 03,07,16,21 | Guard negative tests + final metadata/dependency graph | Blocks Gate D mechanism or release if unresolved |
| R-DATA file/DB non-atomicity, migration/full-disk/orphan cleanup | High / Medium | S-LOCAL-DATA; staged immutable files, receipts, atomic SQL, bounded safe reconciliation | 05,06,13 | Native reopen/migration/fault/GC and race tests | Blocks persistence acceptance |
| R-OCR recovery/duplicate/stale/deleted-image results | High / Medium | Persisted claims/process owner, imageRevision/attempt guards, one worker, bounded recovery | 11,13,15 | Fake delay/restart/delete concurrency, native regression | Blocks OCR/management acceptance |
| R-QUALITY Vietnamese/board/code/formula OCR not good enough | High / Medium | Predeclare metric; >=30 representative images, separate ordinary-text/complex categories; preserve browse | 04,16,19 | Real corpus/resource report, approved target disposition | Real offline recognition mandatory; unmet required quality AC blocks release |
| R-SEARCH FTS/token/diacritic/snippet/performance mismatch | Medium-High / Medium | S-SEARCH/H-SEARCH, native FTS probe, shared folding/offset helper, bound literal query | 05,12 | Functional fixtures and declared p50/p95 timing | Blocks Search if incorrect or required threshold unmet |
| R-ACQUIRE picker ordering/URI/orientation/crop/permission issues | High / Medium | S-ACQUISITION early in 09/10; explicit batch order confirmation, owned drafts | 09,10,15 | API34 picker/transforms, physical camera/flash checks | Blocks affected capture/batch scope |
| R-API33 device unavailable | High / currently unconfirmed | Reserve existing physical device early or approve a final API33 AVD; no ordinary new emulator here | 20,21 | Actual API33 candidate and exact final APK runtime | Final verification prerequisite Blocked |
| R-PHYSICAL emulator optics/flash/ABI insufficient | Medium-High / known evidence limit | Allocate physical device, consented board/slide fixtures and device ABI coverage | 10,16,20 | EMU-028 with actual hardware | Blocks mandatory physical capture acceptance if still unverified |
| R-BACKEND live public API availability/sample/schema/scale | Medium / Unknown | S-CATALOG; real GET, timeout/validation, independent local persistence; approve UX | 17 | Live successful import plus separate controlled failures/offline tests | Blocks required integration evidence, not local runtime |
| R-MONITOR resolved scope but unresolved SDK/account/metadata/query/delivery evidence | High / technically unverified | PR-01 actual lock/versions; PR-07 typed manual Logs with auto capture off; PR-18 actual success/failure/query/privacy verification per monitoring.md | 01,07,18,21 | Real SDK safe envelopes and numeric aggregates/filter/isolation; no-DSN/failed transport remains harmless | Technical gates block collection/evidence; H-MONITOR authorization is resolved |
| R-METRIC-LOSS offline/process death/duplicates/sampling/quotas/retention bias ratios | Medium-High / expected limitation | No exactly-once promise/outbox; identical settled windows, visible counts/n, actual account settings and safe timely report exports | 07,18,19,21 | Actual received-vs-expected/drop review and supported percentile/complete-export evidence | Invalid/unavailable metric evidence blocks claims, not local workflows |
| R-PARTICIPANTS actual external study not recruited/executed or confused with tests | High / not yet scheduled | Recruit >=5 non-team participants early, consent/task protocol, production-engine evaluation environment, actual interpretation and scoped improvement/retest | 19,21 | Eligible participant/task counts, received metrics/denominators, observations/limitations and recommendations | Mandatory §4.2/4.3 release/evaluation blocker until completed |
| R-FIGMA incomplete assets/fonts/variants and menu behavior | Medium / Medium | Retrieve exact nodes/assets when relevant; screenshots/Android adaptation and observed menu targets | 07-15,17 | Actual emulator comparison/interaction evidence; new catalog design approval | Blocks relevant visual/behavior AC, not unrelated work |
| R-ENV emulator/ADB/registry/GitHub permission access changes | High / Unknown | Recheck each session; execute allowed local work, report actual tool/network blocker and maintainer next action | All applicable | Actual ENV/command errors; no historical success reuse as current proof | Blocks applicable mandatory verification while unavailable |
| R-PRIVACY Auto Backup/private data/token/error leakage | High / Medium | A§20 backup exclusions and safe boundaries, synthetic fixtures, no raw SDK causes/fields | 05,07,18,21 | Backup policy/native payload inspection and secret/content tests | Blocks real-user/release privacy acceptance |
| R-SIGNING final key/ABI/version/channel or source drift | High / Unknown | H-RELEASE, custodian-owned key, final preflight, exact SHA across both APIs, no edits after signing | 20,21 | Metadata/cert/alignment/signature/upgrade/standalone | Blocks final distribution |
| R-SCOPE timeline, batch ambiguity or missing acceptance evidence | High / Medium | Freeze remaining H-SCOPE; telemetry scope already approved; vertical merges, per-PR AC/traceability and honest user-study denominators | 01,15,18,19,21 | Scope sign-off and complete evidence review | No silent requirement removal or fabricated completion |

No Auth/Sync spike is required for MVP implementation; preserve extension seams and
defer A§17 protocol/ownership implementation. Do not postpone R-NATIVE/R-DATA to
PR-21. Current read-only ADB success reduces access uncertainty for this session,
not native/build/model compatibility risk.

## 27. Final APK Build and Release Plan

### Build modes and output identity

| Mode | Engine / runtime | Identifier / output | Purpose |
| --- | --- | --- | --- |
| Current baseline | No implemented OCR | Existing `com.smartstudyscanner.mobile`; no verified APK yet | PR-01 baseline verification |
| Normal development | Honest unavailable until PR-16, then production engine; compatible native binary + Metro | Normal package; generated debug output | Progressive real UI/native work |
| Conditional verification debug | Explicit Fake or explicit native probe controller, never production fallback; Metro allowed | Proposed `.test` package/name; generated `android/app/build/outputs/apk/debug/app-debug.apk` in isolated verification workspace | PR-03+ native/deterministic Gate D. No standalone Fake submission |
| Existing CI QA release | Real production binding after PR-16, DSN/uploads disabled; embedded JS | Existing universal release output, generated template QA/debug signing; deleted after inspection | Build verification only, not distributed production artifact |
| Final production | Only production bundled OCR, embedded JS/assets, no Metro/Expo Go | Normal package, approved version/code, maintainer-owned release certificate; ignored local release-output copy | PR-21 submission artifact |

Paths are expected Gradle conventions and must be discovered/validated from the
actual generated build; do not fabricate a file if no build succeeded. No EAS
Cloud account/project is required for local Gradle. Existing optional EAS profiles
remain available but do not replace this baseline or CI.

### Local build contract

After PR-01 dependencies/SDK/JDK are verified, use a clean, owned CNG workspace for
the selected variant; do not overwrite tracked/native customizations or switch app
identity over an unexplained stale generated tree. Existing native fingerprint
determines whether a rebuild is required. Underlying normal Windows commands:

```powershell
# Future build execution only, from mobile/ in the approved clean build workspace.
npm ci --include=dev
if ($LASTEXITCODE -ne 0) { throw 'Dependency installation failed' }
npm run typecheck
if ($LASTEXITCODE -ne 0) { throw 'Type checking failed' }
npm run lint
if ($LASTEXITCODE -ne 0) { throw 'Lint failed' }
npm run test:ci
if ($LASTEXITCODE -ne 0) { throw 'Tests failed' }
npm run check:architecture
if ($LASTEXITCODE -ne 0) { throw 'Architecture check failed' }
npx --yes expo-doctor@1.21.9
if ($LASTEXITCODE -ne 0) { throw 'Expo Doctor failed' }
npm run config
if ($LASTEXITCODE -ne 0) { throw 'Expo configuration failed' }
$env:SENTRY_DISABLE_AUTO_UPLOAD = 'true'
npx --no-install expo prebuild --platform android --no-install
if ($LASTEXITCODE -ne 0) { throw 'Expo Prebuild failed' }
& .\android\gradlew.bat -p android assembleRelease --no-daemon
if ($LASTEXITCODE -ne 0) { throw 'Android build failed' }
```

Equivalent Ubuntu CI command is `./gradlew assembleRelease --no-daemon` from
`mobile/android`, as already configured. VBUILD's debug helper uses
`gradlew.bat -p android assembleDebug --no-daemon` in its isolated target and the
explicit approved verification entry; PR-03 must implement/document that helper
before anyone runs its proposed npm script. Do not use the existing EAS-based
`npm run build:apk` as if it were this local command.

PR-21's RBUILD helper wraps the production commands with preflight and secure
signing. Planned private build inputs: `SCANNER_RELEASE_KEYSTORE`,
`SCANNER_RELEASE_KEY_ALIAS`, `SCANNER_RELEASE_STORE_PASSWORD`,
`SCANNER_RELEASE_KEY_PASSWORD`. These are proposed helper contracts, not existing
project variables. Custodian supplies them securely to a local build process;
never literal passwords in shell history, source, Expo extra/public env or logs.
An approved minimal CNG signing helper/plugin may be necessary so generated Gradle
reads these inputs. It must preserve the current CI QA signing when release mode
is absent, and RBUILD must fail rather than silently fall back to a debug key.
This is local signing, not production signing infrastructure/release automation.

Set intended `EXPO_PUBLIC_APP_ENV`, public DSN and public API URL **before** bundling
according to approved release config. Public values are inspectable in APKs; no
tokens belong there. Keep Sentry automatic uploads disabled in CI. If release
source-map upload is required, use an authorized separate secure local/build step
and document actual success; it is not an implicit requirement for compilation.

### Artifact verification

Use the resolved SDK Build Tools version from PR-01/build manifest (CI currently
requests 37.0.0; only 36.0.0 was observed installed during planning). Future example:

```powershell
$scannerSdk = 'C:\Users\ACER\AppData\Local\Android\Sdk'
$scannerTools = Join-Path $scannerSdk 'build-tools\37.0.0' # assert actual resolved version exists
$scannerApks = @(Get-ChildItem -LiteralPath '.\android\app\build\outputs\apk\release' -File -Filter '*.apk')
if ($scannerApks.Count -ne 1 -or $scannerApks[0].Length -eq 0) { throw 'Expected one nonempty universal release APK' }
$scannerApkPath = $scannerApks[0].FullName
$scannerBadging = & (Join-Path $scannerTools 'aapt.exe') dump badging $scannerApkPath
if ($LASTEXITCODE -ne 0) { throw 'APK cannot be inspected' }
$scannerMinMatch = [regex]::Match(($scannerBadging -join "`n"), "sdkVersion:'(\d+)'")
$scannerTargetMatch = [regex]::Match(($scannerBadging -join "`n"), "targetSdkVersion:'(\d+)'")
if (-not $scannerMinMatch.Success -or -not $scannerTargetMatch.Success) { throw 'Missing SDK metadata' }
if ([int]$scannerMinMatch.Groups[1].Value -gt 33) { throw 'Minimum SDK exceeds API33' }
& (Join-Path $scannerTools 'apksigner.bat') verify --verbose --print-certs $scannerApkPath
if ($LASTEXITCODE -ne 0) { throw 'Invalid APK signature' }
& (Join-Path $scannerTools 'zipalign.exe') -c -P 16 -v 4 $scannerApkPath
if ($LASTEXITCODE -ne 0) { throw 'APK alignment check failed' }
Get-FileHash -LiteralPath $scannerApkPath -Algorithm SHA256
```

Also inspect actual application ID/version/code/debuggable status/native ABIs and
embedded `assets/index.android.bundle` through SDK tools/ZIP inspection. Assert
production entry/engine/no test route/dependency and package identity through the
release manifest/guard; merely grepping one Fake string is not a complete guarantee.
Record compile SDK from resolved Gradle configuration, not an invented APK field.
Match expected release certificate fingerprint, not merely “some signature valid.”
[apksigner documentation](https://developer.android.com/tools/apksigner) and
[zipalign documentation](https://developer.android.com/tools/zipalign) define signing/
alignment behavior; alignment fixes occur before signing. Do not modify/re-sign
the artifact after the final SHA/runtime checks.

### Final execution and handoff

PR-20 candidate evidence is not automatically evidence for a re-versioned/re-signed
PR-21 binary. Run EMU-029/030/031/032 on the **same final SHA**: clean install/cold
start with Metro stopped, offline real OCR, stored image/restart/search, backend
feature/failure isolation and approved monitoring configuration/privacy. A matched
certificate baseline is required for upgrade/persistence tests; separate test-data
clean installation from upgrade. Report signature mismatch, never silently wipe.

Keep the final APK outside Git, e.g. approved ignored
`release-output/<version>-<source-sha>/smart-study-scanner-production.apk`, alongside
a safe release manifest: source/lock/native/engine/model versions, hash/size,
app ID/version/code, min/target/compile SDK, ABIs/certificate fingerprint,
device/API/test results, known limitations and install/build instructions.
No binary/key in commits, Actions artifact upload or automated GitHub Release.
The release maintainer prepares the authorized course/team distribution channel;
actual upload/publication needs explicit authorization. No distribution occurs now.

Release blockers: any mandatory requirement/test/CI/privacy/native failure; absent
API33 exact-artifact evidence; wrong/Fake engine; first-use model download; missing
native ABI; Metro/Expo Go dependency; unverifiable/missing release signature; missing
required backend/monitoring evidence or >=5 external-participant analysis; unresolved
remaining scope/technical monitoring gates; data loss/migration
failure. Preserve APK/logs only for approved local submission evidence; CI's
temporary outputs still follow its existing always-cleanup policy.

## 28. Final Acceptance Checklist

These are future implementation acceptance checks, **not planning achievements**.
Leave unchecked until evidence is recorded and reviewed.

- [ ] The team approves remaining scope/conflict decisions; H-MONITOR is already approved, and its technical/evaluation gates still require actual evidence.
- [ ] All approved F1-F5 sub-features, US-01-US-06 and FLOW-01-FLOW-09 have completed traceability and evidence; US-07/deferred features remain outside MVP.
- [ ] Existing Expo/Sentry/CI infrastructure is reused, reproducibly installed and verified rather than recreated.
- [ ] Domain stays framework-independent; module imports remain acyclic and use public APIs.
- [ ] Manual composition initializes/disposes real dependencies once; no service locator or hidden global container.
- [ ] Save commits permanent image/metadata/title projection and recovery state before OCR; partial failures never erase the original.
- [ ] Subject, Library, Search, metadata/delete and Preview semantics match the approved requirements/Figma.
- [ ] Deterministic Fake success/empty/failure/delay/retry/recovery and race tests pass without Internet/native initialization.
- [ ] Gate D is verified through the approved test composition; no Fake/runtime selector reaches the production import graph.
- [ ] Bundled production OCR works on the first offline launch and preserves results/status; English/Vietnamese accuracy is measured separately.
- [ ] Camera/gallery/files/SQLite/model integration is verified natively; physical-device limitations are explicit.
- [ ] Backend subject import uses the real approved contract, persists offline and never gates local workflows.
- [ ] Approved interaction/reliability success/failure telemetry is verified through actual SDK receipt/queries/privacy/filtering/limits; no technical blocker is silently waived.
- [ ] At least five actual participants outside the team tested the app; actual usage/reliability counts/denominators and limitations are interpreted with observations and evidence-based improvement recommendations.
- [ ] Quality suites, architecture checks, existing applicable CI and progressive emulator gates pass.
- [ ] The exact final signed APK passes independent API34 and API33 runtime checks, metadata/signature/ABI checks, clean install and same-certificate upgrade tests.
- [ ] The final APK runs with production OCR and without Metro, Expo Go, network or a connected development computer for offline workflows.
- [ ] Signing secrets, raw OCR/images/private metadata and APK outputs are absent from Git/CI artifacts.
- [ ] Reproducible build/install instructions, version/hash/signature manifest and authorized distribution handoff are ready.
- [ ] AI assistance, actual commands/results, known limitations and remaining human responsibilities are accurately documented.
- [ ] Human reviewers approve the implementation/release; no PR is automatically merged.

## 29. Implementation Progress Tracker

Update only from actual implementation evidence. A planned stage is Not Started;
a planned check is Not Run. When a check executes, use Passed / Failed / Blocked /
Not Applicable with a reason and evidence link. “Ready for Review” requires local
mandatory gates; merge requires applicable CI and human approval. Status options:
Not Started / In Progress / Blocked / Ready for Review / Merged.
PR-01 has Passed local verification on its existing branch; PR-02 onward remain Not Started.
The original planning-only verification records later in this file are historical.
Current PR-01 evidence is in [baseline verification](../docs/baseline-verification.md).

### Master PR progress

| PR | Title | Type | Dependencies | Status | Design | Coding | Test | Verify | CI | Review | Emulator Gate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PR-01 | Resolve the lockfile and verify the existing Expo, Sentry and Android baseline | Infrastructure | None | Merged PR#5; follow-up PR#6 Ready for Review | Passed | Passed | Passed locally | Passed locally | Passed: workflow_dispatch run49056314194 at exact head5f3803d (PR automatic rollup empty due path filters) | PR#6 pending human review; independent student review unverified | A0 Passed |
| PR-02 | Configure deterministic tests and architecture boundary checks | Infrastructure | PR-01 | Ready for Review PR#7 | Passed | Passed | Passed28 tests | Passed | Passed49059182542 at97c82ff | Pending / merge not inferred | Native regression Not Applicable: runtime-neutral test changes |
| PR-03 | Define OCR contracts, FakeOcrEngine and the isolated verification composition | Core | PR-02 | In Review | H-TEST approved | Implemented4d70f25 | Passed69 tests | Passed API34 debug + CI release | Passed EMU-002 offline | Open#8; CI Passed; review pending | No full Gate D claim |
| PR-04 | Prove the bundled native OCR adapter on the existing emulator | Integration | PR-03, PR-05 | In Review#10 | H-NATIVE approved | Implemented1fd9793 | Passed102 tests | Passed debug/release + API34 offline8/8 | Running49089960792 | Human review pending | E early component only |
| PR-05 | Establish SQLite migrations and app-private image storage | Infrastructure | PR-02, PR-03 | Merged | H-DATA approved | Implemented31e0869 | Passed87 tests | Passed API34 debug | Passed EMU-004 storage/restart | Merged#9; CI49083835030 passed | B platform only; public Save PR06 |
| PR-06 | Implement atomic Library save, receipts and local read contracts | Core | PR-05 | In Review#11 | H-DATA approved | Implemented0ccc09d | Passed125 tests | Passed public Save7/7 + cold restart3/3 | Running49091023195 manual exact branch | Stacked on#10; review pending | B author checks passed |
| PR-07 | Compose the application shell, navigation and monitoring foundation | Infrastructure | PR-06 | Merged main #13 (77b26f2) | Skills/Figma/monitoring inspected | One graph/Router/tokens/typed fail-closed telemetry | CI169 tests/19 suites passed | Local release11m2/debug9m25; CI build22m53 passed | API34 launch/tabs/Back/resume/offline/200% passed | #13 merged13:45:45UTC; CI49113585962 attempt2 PASS exact317314c | A local/CI passed; API33 independent review pending |
| PR-08 | Deliver subject management and subject-scoped browsing | Feature | PR-07 | Merged dependency #14; main integration #15 pending | H-DATA/Figma/contracts inspected | CRUD/revisions/name/sort/counts/Uncategorized/S07/editor | CI187 tests/22 suites; final related21/21 passed | Local final release1m5; CI build23m16 passed | Native8/8 + coldrestart3/3; release UI CRUD/Cancel/Back/keyboard/200% passed | #14 merged to07; sourceCI49114446359 PASS d6e78e7; #15 c10da46->main CI49117438777 pending | C subjects local/sourceCI passed; integration/API33 pending |
| PR-09 | Deliver Gallery review, durable Save, Library and basic Preview | Feature | PR-08 | Not Started | Not Started | Not Started | Not Run | Not Run | Not Run | Not Started | C Gallery |
| PR-10 | Deliver Camera capture and reviewed image transformations | Feature | PR-09 | Not Started | Not Started | Not Started | Not Run | Not Run | Not Run | Not Started | C complete |
| PR-11 | Integrate persistent OCR processing, retry and restart recovery | Core | PR-09 | Not Started | Not Started | Not Started | Not Run | Not Run | Not Run | Not Started | D processing |
| PR-12 | Deliver global and subject search with independent filters | Feature | PR-11 | Not Started | Not Started | Not Started | Not Run | Not Run | Not Run | Not Started | D complete |
| PR-13 | Deliver document metadata editing and consistent deletion | Feature | PR-11 | Not Started | Not Started | Not Started | Not Run | Not Run | Not Run | Not Started | C/D regression |
| PR-14 | Complete Preview zoom, clipboard and navigation restoration | Feature | PR-12 | Not Started | Not Started | Not Started | Not Run | Not Run | Not Run | Not Started | C/D Preview |
| PR-15 | Deliver ordered batch import and partial-failure recovery | Feature | PR-13, PR-14 | Not Started | Not Started | Not Started | Not Run | Not Run | Not Run | Not Started | C/D batch |
| PR-16 | Activate and evaluate production OCR in the complete local workflow | Integration | PR-04, PR-14 | Not Started | Not Started | Not Started | Not Run | Not Run | Not Run | Not Started | E complete |
| PR-17 | Deliver validated backend subject catalog import | Feature | PR-08 | Not Started | Not Started | Not Started | Not Run | Not Run | Not Run | Not Started | F online component |
| PR-18 | Verify Sentry monitoring delivery, queries and privacy | Integration | PR-15, PR-16, PR-17 | Not Started | Not Started | Not Started | Not Run | Not Run | Not Run | Not Started | F privacy component |
| PR-19 | Verify the API34 MVP and evaluate actual participant usage | Testing | PR-10, PR-18 | Not Started | Not Started | Not Started | Not Run | Not Run | Not Run | Not Started | F complete |
| PR-20 | Verify Android 13 runtime compatibility and recovery evidence | Testing | PR-19 | Not Started | Not Started | Not Started | Not Run | Not Run | Not Run | Not Started | API33 prerequisite |
| PR-21 | Prepare and verify the signed standalone production APK | Release | PR-20 | Not Started | Not Started | Not Started | Not Run | Not Run | Not Run | Not Started | G complete |

“Test” covers applicable unit/component/integration/native test execution; “Verify”
also includes acceptance/visual/privacy/build/device checks. Record individual
results rather than collapsing skipped checks into a single Passed cell.

### Verification gate tracker

| Gate / prerequisite | Owning PRs | Current status | Evidence required before passing |
| --- | --- | --- | --- |
| A0 installed scaffold | 01 | Passed | EMU-001: empty-DSN standalone APK installation/render/relaunch and process/crash inspection on API34; see baseline-verification.md |
| A foundation | 07 | Not Run | Real navigation/UI, initialization/lifecycle and startup evidence |
| B local persistence | 05/06 | Not Run | Native DB/file/migration and restart/fault evidence |
| C capture/management | 08/09/10/13/14/15 | Not Run | Controlled Gallery/Camera/review/subject/Library/Preview/manage/batch scenarios |
| D deterministic OCR/search | 03/11/12, regression 13-15 | Not Run | Approved isolated Fake composition and complete EMU-013 through EMU-020 applicable scenarios |
| E production OCR | 04/16 | Not Run | First-use offline native initialization, real images, persistence/search and accuracy report |
| F complete MVP + evaluation | 17/18/19 | Not Run | Full API34 journeys, actual SDK/metrics proof and separate >=5 external-participant actual usage/reliability interpretation |
| API33 environment availability | 20/21 | Blocked | Confirm access to an Android13 device/emulator; API34/metadata cannot substitute |
| API33 production candidate | 20 | Not Run | Actual API33 native/local/offline/online candidate evidence |
| G exact standalone release | 21 | Not Run | Same signed SHA installed/tested on API34 and API33; no Metro/Expo Go/Fake |
| Final human scope/release review | Maintainers/reviewers | Not Started | Requirement matrix, actual evidence, limitations and signing/distribution approval |

### Decision and environment tracker

| Item | State at planning | Owner / next action |
| --- | --- | --- |
| H-BASE / missing mobile lockfile | Base rechecked; real lock and clean install Passed; commit pending | PR-01 fetched origin/main=088ed84, corrected Expo/RN using online diagnostics, proved clean npm ci; see baseline evidence |
| H-SCOPE / H-SEARCH | Pending human decision for later owning PRs | Batch/search policy review remains outside PR-02–10 |
| H-DATA | Approved by task owner 2026-12-13 | Uncategorized allowed; subject deletion unassigns/preserves documents; title1–200 and subject1–120 Unicode code points; NFC/whitespace/case duplicate policy retaining accents; capturedAt fallback to saved time |
| H-TEST | Approved by task owner 2026-12-13 | Planned separate debug .test app/entry, visible verification label, Fake/Noop-only telemetry, production exclusion; technical SDK/native verification still required in PR-03 |
| H-NATIVE | Not verified | PR-04 author/native verifier proves exact wrapper/model/SDK/ABI; use approved fallback if necessary |
| H-CATALOG | Pending human decision | Backend/product owners confirm live contract, sample data and local-import UX |
| H-MONITOR scope | Resolved / approved by task owner | A§20/ADR-14 and monitoring.md permit fixed success/failure telemetry; error reporting alone is insufficient |
| SDK/account/privacy/query/delivery gates | Not Run / unresolved technical evidence | PR-01/07/18 verify actual resolved SDK, account and safe structured Logs/aggregations; no events sent by this task |
| Current Sentry CLI access | Auth status Passed outside sandbox in refreshed session | Earlier EPERM was sandbox access; account product/query/privacy capability remains unverified for PR-18 |
| Actual external-participant evaluation | Not Started | PR-19 recruits/tests >=5 non-team participants and interprets actual metrics; PR-21 reviews final evidence |
| H-RELEASE / API33 / signing | Environment/ownership not confirmed | Release maintainer reserves device access, signing custodian, version and submission channel |
| Agent execution access | Read-only ADB succeeded this session | Recheck before every future verification session; SDK/JDK/tool gaps remain PR-01 work |
| Figma audit | Partial context retrieved | UI PR authors inspect exact frames/components/interactions; unsupported/missing nodes need design review |

### Final release evidence checklist

This tracker supplements the acceptance checklist with artifact-specific records.

- [ ] Source commit / lockfile hash / native dependency and model versions recorded.
- [ ] Final versionName / versionCode / application ID / production engine recorded.
- [ ] Local static/unit/integration/component/architecture results linked.
- [ ] Applicable GitHub Actions run URLs/status and cleanup outcomes recorded.
- [ ] Production OCR first-launch offline and >=30-image accuracy report recorded.
- [ ] Complete API34 regression and API33 candidate results recorded.
- [ ] Final production APK build command/log, byte size and SHA256 recorded.
- [ ] SDK metadata, native ABIs/16KB packaging where applicable and trusted release-certificate verification recorded.
- [ ] EMU-029/030/031/032 results tied to the final SHA; clean/cold/offline/restart/upgrade evidence recorded.
- [ ] Backend and privacy-safe monitoring evidence tied to the release configuration recorded.
- [ ] Fixed event catalog, manual-only SDK transport/options, final production engine/release and no-DSN/test/Fake isolation verified.
- [ ] Actual success/failure log/query references, counts/denominators/duration n and quota/sampling/offline/retention limits recorded.
- [ ] >=5 eligible external participants/task counts and actual findings/interpretation/improvement/retest disposition recorded separately from synthetic traffic.
- [ ] No test entry/Fake/dev UI/Metro dependency; no credentials/private payloads/generated APK in Git.
- [ ] Build/install instructions, known limitations, safe evidence retention and authorized handoff reviewed.
- [ ] Human release approval recorded; distribution remains an explicit maintainer action.

### Planning validation record

Document-only checks are recorded here after running them. They do not change any
implementation status, emulator test status or release gate. No application
implementation, dependency installation, build, APK installation or PR operation
is performed by this planning task.

Original roadmap document validation executed on 2026-12-12, before this monitoring
amendment. These historical checks do not verify subsequent application work:

| Document/environment check | Actual result | Scope of evidence |
| --- | --- | --- |
| Required document structure | Passed | 29 numbered sections in order; all required trackers/checklists present |
| Detailed PR templates | Passed | 21 PRs, five stages each with entry/exit criteria, exact local skill assignments, three ACs per PR and emulator classifications |
| Dependency consistency | Passed | 21 nodes / 27 edges; topological traversal found no cycle; Mermaid edges match PR prerequisites; recommended merge order is valid |
| Diagram syntax | Passed | The one Mermaid dependency graph parsed successfully with the available Mermaid parser |
| Planned emulator inventory | Passed as document coverage only | 32 complete templates; every actual result remains unrecorded and every case Not Run |
| Functional traceability | Passed as planning coverage only | All 16 Features.txt sub-feature IDs and FLOW-01 through FLOW-09 appear in the matrix; current user stories, original tasks, targets and explicit deferrals are accounted for |
| Skill/path references | Passed | All 13 assigned project skills exist with matching frontmatter names; all 20 relative Markdown links resolve locally |
| Illustrative PowerShell syntax | Passed | All four fenced PowerShell blocks parsed without syntax errors using PowerShell's parser; no install/build/launch/UI command in those examples was executed |
| Source preservation | Passed | Architecture, Features.txt and MVP Wiki SHA256 values match the source snapshot; no tracked repository diff or unrelated change produced |
| Content review | Passed within document scope | No private-key/GitHub-token/Sentry-handoff/token patterns detected, no replacement characters, no future completion boxes checked; manual review separates existing facts, proposals and evidence limits |
| Read-only Android environment | Passed for this session only | ADB reports emulator-5554 connected, API34, x86_64, boot complete; not an application installation/runtime test |
| Application test/build/CI/runtime/release execution | Not Applicable to this planning task | Not executed; all future activities remain Not Started / Not Run; API33 environment remains unconfirmed |

`tmp/` is ignored by the existing Git rules, so plan.md is a local deliverable and
does not appear in normal Git status. It was not staged, committed or force-added.
The original roadmap changed only plan.md. The monitoring amendment authorizes
only docs/architecture.md, docs/monitoring.md and tmp/plan.md. Instructions, product
source materials, application files, dependency manifests, installed skills,
workflows and Android configuration remain outside this amendment's scope.

Human review of this roadmap and the listed decisions is the next action.
This document does not authorize implementation before that review/approval.

### Monitoring-amendment document validation (2026-12-12)

Only documentation checks below were executed; no implementation, app test,
actual SDK transmission, dashboard/account change, participant evaluation, APK
operation, branch, commit or PR was performed.

| Check | Actual document-check result |
| --- | --- |
| Scope / H-MONITOR | Approved success/failure scope reflected in A§20/ADR-14 and monitoring.md; no pending rubric decision remains. Technical evidence is still pending |
| Inventory / graph | 21 PR IDs, categories and dependency lists unchanged; 27 edges match the diagram, acyclic; merge order and structural critical path remain valid (equal-length branch through PR-15 or PR-16) |
| PR workflow consistency | All 21 retain five stages/entry-exit criteria; affected feature/foundation/integration/evaluation/release PRs have monitoring tests/ACs; PR-08 explicitly defers subject instrumentation |
| Planned status preservation | All detailed PR statuses remain Not Started; all 32 emulator cases remain Not Run; no future acceptance checkbox is checked |
| Event/type/catalog consistency | Nine selected event names match the discriminated TypeScript union and catalog; optional Preview/Subject/Batch events explicitly deferred |
| Source/API preservation | Product source hashes unchanged; amended architecture hash recorded above; public DocumentCommands and OcrWorkPort method signatures retained, including requeue Result<void> |
| Markdown / links | All relative links resolve (architecture 7, monitoring 2, plan 23); table column counts and code fences checked |
| Mermaid | All 18 diagrams parsed successfully (17 architecture, 1 PR graph); no application graph execution implied |
| Illustrative code syntax | Five TypeScript snippets parsed without errors using cached TypeScript 6.0.3; four PowerShell blocks parsed without errors. No SDK typechecking/install/build or snippet execution performed |
| Privacy / repository scope | No private-key/GitHub/Sentry-token pattern detected; git diff whitespace check passes; only the three authorized documentation files changed/created. No source/dependency/skill/CI/config changes |
| Read-only account probe | Attempted, Blocked: CLI project view returned Not authenticated plus EPERM at its user-level database. No account result, project mutation, dashboard change or application event transmission |

Remaining **Not Run / unverified** gates: lockfile-resolved SDK/options, account
Logs/queries/permissions/limits, final JS/native/metadata privacy and IP policy,
actual success/failure delivery and aggregation, >=5 actual external participants
and interpretation/improvements, plus existing native/build/API33/signing gates.
These document checks do not complete any of those activities. Human review is
required before implementation; H-MONITOR authorization itself need not be requested again.

