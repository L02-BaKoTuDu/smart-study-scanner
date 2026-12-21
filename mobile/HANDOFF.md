# Smart Study Scanner — mobile handoff

## Current baseline — 2026-12-20

Latest verified remote main: `2496c80`, merged PR#20 containing M5 commit
`7e23d4cd920a16d87cb0b776576ca87cf580b305`. M4 was PR#19, M2/E-OCR PR#17,
M2 follow-up/benchmark/M3 PR#18. Main was fetched under the owner's instruction.

Current branch: `mobile/m6-preintegration-apk`, created from that main. Owner
requests M6 implementation, code first/tests after, **no stage/commit/push/merge**.
Keep the dirty .gitignore, data, Information and prior scratch. Do not activate
M7 production OCR/monitoring or infer final acceptance from a candidate.

M5 non-OCR Catalog and real-SDK audit evidence remains in
[M5 verification](docs/m5-catalog-monitoring-verification.md). Normal composition
is still Placeholder OCR and Noop monitoring. M6 adds candidate tooling and
verification; it does not bind the delivered ML Kit factory.

## Read in this order

1. [AGENTS.md](AGENTS.md) and [roadmap](tmp/plans/README.md).
2. [PROGRESS.md](tmp/plans/PROGRESS.md) for actual results and artifact identity.
3. [WORKFLOW.md](tmp/plans/WORKFLOW.md) and [VERIFICATION.md](tmp/plans/VERIFICATION.md).
4. [M6 phase](tmp/plans/phase-06-verification-release.md), [preparation](docs/m6-preparation.md) and [local candidate tooling](docs/local-candidate.md). Read M5 verification only for retained monitoring/Catalog evidence.
5. [Executed M6 evidence](docs/m6-verification.md) and [Redmi checklist](docs/m6-physical-device-checklist.md) before next-session device work.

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
| [M5 / PR-17](tmp/plans/phase-05-services-monitoring.md) | Merged via PR#20: real public GET, selection, transactional local import/provenance/idempotency, preserved edits/errors; see M5 evidence. |
| M5 / PR-18 | Controlled real SDK API34 receipt/privacy/complete-report reconciliation passed: 10 logs, four phases × 17 business checks, 356 deterministic tests. Normal app stays Noop pending candidate-specific release/transport audit. Real OCR remains M7. |
| [M6 / PR-19–21 preparation](tmp/plans/phase-06-verification-release.md) | Local technical gates closed with documented evidence limits. m6.5 same-SHA API33/API34 standalone;4→5 active Batch receipt preserved;fresh native storage/Save/StorageFull recovery pass. Redmi m6.4 and resource m6.3 proofs retained by identity. Ready for assigned M7 integration;no Git delivery. |
| [M7 / final acceptance](tmp/plans/phase-06-verification-release.md) | Pending. Bind the delivered `createMlKitOcrModule` in normal bootstrap, reuse private-image leases and dispose the engine when its graph closes. Verify real offline Save → OCR/FTS → Search → same Preview, retry/restart/delete, real-engine telemetry and quality/resource evidence. Finish actual participant evaluation and test the same signed standalone APK on API34 and API33 with Metro stopped. |

M5 final local gate: **356 tests / 40 suites**, typecheck/lint/production guard passed; architecture 118 files. API34 Catalog host verified import/idempotency/offline restart/local workflow/200% UI. A separate real-SDK audit package verified 10 received Logs and complete JSONL reconciliation, local/reject/offline isolation (17 business checks each), with no native Sentry/Fake/OCR engine. Normal signed-package/API33/physical/real-OCR/participant acceptance remains pending; the normal app monitoring flags stay false. See the M5 report for actual artifact and source identity, fixed protocol trace sentinel, account limits and measured sample limitations.

## Historical M5 review and M6 readiness

Local Codex diff review covered the modified files and all new M5 source,
regression tests, developer audit/transport/helper and documentation. No blocking
code finding was identified. This is the implementing agent's review, not an
independent student review. Reused unchanged 356-test evidence; no fresh native
or full-suite rerun was needed for this documentation-only handoff.

At the M5 handoff, [M6 preparation](docs/m6-preparation.md) listed the candidate
boundary and device/build/signing matrix. Only API34 was available and the local
standalone helper had not been implemented. These are historical conditions;
the current M6 implementation/evidence below supersedes them. The native seed
uses the debug template key; it is never custodian-approved final signing.

M5 delivery and the owner's PR merge are complete. M6 now owns the separate
branch from verified main and remains uncommitted/unpushed under the current
instruction. Do not rerun the historical M5 delivery or automatic local merge.

## M6 implementation checkpoint

Current source gate: typecheck/lint/production pass, **371 tests / 44 suites**,
architecture119. Fresh targeted storage/Save/Batch review: **30/30 tests across
3 suites**. Source119/lock/native fingerprint match the prepared candidate and
the isolated native probe snapshot. No production app source changes in this closure.
The host installer now rejects incomplete Android boot;syntax/lint/7guard tests pass.

Read [gate review](docs/m6-gate-review.md) for current disposition and M7 inputs;
[executed evidence](docs/m6-verification.md) for versioned results; and
[Redmi checklist](docs/m6-physical-device-checklist.md) for actual physical cases.
PROGRESS retains historical attempts rather than repeating obsolete Pending
states here. M6 remains uncommitted and unpushed by the owner's instruction.

Latest candidate m6.5/code5 contains arm64-v8a+x86_64, bundled JS/assets, normal Router,
Placeholder unavailable and monitoring Noop. Its signature/alignment/source-map/
identity guards passed;same m6.5 SHA ran standalone on API33/API34. Redmi proof
belongs to m6.4 with identical production sources,not an exact m6.5 phone run.
This is nondebuggable/internal debug-key signing, never final production signing.

Redmi physical gaps are closed for the observed scenarios: native autofocus
recovery near→far, physical90deglandscape capture/Save/restart/Preview, lower-light
flashoff/on capture with owner-confirmed flash/readability, and OS Deny→native
Gallery→fixture Review while CAMERA remained denied. No custom tap-to-focus,
lux/FPS/OCR-quality or independent participant claim. Seven documents remain;
original radios0/0/0,font1.0,rotation0/0 and camera grant restored.

Search fixture proof:1000documents/10486000bytes,30warmqueries;idle first629.2ms,
p50263.6ms/p95349.5ms/reopen263.2ms. Separate under-build failed run is retained.
The completed30minute/31sample resource session belongs to m6.3,not exactm6.4/5;
the resource paths are unchanged and this is not a nativeOCR stability session.

M6 local technical gates are closed with the bounds in the gate review. Fresh
API33 native probes passed storage8/8,Save7/7 and restart3/3 each. Batch injected
StorageFull retained1saved/1failed across process restart;Retry completed2/2,
subject count2/no duplicates. Actual normal-package4→5 install-r preserved an
active2/2Batch receipt and readable image. Metro-off m6.5 smoke passed both APIs.
An older batch already acknowledged Done was not treated as a lost-data defect.

Latest APK SHA2564817f872e50bee62fd87b39386cfde94f99a15f38e0306d45b55a599b0a3f600,
stable copy .verification/m6-input/candidate-v5/app-release.apk. Build11m43s,
100118389bytes. Source119/lock and source-map identity match m6.4. Both AVDs
soft-stopped with data retained;Metro stopped/reverse removed. No further Redmi
operations. Ready to start M7 integration when assigned,not final acceptance.

Normal app still has no production OCR binding/Sentry activation. M7 needs the
delivered ML Kit factory integration, real offline end-to-end and telemetry/
privacy evidence, final custodian signing/exact final APK and actual>=5nonteam
participant evaluation. Owner handles recruitment, key custody, independent
student review and authorized Git delivery. Remote CI/human review remain Pending.

## Product and release boundaries

- `createApplication.ts` calls `createOcrModule()`. Its normal engine is
  `PlaceholderOcrEngine` (Unavailable). Fake OCR is confined to verification.
  Read [OCR handoff](tmp/plans/ocr-handoff.md) before M7 and reuse the factory.
- The backend and M5 app Catalog integration are implemented using
  [GET /api/subjects](https://smart-study-scanner.onrender.com/api/subjects).
  See [API documentation](../docs/05-api-documentation.md). The scope is
  offline-first with local documents. Auth, cloud sync and server OCR remain
  future product work.
- Final real-engine API33 and physical-device compatibility, candidate-specific Sentry privacy/delivery, exact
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

Suggested internal sequence: finish the current M6 gate review and authorized delivery, then
M7 beta integration and final gates as early as possible; collect user feedback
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
