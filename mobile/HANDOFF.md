# Smart Study Scanner — mobile handoff

## Current baseline — 2026-12-19

GitHub `main` is at `de2b7a2d09335e52e8a70850af58d1a475f36ce8`.
M4 commit `85ce64d088f9208d6bec063bd7b74e6400e894c9` is included through
merged PR #19. PR #17 contains M2/E-OCR; PR #18 contains the M2 follow-up,
corrected OCR benchmark and M3.

The active branch is `mobile/m5-catalog-monitoring`, created from that verified
main. M5 Catalog and monitoring transport changes are uncommitted and unpushed.
Catalog integration and controlled non-OCR Sentry account/delivery/privacy/report
gates are verified on API34, including 10 received Logs and complete export
reconciliation. Normal-app monitoring stays Noop until its candidate-specific
release/transport audit; real OCR and final production evidence remain M7.
Review [M5 verification](docs/m5-catalog-monitoring-verification.md) and PROGRESS
for exact artifact identity, evidence and remaining gates.

Current owner scope: review/handoff M5 and **prepare M6 documentation/readiness**.
Do not stage, commit or push until the owner approves the proposed commands.
The owner creates the PR and merges it; do not create/merge PRs or start M6/M7
implementation in this preparation task. Preserve private files and the
pre-existing dirty .gitignore.

## Read in this order

1. [AGENTS.md](AGENTS.md) and [roadmap](tmp/plans/README.md).
2. [PROGRESS.md](tmp/plans/PROGRESS.md) for actual results and artifact identity.
3. [WORKFLOW.md](tmp/plans/WORKFLOW.md) and [VERIFICATION.md](tmp/plans/VERIFICATION.md).
4. [M5 plan](tmp/plans/phase-05-services-monitoring.md) and [M5 verification](docs/m5-catalog-monitoring-verification.md) for the implementation, completed controlled checks and remaining candidate-specific gates. For M4 maintenance use the [M4 plan](tmp/plans/phase-04-batch.md).

## Implemented and verified

| Milestone | Delivered scope |
| --- | --- |
| M0 | Router shell, SQLite/migrations, private files/leases, durable Save receipts, Library, local Subject CRUD, architecture guards and typed telemetry foundation. |
| M1 | Camera/Gallery, permission handling, crop/rotate, metadata, Save and saved-image Preview. |
| M2 | Foreground OCR lifecycle, guarded SQLite/FTS commits, Retry/restart recovery, offline title/text Search, global/scoped/date filters, sort, page retention and telemetry semantics. |
| M3 | Document title/subject editing, delete/GC, Preview with two-pointer zoom/pan, OCR expansion and native clipboard. |
| M4 | Ordered Gallery multi-select, persistent SQLite batch manifest, stable per-item titles/IDs, shared Save and per-item OCR, partial retry/cancel/restart recovery, batch Preview and Subject context. Locally verified on API34. |
| E-OCR (PR-16) | Bundled ML Kit Latin 16.0.1, `createMlKitOcrModule(images)`, contract tests and isolated real-engine API34/benchmark evidence. Production composition is scheduled for M7. |

The reviewed M3 tree passed 287/287 tests across 33 suites, TypeScript, lint
(excluding local generated scratch files), architecture checks (101 production
files) and production preflight on 2026-12-16. API34 deterministic OCR/Search and
M3 UI checks passed, including native Copy, two-finger zoom and 200% font.
The M4 working tree passed 296/296 tests across 35 suites, typecheck, lint,
architecture (107 production files) and production preflight. On API34 the
verification host selected four photos from the actual Android picker,
reordered/removed one, saved one of three, handled a controlled StorageFull
failure, recovered after a real process restart and retried exactly two.
The same manifest identities remained, with three receipts and separate OCR
outcomes (completed/no_text/failed). Preview/Zoom, Subject context and Cancel
were exercised. See PROGRESS for evidence and limitations.

The corrected KAN-7 benchmark processed 110 images, scored 109 and excluded one
empty reference. CER 0.448, WER 0.607 and keyword recall 0.593 were measured on
the emulator. The ordinary-text 80% quality target remains unassessed. The
separate real first-offline recognition probe passed 8/8 with bundled ML Kit.
See PROGRESS for timing, limitations and the previous scoring method.

## Remaining implementation and acceptance

| Milestone | Status and required next work |
| --- | --- |
| [M4 / PR-15](tmp/plans/phase-04-batch.md) | Merged in GitHub PR #19; base contains the verified M4 commit. Existing API34 proof uses four selected photos; batch cap 20. |
| [M5 / PR-17](tmp/plans/phase-05-services-monitoring.md) | Implemented in working tree: real public GET, selection, local transactional import/provenance/idempotency, preserved edits and error states. See M5 verification for API34 results. |
| M5 / PR-18 | Controlled real SDK API34 receipt/privacy/complete-report reconciliation passed: 10 logs, four phases × 17 business checks, 356 deterministic tests. Normal app stays Noop pending candidate-specific release/transport audit. Real OCR remains M7. |
| [M6 / PR-19–21 preparation](tmp/plans/phase-06-verification-release.md) | Pending. Full app regression, physical capture/flash and Android 13/API33 access, local standalone build, version, signing and clean/restart/upgrade checks. Clearly label the pre-integration Placeholder candidate. Prepare participant study and release materials in parallel. |
| [M7 / final acceptance](tmp/plans/phase-06-verification-release.md) | Pending. Bind the delivered `createMlKitOcrModule` in normal bootstrap, reuse private-image leases and dispose the engine when its graph closes. Verify real offline Save → OCR/FTS → Search → same Preview, retry/restart/delete, real-engine telemetry and quality/resource evidence. Finish actual participant evaluation and test the same signed standalone APK on API34 and API33 with Metro stopped. |

M5 final local gate: **356 tests / 40 suites**, typecheck/lint/production guard passed; architecture 118 files. API34 Catalog host verified import/idempotency/offline restart/local workflow/200% UI. A separate real-SDK audit package verified 10 received Logs and complete JSONL reconciliation, local/reject/offline isolation (17 business checks each), with no native Sentry/Fake/OCR engine. Normal signed-package/API33/physical/real-OCR/participant acceptance remains pending; the normal app monitoring flags stay false. See the M5 report for actual artifact and source identity, fixed protocol trace sentinel, account limits and measured sample limitations.

## M5 review and M6 readiness

Local Codex diff review covered the modified files and all new M5 source,
regression tests, developer audit/transport/helper and documentation. No blocking
code finding was identified. This is the implementing agent's review, not an
independent student review. Reused unchanged 356-test evidence; no fresh native
or full-suite rerun was needed for this documentation-only handoff.

[M6 preparation](docs/m6-preparation.md) now lists the exact candidate boundary,
normal Router/standalone/API33/physical/upgrade matrix, build/signing/version
inputs and the order of implementation. Only API34 emulator is currently
connected; API33/physical access and custodian signing remain prerequisites.
The generated native seed signs release with the debug template key; there is
no local standalone release helper yet. Do not treat that seed/audit APK or
source-only production guard as final artifact acceptance.

M5 delivery: wait for owner approval of the explicit file allowlist and commit/
push message, then push only mobile/m5-catalog-monitoring. Owner creates PR to
main and merges. M6 implementation follows that integration on
mobile/m6-preintegration-apk from verified latest main. No stage/commit/push,
branch switch or M6 build was done in this review/preparation checkpoint.

## Product and release boundaries

- `createApplication.ts` calls `createOcrModule()`. Its normal engine is
  `PlaceholderOcrEngine` (Unavailable). Fake OCR is confined to verification.
  Read [OCR handoff](tmp/plans/ocr-handoff.md) before M7 and reuse the factory.
- The backend and M5 app Catalog integration are implemented using
  [GET /api/subjects](https://smart-study-scanner.onrender.com/api/subjects).
  See [API documentation](../docs/05-api-documentation.md). The scope is
  offline-first with local documents. Auth, cloud sync and server OCR remain
  future product work.
- API33 and physical-device compatibility, candidate-specific Sentry privacy/delivery, exact
  production APK and independent participant study still need evidence.
  Remote CI and independent human review were not checked in this checkpoint.

## Assignment 3 delivery

The official deadline is December 25, 2026 at 23:59 Vietnam time.
Alongside completing the remaining app milestones, the group needs to:

- Prepare device access and recruit at least five participants outside the
  development team now, then evaluate the implemented app on a usable beta.
- Collect and interpret user-interaction and technical-reliability data.
  Record feedback, findings, a meaningful improvement and retest where
  feasible, and remaining issues in GitHub Project.
- Deliver one installable APK compatible with API33, with a downloadable link,
  an operating backend, setup instructions and identifiable release version.
- Update the BTL2 landing page with actual app screenshots, APK download,
  installation instructions and feedback. Prepare an A0 poster PDF.
- Complete `L02_BaKoTuDu_report.pdf` with actual architecture, MVP versus design,
  student contributions, tests/deployment, evaluation, and links to GitHub
  Organization/repos, Project, APK, landing page, poster, Figma/Behance,
  testing/evaluation/monitoring evidence and AI contribution documentation.
- Complete [AI_ASSISTANCE.md](AI_ASSISTANCE.md) and the report's AI Usage and
  Contribution Statement with accurate L0–L3 disclosure, actual substantial
  student contributions, review and verification under course policy.

Suggested internal sequence: review the verified M5 diff and deliver only when authorized, complete
M6/M7 beta and device checks as early as possible, then collect user feedback
and metrics in time for an improvement/retest before freezing the APK and
report by December 24. Other members can prepare materials and participant
logistics while app implementation continues.

## Environment and evidence

Portable specifications are [architecture](docs/architecture.md),
[monitoring](docs/monitoring.md), [features](docs/specifications/features.txt)
and [MVP scope](docs/specifications/mvp-scope.md). The original archived plan is
audit material. Use tracked specifications on other machines.

Expo 58.1.3 / RN 0.88.2 / React 19.3. Reuse compatible installed dependencies,
the verification build helper and existing AVD when available.

Compatible verification debug artifact (`com.smartstudyscanner.mobile.test`, x86_64,
API34, local Metro and Fake OCR for UI checks). M4 reused the compatible native
APK and updated the isolated JS snapshot under the B2 profile.

- SHA-256 `73F996F886C80C5F30D93515DC9F9298BCB2C839004E4A3520938CFE8B251A8B`
- Native fingerprint `d6c946030a258983be821dff6d9a681aa0662e6a100b2d49572a910d9047f404`
- Windows CMake fix, M3/M4 device results and evidence limitations in [PROGRESS.md](tmp/plans/PROGRESS.md).

Check actual device settings and artifact availability when implementation
resumes. Further application changes and Git delivery follow task-owner
authorization.
