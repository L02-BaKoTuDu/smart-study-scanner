# Smart Study Scanner — mobile handoff

## Current baseline — 2026-12-18

GitHub `main` is at `0db11d6036e0204aa7e81e5ae0356e9db71a78e1`.
PR #17 merged M2/E-OCR (`83ee44d`). PR #18 merged the M2 follow-up, corrected
OCR benchmark and M3 (`730cc85`). The main tree matches the reviewed M3 commit.
M4 is implemented and locally verified, awaiting the owner's commit/push and
merge decision. M5 is the next planned milestone.

The current workspace is on `mobile/m4-batch-import`, based on verified main
commit `0db11d6`. M4 source and documentation changes are in the working tree.
Preserve local private files and check the latest merged main before starting
the next authorized milestone.

## Read in this order

1. [AGENTS.md](AGENTS.md) and [roadmap](tmp/plans/README.md).
2. [PROGRESS.md](tmp/plans/PROGRESS.md) for actual results and artifact identity.
3. [WORKFLOW.md](tmp/plans/WORKFLOW.md) and [VERIFICATION.md](tmp/plans/VERIFICATION.md).
4. [M5 plan](tmp/plans/phase-05-services-monitoring.md) after M4 review and
   integration. For M4 maintenance use the [M4 plan](tmp/plans/phase-04-batch.md).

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
| [M4 / PR-15](tmp/plans/phase-04-batch.md) | Implemented and locally verified. Await owner review, commit/push and merge. The batch limit is 20; the actual API34 picker test used four selected photos. |
| [M5 / PR-17](tmp/plans/phase-05-services-monitoring.md) | Pending. Integrate the public `GET /api/subjects` as a sample-subject Catalog. On 2026-12-18 the deployed GET returned HTTP 200 with four subjects. Map its array DTO, support selection and idempotent local import, retain local edits/counts and handle offline/timeout/error. The `catalog_origins` table already exists. Verify EMU-022/023 with real API and offline restart. |
| M5 / PR-18 | SDK, bounded events, observers and Noop/Fake ports exist. `src/bootstrap/monitoring.ts` sets `privacyReady:false`, `accountReady:false` and passes false for wire verification. Finish privacy/account and final envelope checks, real received Sentry interaction/reliability events, query/export reconciliation and evidence (EMU-024). |
| [M6 / PR-19–21 preparation](tmp/plans/phase-06-verification-release.md) | Pending. Full app regression, physical capture/flash and Android 13/API33 access, local standalone build, version, signing and clean/restart/upgrade checks. Clearly label the pre-integration Placeholder candidate. Prepare participant study and release materials in parallel. |
| [M7 / final acceptance](tmp/plans/phase-06-verification-release.md) | Pending. Bind the delivered `createMlKitOcrModule` in normal bootstrap, reuse private-image leases and dispose the engine when its graph closes. Verify real offline Save → OCR/FTS → Search → same Preview, retry/restart/delete, real-engine telemetry and quality/resource evidence. Finish actual participant evaluation and test the same signed standalone APK on API34 and API33 with Metro stopped. |

## Product and release boundaries

- `createApplication.ts` calls `createOcrModule()`. Its normal engine is
  `PlaceholderOcrEngine` (Unavailable). Fake OCR is confined to verification.
  Read [OCR handoff](tmp/plans/ocr-handoff.md) before M7 and reuse the factory.
- The backend is implemented. M5 needs a working app integration with
  [GET /api/subjects](https://smart-study-scanner.onrender.com/api/subjects).
  See [API documentation](../docs/05-api-documentation.md). The scope is
  offline-first with local documents. Auth, cloud sync and server OCR remain
  future product work.
- API33 and physical-device compatibility, real Sentry privacy/delivery, exact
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

Suggested internal sequence for the remaining week is M4 review and M5 first, complete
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

Latest verified debug artifact (`com.smartstudyscanner.mobile.test`, x86_64,
API34, local Metro and Fake OCR for UI checks). M4 reused the compatible native
APK and updated the isolated JS snapshot under the B2 profile.

- SHA-256 `73F996F886C80C5F30D93515DC9F9298BCB2C839004E4A3520938CFE8B251A8B`
- Native fingerprint `d6c946030a258983be821dff6d9a681aa0662e6a100b2d49572a910d9047f404`
- Windows CMake fix, M3/M4 device results and evidence limitations in [PROGRESS.md](tmp/plans/PROGRESS.md).

Check actual device settings and artifact availability when implementation
resumes. Further application changes and Git delivery follow task-owner
authorization.
