# Progress and handoff

## Active M7 checkpoint

Owner authorized M7 after merge PR#21. Verified origin/main and local base
`4c3fb76a37d70d46bee7d2ebd70a384f341c16a5` contains M6 `4c9d896`.
Branch `mobile/m7-final-acceptance`; no stage/commit/push/merge authorized.
Owner confirms internal integration APK first, final keystore not yet selected;
actual non-team participants and schedule arranged, study results not supplied.
Current execution/evidence: [M7 integration](../../docs/m7-integration.md).
All baseline/current-execution notes below before the M7 checkpoint are historical.


Current baseline — 2026-12-19. GitHub main is
`de2b7a2d09335e52e8a70850af58d1a475f36ce8` (M4 merge PR #19). It contains
M4 `85ce64d088f9208d6bec063bd7b74e6400e894c9`, M3/M2 follow-up from #18 and
M2/E-OCR from #17. Main-app ML Kit binding remains scheduled for M7.

Historical M1 record: M1 (original PR-09/10) completed and locally integrated on
2026-12-14. Active branch mobile/dev; feature mobile/m1-capture preserved.
Source commit f11a5e59f75f29c7275c6d2e0cdc50fd66c3933f; local --no-ff merge
34d1bb1d7dd5108305b3b8a5de725091797f0108. Mandatory local checks Passed.
Application/native/config content equals the tested feature commit; no conflict
resolution or source change occurred during integration. No test/build rerun is
needed for this documentation checkpoint. Main and existing branches are intact.
M1 implementation used no remote operations. On2026-12-14 the owner authorized
one push of mobile/dev to publish this handoff. No other remote operations are
authorized; remote CI and human review remain Pending.

## Current execution — 2026-12-19

Active branch: `mobile/m5-catalog-monitoring`, created from verified latest main
`de2b7a2`. The current owner authorized checking main and implementing M5,
code first / test afterward; **no commit, push, merge or next milestone**.
Remote main SHA and M4 ancestry were verified by read-only Git operations for
this explicit request. Older local-only authorization notes below are historical.

M5 Catalog and privacy transport are in the working tree. Full regression:
340 tests / 39 suites, architecture 118 files. Real Sentry receipt/account/
privacy/query gates are Blocked; monitoring stays Noop. Native evidence and
remaining acceptance are in the latest M5 checkpoint and
[verification](../../docs/m5-catalog-monitoring-verification.md).

## Historical local facts recorded before the December 14–18 merges

| Item | Observed local state |
| --- | --- |
| Original/planning checkout | D:/BTL2-Mobile/smart-study-scanner; mobile/verify-mobile-baseline at 5f3803d |
| Implementation checkout | D:/BTL2-Mobile/.worktrees/mobile-implementation; mobile/dev, M1 merge34d1bb1 |
| Historical verified mobile/dev base | c10da4614d2b9394330206ac6d52ad429457afeb; cached origin/mobile/application-shell; entire tree equals 0d67341 |
| Local main | 714f338, older implementation; do not modify it |
| Cached origin/main | 77b26f2; includes PR-07, does not contain final PR-08 commit (ancestor exit1) |
| Existing mobile/dev | M1 locally merged --no-ff at34d1bb1; source f11a5e5, feature branch retained |
| Historical GitHub numbers | #13 PR-07; #14 PR-08 into dependency branch; #15 integration follow-up. Current remote state not checked; never assume pushed/merged from names |
| Current remote CI / independent human review | Pending/not checked in local-only workflow; no remote operations permitted |

Planning documents are mirrored byte-for-byte in both checkouts, because the old
checkout owns the original plan/spec amendments while the implementation checkout
owns current code/evidence. They are one logical plan, not separate roadmaps.
Keep their handoff synchronized when deliberately updating this workspace.
tmp remains ignored under existing Git rules; use explicit file inspection.

## Completed work — exclude from remaining implementation

| Original ID | Source commit | Implemented / recorded evidence in implementation mobile/ |
| --- | --- | --- |
| PR-01 | a0e6c62 + baseline fix5f3803d | Locked SDK/toolchain/build/startup; docs/baseline-verification.md |
| PR-02 | 97c82ff | Jest/RNTL/architecture/production guards; docs/test-foundation.md |
| PR-03 | 4d70f25 | OcrEngine + ProcessOcr contracts; deterministic Fake; isolated test app; docs/ocr-contract-verification.md |
| PR-04 | 1fd9793 | Historical native spike exists; debug/release + real API34 component evidence in docs/native-ocr-verification.md. Frozen legacy work, not production integration or a new task |
| PR-05 | 31e0869 | SQLite/migrations/FTS/private files/leases; native8/8 and restart; docs/storage-foundation-verification.md |
| PR-06 | 0ccc09d | Shared durable Save/receipts/compensation and queries; native public Save7/7 + restart3/3; docs/library-save-verification.md |
| PR-07 | 3a8419d + evidence317314c | One graph, Router/tokens/fonts, real read states, strict gated telemetry; API34 tabs/Back/resume/offline/200% and both native builds; docs/shell-verification.md |
| PR-08 | d6e78e7 + evidence0d67341 | Subject CRUD/name/revision rules, counts/4 sorts/Uncategorized/S07/editor; native8/8 + restart3/3, actual UI/keyboard/200%; docs/subject-management-verification.md |

Recorded aggregate: 187 tests/22 suites; strict app/test TypeScript, lint,
architecture (61 production files) and production guard passed in the prior
implementation session; final affected tests21/21 passed. These were inspected,
not rerun during documentation work. Historical checkpoint records source CI
49113585962 (PR-07,169 tests/19 suites) and49114446359 (PR-08,187/22) successful;
they are historical evidence, not fresh remote status or a current local merge gate.
Existing evidence is immutable for this refactor, including older checkpoint
wording. Live status belongs here rather than triggering CI-only source commits.

The normal composition has Capture and Save, the OCR runner with
PlaceholderOcrEngine, Search, document management and the advanced Preview.
The delivered ML Kit factory remains scheduled for M7 binding. M4 Batch is merged. M5 Catalog is implemented locally; real Sentry delivery remains blocked.

## Remaining milestone status

| ID | Status | Next acceptance/evidence |
| --- | --- | --- |
| M0 / PR-01–08 | Implemented; historical local evidence inspected | Regression only when affected; no feature redo |
| M1 / PR-09/10 | Merged through PR #16 | AC-09.1–4 + AC-10.1–4; docs/capture-verification.md; physical checks at release |
| M2 / PR-11/12 | Merged in PR #17; follow-up in #18 | Durable lifecycle with Placeholder, deterministic Fake retrieval/recovery, global/scoped Search and native Gate D evidence recorded |
| M3 / PR-13/14 | Merged in PR #18 | Metadata/delete/GC/races, native Zoom/Copy and context evidence recorded |
| M4 / PR-15 | Merged in PR #19 | Verified M4 source 85ce64d is an ancestor of main de2b7a2 |
| M5 / PR-17/18 | Implemented locally; mandatory Sentry gate Blocked | Catalog import + final-envelope guard + 340 tests; actual account/privacy/receipt/query evidence unavailable; do not merge M5 as fully accepted |
| M6 / PR-19–21 preparation | Not started | Full pre-integration regression, API33 candidate, standalone placeholder APK explicitly labelled pre-integration |
| E-OCR / PR-16 | Engine merged in #17; benchmark correction in #18 | createMlKitOcrModule + contract tests; real API34 offline probe and corrected 110-image benchmark. Main-app binding and end-to-end acceptance wait for M7 |
| M7 / PR-19–21 final | Blocked on external/final gates | Real engine, full production metrics/study, exact signed API34/API33 APK |

## Decisions / blockers

- Approved and retained: H-TEST isolated .test/Fake/Noop; H-DATA virtual
  Uncategorized, non-destructive subject deletion, title1–200 Unicode codepoints,
  subject1–120 NFC/whitespace/case-insensitive retaining accents, effective browse
  date capturedAt ?? createdAt. H-MONITOR fixed success/failure scope is approved.
- Current request supersedes historical H-NATIVE/ADR-06 production ownership:
  no app-team ML Kit installation/native adapter/model choice/accuracy benchmark.
  Existing PR-04 code/evidence is preserved; external engine is not activated.
- Batch remains in scope; do not reopen inclusion as a routine approval question.
  H-SEARCH literal AND/prefix/folding/date semantics are reconciled and implemented.
  H-CATALOG is implemented; scoped live API34 integration evidence is recorded in the M5 checkpoint. Normal standalone-package checks remain M6/M7.
- Actual Sentry account/final-wire/IP/SDK metadata/query/privacy/retention gates
  remain unverified; remote collection stays fail-closed/Noop until proven.
  Placeholder/Fake/pre-integration data cannot establish production OCR metrics.
- API33 device access, physical capture/flash/ABI evidence, signing custodian,
  distribution authorization and >=5 non-team participants remain final blockers.
  They do not block independent M1–M5 development or justify fake completion.

## Authoritative source / evidence map

- Current code, package scripts/lock, AI_ASSISTANCE and all verification documents/
  screenshots: implementation checkout mobile/ above. Expo58.1.3/RN0.88.2/React19.3
  observed in its manifest; do not reinstall or upgrade to start the next phase.
- Normative architecture/monitoring amendments and product inputs: ORIGINAL
  checkout mobile/docs/architecture.md, mobile/docs/monitoring.md,
  mobile/tmp/Features.txt, mobile/tmp/04-MVP-Scope-and-Implementation-Plan.md.
  Implementation copies now match the amended sources byte-for-byte; product
  inputs were copied for self-contained execution. Preserve the originals.
- Original dirty files to preserve: mobile/docs/architecture.md SHA256
  dfb8151289e8dde176c3484dcc74f9ea28f7630da4cb2fe0536c75a56f0f8a7f;
  untracked mobile/docs/monitoring.md SHA256
  023e223e473e3055683b4d278ca1b496e9d3f83584247358d3b63fc145b4f470;
  untracked root HANDOFF.md. Old HANDOFF/cache progress is historical, not current
  authorization or workflow. Preserve all those files without overwriting.
- Archive exact input:312327 bytes, SHA256 f13cd5691a510fb51c150c66855ad8d043f2774527809b1b9b0892ad6713d4bd.
  [archive/original-plan.md](archive/original-plan.md) is audit-only, unchanged.

## Historical documentation checkpoint

### Historical documentation-refactor validation

Local validator Passed: all21 original PR mappings/requirements/dependencies,
75 exact original AC bodies (once each),32 original EMU step/result scenarios,
acyclic original/local dependency graphs,130 local links across two identical
planning mirrors, and1501 protected source/evidence/spec files unchanged. Archive
is byte-identical at312327 bytes and the SHA above. No current branch/ref was
created or rewritten; tracked edits are documentation only. tmp/plans files are
present on disk under existing ignore rules and were explicitly inspected.
Default M1 context is about34 KB versus328 KB for old plan+AGENTS (about90% fewer
bytes, not a measured tokenizer count); optional trace/case/history files load only
when relevant. App tests, APK/device checks and remote operations were not run.
Remote CI and independent human review remain Pending.

M1 is complete and locally merged. Do not repeat PR-01–10. Next ready milestone is M2 (PR-11/12),
phase-02-ocr-search.md, after task-owner authorization for that scope. Normal OCR
is placeholder unavailable; external E-OCR owns the real engine. Reuse the SDK58
dependencies, existing AVD and compatible native artifacts; no remote Git/GitHub.

At meaningful checkpoints replace this handoff with: milestone/branch/base/tested
SHA and dirty scope; completed original AC IDs; actual command exits/test/native
fingerprint/device/engine/evidence; local review/merge SHA; remaining blockers and
next ready milestone. Keep remote CI/human review Pending unless separately
authorized/actually verified. No per-command diary or duplicate status tables.

## M1 verified checkpoint — 2026-12-14

- Original PR-09/10 and AC-09.1–4/AC-10.1–4: scoped local checks Passed.
  EMU-009/010/011/012 and affected005/006/007/008 checks passed. Full evidence and
  failed fixture attempts: implementation mobile/docs/capture-verification.md (source map above).
- Final source: typecheck, lint, test:ci221/221 in27 suites, architecture79 files,
  production guard exit0. Expo dependency check up to date; Doctor20/20.
- Normal composition uses real existing OcrEngine contract + explicit unavailable
  Placeholder. No runner yet; no Fake/native factory in normal import graph.
  Legacy native factory is frozen in ocr/native-module.ts for existing probes.
- Gallery/Camera, permission/fallback/retake/flash facts, private immutable drafts,
  genuine crop/rotate/EXIF, retained metadata/SubjectEditor, common receipt-aware
  Save observation, saved-ID Preview and actual Library/Subject photos/counts done.
  Persisted terminal OCR outcomes remain visible; no recognized text is fabricated.
- Native debug/release builds Passed; final native fingerprint
  0491d0c0a9aff75e112efc8f3032473b05ef7db99c2b19043f55e0e0c1f651fa.
  Optional Camera barcode/document-scanner runtimes disabled; no native OCR source,
  model or dependency change. Normal APK SHA256
  b2ad9525b4337466a93ec2ddcbe3c97f7a049cf648a5b70af11067b279bfdf94.
- API34 x86_64 Medium_Phone/emulator-5554: native Save7/7 + restart3/3,
  Subjects8/8 + restart3/3; native PNG/DB readback3/3, exact saved receipts,
  original Gallery hashes unchanged; real rollback/retry FakeTelemetry1/1.
- Normal release Gallery→Subject/create→Save→Preview→Library and subject-origin
  Camera denial/grant/fallback/retake→Save→Preview→same subject Passed.
  Two controlled documents persist in M1_NormalGeometry. No data wipe/uninstall.
- Font200%/keyboard/48dp controls verified; unsaved large-font draft discarded.
  Metro stopped; Wi-Fi/data0 and no default route, cold PID12208→13542 restored
  both photos/subject offline. Background/resume retained context; bounded current
  PID log had0 fatal/JS matches. Font1.0/Wi-Fi1/data1/IME1 restored. Metro stopped.
- APK is local Android Debug signed, pre-integration, x86_64 QA only. Physical
  optics/flash, API33/final artifact, external real OCR, Sentry delivery/privacy,
  independent human review and remote CI remain Pending under their later owners.
- Local review Passed; source commit f11a5e59f75f29c7275c6d2e0cdc50fd66c3933f;
  local --no-ff merge 34d1bb1d7dd5108305b3b8a5de725091797f0108. App/source/config
  diff versus the tested feature commit is empty. No remote operations.
- Post-merge archive/spec hashes and native fingerprint were verified unchanged.
  File-scoped attributes preserve the immutable archive and approved monitoring
  formatting plus native/plan line endings across Windows branch switches.
- Next: M2 OCR lifecycle and Search, original PR-11/12; do not start outside
  current M1 authorization. H-SEARCH approval/remaining phase dependencies apply.

## Publication / portable handoff — 2026-12-14

Owner request: package current work and push mobile/dev once. This exception
supersedes earlier no-push wording only for this checkpoint; local workflow
continues for future implementation. No main/other branch update or CI polling.
Start at mobile/HANDOFF.md, then the standard context order. M2 remains next and
is not authorized by this packaging request.

Tracked portable inputs: docs/architecture.md, docs/monitoring.md,
docs/specifications/features.txt (Features.txt), docs/specifications/mvp-scope.md
(MVP scope document). Use these on a new checkout; ignored tmp input files and
machine cache paths are historical/local conveniences, not required handoff files.
Previous source/merge/test/APK/evidence identities remain unchanged. This is a
documentation-only packaging checkpoint; no app tests/builds were rerun.

## M2 verified checkpoint — 2026-12-15

- Scope: original PR-11 (OCR lifecycle) and PR-12 (offline Search), AC-11.x/AC-12.x.
  Branch mobile/m2-ocr-search at 8c3b740; changes stay in the working tree, with no
  commit, merge or push performed in this checkpoint.
- PR-11: the OCR worker is connected to the existing Save flow. A saved document is
  claimed, recognized and committed in one SQLite transaction that writes the
  terminal OCR state and the FTS projection atomically. Attempt id and revision CAS
  reject stale callbacks, so an old result can never overwrite a newer terminal one.
  Queued/running work is recovered after app restart with bounded recoveries
  (MAX_OCR_RECOVERIES=3), an interrupted claim returns to the queue, and Retry
  requeues exactly one attempt per document. A saved image stays previewable while
  its OCR is pending or failed; the title is searchable in every OCR state.
  Normal composition uses PlaceholderOcrEngine; FakeOcrEngine stays test-only.
- PR-12: Search placeholder replaced by offline search over title and OCR text,
  global or subject-scoped, with subject and date filters. Query terms are literal
  AND with prefix matching on the last term, folding is diacritic-insensitive while
  snippets keep the original accents and map offsets back to the unfolded text.
  Pending/failed/no_text documents are found by title. Preview navigation keeps the
  query, scope, filters and scroll context on return.
- H-SEARCH reconciliation: literal AND/prefix, folding and date semantics follow the
  recorded decision. One point needs the task owner: whether a global search should
  also offer a saved "recent searches" list. Nothing in the spec requires it, so it
  was not implemented rather than guessed. Filter defaults (empty subject = all,
  empty dates = unbounded) were taken from the spec and are not open questions.
- Subject-scoped search (F3.2/FLOW-05): the subject detail screen opens
  app/(tabs)/subjects/[id]/search.tsx, which reuses the shared SearchRoute with the
  chosen subject scope. The global search tab is unchanged, and Back from Preview
  keeps the query, filters and subject scope. Recent-searches history stays out of M2.
- search.performed now emits once per user-initiated initial query that has
  keywords, completes successfully and is still current (0-result queries included).
  Automatic subscribe refresh, AppState resume, pagination, errored, cancelled and
  superseded runs are excluded. Regression tests cover each of those paths.
- Commands: typecheck exit0; lint exit0 (--max-warnings=0); test:ci exit0 with
  architecture 97 production files and 278 tests in 31 suites; check:production
  exit0 (normal identity/entry, no Verification or Fake import in production).
- Gate D on API34 x86_64 emulator (emulator-5554), native SQLite/FTS, Fake engine:
  OCR+Search 8/8 and OCR+Search restart 3/3. The probe covers Save, pending
  previewability, title-only hit, one foreground drain, atomic FTS update, snippet
  accent retention, empty-OCR no_text, failure, duplicate Retry guard, successful
  retry with the same document identity, and reopen restart recovery.
- EMU-015/016 evidence:
  - On device (API34 x86_64, native SQLite/FTS, Fake engine): EMU-016 data path
    passed as OCR+Search 8/8 and restart 3/3, covering Save, pending preview,
    title-only hit, one foreground drain, atomic FTS commit, accented snippet,
    no_text, failure, duplicate-Retry guard, successful Retry with the same
    document identity, and reopen recovery with the correct photo.
  - EMU-015 subject scope, filter Apply/Clear and Preview/Back retention were
    verified by the presentation suite (11 tests in __tests__/presentation/
    search.test.tsx) rather than by tapping the device UI, because the verification
    host exposes the probes as buttons, not the full Search screen.
  - Not yet run: real UI taps for EMU-015 on device, punctuation/quote queries,
    stale-response races through the UI, and sort-order switching on device.
- AC-12.3 query latency, same device, synthetic 300-document corpus, 15 samples:
  cold 19.5 ms, p50 14.3 ms, p95 18.9 ms, 30 hits; after a real process restart the
  cold query was 27.7 ms. This is a query-plus-snippet measurement on an emulator,
  not a human retrieval result or a production percentile.
- Remaining: remote CI and independent human review Pending; the real engine is
  delivered locally (see the E-OCR checkpoint) but is not yet bound in the main app;
  API33/final signed artifact still blocked. M3 (PR-13/14) is the
  next ready scope after task-owner authorization.

## E-OCR / PR-16 checkpoint — 2026-12-15

- Delivered the injectable factory createMlKitOcrModule(images) in
  src/features/ocr/production-module.ts, reusing the existing GoogleMlKitOcrEngine
  and the bundled ML Kit Latin 16.0.1 module. It is not bound in the main app:
  normal composition keeps PlaceholderOcrEngine and test targets keep FakeOcrEngine.
  Binding the factory is an M7 decision.
- Engine contract evidence (unit): StoredImageRef validation, lease held until the
  native call settles and released on every path, text/no_text, safe error codes,
  non-Latin rejection, oversized-pixel rejection, cancel, idempotent dispose,
  repeated recognition and the injected factory. 18 tests in that suite.
- Real ML Kit probe, verification APK, API34 x86_64, first recognition after install
  in verified offline state (airplane=1, wifi=0, data=0): PASS 8/8, English and
  Vietnamese fixture characters 59/59, median 319 ms. No network was used.
- Benchmark, same device and APK, real engine, KAN-7 corpus (data/processed_data,
  data/label.md ground truth pushed by the operator): 110/110 images recognised,
  0 skipped, 2 no_text, 1 exact. Mean CER 0.444, mean WER 0.601, keyword recall
  0.593 (distinct ground-truth tokens of 4+ characters found in the output), median
  1490 ms, p95 3836 ms per image. Group mean CER: Projector 0.28, Other 0.80,
  Blackboard 0.81. Worst samples 62, 75, 93, 38, 77. Scoring is normalised edit
  distance after removing [UNCLEAR] markers and collapsing whitespace.
- Reference only, different measurement: KAN-6 reported p50 1294 ms / p95 3111 ms
  and token accuracy 47.9% overall, 57.5% Projector, 3.8% Blackboard. This run used
  the KAN-7 corpus with a whole-page comparison, so the numbers are not a direct
  comparison.
- Limitations: emulator software rendering, no physical device or API33, printed
  dense UI screenshots with heavy layout noise, ground truth from a third-party
  labelling pass, and mean CER/WER/keyword recall are not the A§11.3 acceptance
  metric. The ordinary-text >=80% target is therefore not claimed as met or
  failed here. End-to-end acceptance with the real engine remains for M7.
- Verification APK SHA256 FF09723C96B249A05557F60E8BCFA48668FC231D7868F942889D9DED61F0F594,
  104167035 bytes, native fingerprint 7398aecd945aaf725aab1458f1c57f2cd5a91211553ac00a7e78352353feed5a.

## M2 UI follow-up, OCR scoring and M3 — 2026-12-15

- The M2/E-OCR baseline `83ee44d` merged to `main` in PR #17.
  The follow-up uses the `mobile/m3-management-preview` branch.
- M2: a committed Save now emits a wake-up for a foreground OCR runner that
  was already idle. The runner retains a work hint that arrives during a drain
  and ignores terminal notifications as wake-up sources. Search has an explicit
  sort control, dated filters compare calendar days and the filter sheets reset
  their drafts on reopen. Background refresh retains loaded pages in Search and
  Library. Punctuation-only browse is excluded from search telemetry.
- API34 x86_64: the installed `.test` debug APK ran the current JavaScript via
  ADB reverse with Wi-Fi/data off. A verification host supplied real product
  screens, native SQLite/FTS and private files with synthetic documents and
  Fake OCR. The host controlled navigation between screens.
- EMU-015/016 follow-up: tapped scoped Search, sort, date Apply/Clear, subject
  Cancel and no-op Apply, and searched a quoted OCR query. Saved a synthetic
  photo from an idle worker, force-stopped and relaunched, found it by its OCR
  text, opened the correct Preview and checked that Back retained query and
  subject scope. The stale-response race is checked with a controlled host test.
- M3 (PR-13/14): metadata revision guards, one SQLite transaction for the new
  title and FTS, subject counts derived from current assignments, delete receipt
  and durable GC intent, serialized collection with private image lease checks.
  Preview includes same-image zoom and pan, OCR expansion and native clipboard
  with feedback. Library, Subject and Search retain their origin on Back.
- On the API34 fixture UI, exercised Zoom controls and pan input, returned to
  the same Preview, saved a title and subject change while keeping OCR, verified
  the new scope, cancelled deletion and then confirmed removal of the intended
  item. The control item remained searchable. The SQLite suite additionally
  exercises late OCR completion, original receipt replay, rollback and deferred
  file removal with an outstanding reader. Three fixture image files remained
  after one of four documents was deleted. The old debug APK without the
  clipboard module showed safe Copy failure feedback after adding the guard.
- Benchmark: the real-engine probe now goes through `createMlKitOcrModule`.
  Blank normalized references are excluded from CER, WER and exact counts and
  counted separately, including whether OCR produced text. Capture rate and
  timing still count all successful runs. The earlier aggregate above is
  historical and uses the previous scoring method.
- Corrected offline API34 benchmark: 110/110 processed, zero skipped, two no-text,
  109 scored, one blank reference excluded (with no OCR text), zero exact.
  Mean CER 0.448, mean WER 0.607, keyword recall 0.593. Median 6,386 ms and
  p95 25,083 ms under concurrent host workload; this timing is not directly
  comparable to the prior run. The ordinary-text 80% target remains unassessed.
- TypeScript, scoped lint and production guard passed. Lint excludes the local
  generated bundle and label helper. Full Jest previously passed 286/286;
  the later run concurrent with native verification timed out in an existing
  verification-host test (285/286, 32/33 suites). After Gradle stopped, the
  isolated retry passed 11/11 across verification host, document management
  and benchmark suites, including the timed-out test. Expo Doctor could not
  reach the Expo config schema endpoint over TLS; local config parsed as SDK 58.
- Initial B1 attempt stopped at `:app:buildCMakeDebug[x86_64]` because the
  CMake output for RNGestureHandlerDetectorShadowNode exceeded Windows' path
  limit. See the next checkpoint for the rebuild.

## M3 Windows rebuild and Preview verification — 2026-12-16

- The Windows verification helper uses short, isolated CMake staging under
  `.verification/cxx` with a 254-character object-path budget. The formerly
  failing object's dependency path went from 355 to 249 characters. The
  generated app Ninja file had 61 object rules, with a longest dependency
  path of 254 characters. The local SDK's Ninja 1.10.2 built the app with
  Windows long paths disabled.
- Gradle `:app:assembleDebug --offline -PreactNativeArchitectures=x86_64`
  passed. Debug-only package `com.smartstudyscanner.mobile.test`, ABI `x86_64`,
  104,184,005 bytes, verified v2 debug signature. APK SHA-256
  `73F996F886C80C5F30D93515DC9F9298BCB2C839004E4A3520938CFE8B251A8B`,
  native fingerprint
  `d6c946030a258983be821dff6d9a681aa0662e6a100b2d49572a910d9047f404`.
  `adb install -r` succeeded on `emulator-5554` (API 34) and the installed
  APK matched the same SHA-256.
- Preview zoom uses native Gesture Handler pinch and pan with the existing Zoom
  buttons. The verification host uses a synthetic Vietnamese photo so changes
  in scale are visible in addition to changes in the button state.
- Two-pointer touchscreen events on the rebuilt APK enlarged the stored photo
  and reduced it to the initial scale. Back reopened the same document in
  Preview. The initial and reduced screenshots matched byte for byte.
  The Android host loaded current JavaScript via local Metro.
- Copy reported `Copied text.` on the rebuilt APK. Pasting from the native
  Android clipboard into the editor returned both lines of the stored
  Vietnamese test text with their diacritics. The edit was cancelled.
- At Android `font_scale=2.0`, the Preview remained scrollable, both OCR
  lines could be read after expansion, Zoom in and Reset worked, and Back
  returned to Preview. The editor exposed the title field, Save changes and
  Cancel. Cancel closed the editor. The emulator font scale was restored to
  `1.0`.
- Typecheck, targeted zero-warning lint, the production guard and the
  architecture check passed. Full Jest regression passed 286/286 tests
  across 33 suites.
- Copy, two-pointer zoom and 200% text passed on the verification target.
  Its OCR text came from Fake OCR and its clipboard was Android's native
  clipboard. Local screenshots and the APK are in the ignored
  `.verification` directory.

### Final diff review — 2026-12-16

- Search keeps its previously loaded results and cursor when a later page
  fails during a background refresh. A presentation regression verifies both
  the nonblocking error and continued pagination.
- The full regression passed 287 tests across 33 suites. The Search
  presentation suite passed 12 tests after the final test-fixture cleanup.

## Remote main and remaining-work review — 2026-12-18

- GitHub main resolves to `0db11d6036e0204aa7e81e5ae0356e9db71a78e1`,
  merge PR #18. M3 `730cc850bb3aefe62100c54a2822d027ff688ed5` is its ancestor;
  the complete Git tree comparison returned an empty diff. The earlier M2
  merge is PR #17, `039a0e7`. The local feature branch already has the merged
  code. The local main and mobile/dev refs still point to older checkpoints.
- Reuse the December 16 verification of the unchanged source tree, including
  287 passing tests across 33 suites and the API34 debug APK/device results.
  This review inspected code and documentation and did not rerun app tests
  or builds.
- M4 is ready. `ExpoCaptureMedia.pickGallery` uses single selection. The
  remaining work is ordered multi-select, durable per-item manifests and
  retry/recovery through shared Save, followed by EMU-020.
- M5. The public deployed `GET /api/subjects` returned HTTP 200 with
  `success:true` and 4 subjects. The response contains the subject ID/name/code,
  color, description, slide/keyword counts and creation date. Mobile has the
  `catalog_origins` schema but no Catalog integration. Implement import and
  verify real API plus offline persistence. Sentry SDK and observers exist.
  Normal entry still hardcodes account/privacy readiness and wire verification
  false. Actual safe Sentry delivery and analysis remain pending.
- M6/M7 remain pending. Required evidence includes the real engine binding,
  functional first-offline OCR-to-Search, ordinary-text quality/resource
  disposition, physical capture/flash, actual Android13/API33, final signed
  standalone APK and measured production usage/evaluation. Remote CI and
  independent human review were not checked.
- The official Assignment 3 PDF (December 8 snapshot) specifies December 25
  at 23:59 local time, documentation (20%), implementation (40%), and release,
  evaluation and improvement (40%). Remaining group deliverables include
  at least five actual non-team app testers, interaction/reliability metrics
  and findings, improvement/retest where feasible, issue tracking, updated
  BTL2 landing page with APK and feedback, A0 poster, final report and accurate
  AI/student contribution evidence. Group artifacts outside the repository
  were not assessed for completion in this code review.
- M4 is the next implementation scope once authorized. Run independent
  preparation for device testing, Sentry access, recruitment and submission
  materials in parallel. Current handoff is in mobile/HANDOFF.md.

## M4 Ordered Batch Import — 2026-12-18

- Base `0db11d6036e0204aa7e81e5ae0356e9db71a78e1`, verified remote main.
  Branch `mobile/m4-batch-import`. Implementation remains uncommitted and
  unpushed at the owner's request.
- AC-15.1–4. Added `BatchImport`, a version-2 SQLite migration and
  singleton durable manifest in `capture_batch`. It stages up to 20 images
  sequentially with distinct owned draft keys. Setup supports explicit
  order confirmation/reordering, removal, base title, subject selection and
  creation, and draft Zoom. Confirm freezes numbered titles, stable document
  IDs, metadata and individual images before the common Save calls.
- Confirmed items reconcile durable Save receipts on open and retry.
  StorageFull and unresolved database acknowledgements pause remaining saves;
  deleted receipts cannot resurrect. Missing unsaved photos can be reselected
  after a confirmed absent receipt. Cancellation stops after the active save,
  verifies remaining receipts, discards only unsettled owned drafts and retains
  completed documents. Batch-tagged orphan files and parts are swept using the
  persisted manifest and private-image lease guards. Startup loads recovery
  state without treating batch availability as a prerequisite for the Library.
- The Batch route is accessible from Capture. Progress displays saved/failed/
  pending items and their independent OCR states. Saved rows open the existing
  Preview/Zoom and Done opens the selected Subject, including Uncategorized.
  Save telemetry continues through the existing per-document observer.
- `typecheck` exit 0, lint exit 0 with local generated bundle.js and labels.mjs
  excluded, `test:ci -- --testTimeout=30000` exit 0 (296 tests, 35 suites;
  architecture 107 production files), `check:production` exit 0. The tests
  include actual host SQLite v1→v2 migration, ordered import, partial StorageFull,
  real database reopen, preserved receipts, deleted-item recovery, cancel
  during save, unknown acknowledgement, missing draft replacement, batch-only
  lease-safe file cleanup, independent Fake OCR and telemetry counts. File
  doubles are used for the host integration tests.
- B2 / EMU-020 on emulator-5554 API34 x86_64 with airplane mode 1, Wi-Fi/data 0.
  Reused installed verification APK `com.smartstudyscanner.mobile.test`,
  SHA-256 `73F996F886C80C5F30D93515DC9F9298BCB2C839004E4A3520938CFE8B251A8B`,
  native fingerprint `d6c946030a258983be821dff6d9a681aa0662e6a100b2d49572a910d9047f404`.
  Current JS was synced into the isolated `.verification/m3-ui` Metro snapshot.
  Actual Android Photo Picker selected four synthetic images; reordered and
  removed one, then confirmed three in Synthetic Batch Lab. A test-only native
  StorageFull fault at the second promotion left 1 saved / 1 failed / 1 pending.
  After a real force-stop and launch, the same manifest resumed. Retry saved
  only two items. Native fixture DB copies showed the same hash of ordered
  ID/image/title identity before/after restart, one then three saved receipts,
  three distinct document rows in the selected subject and one completed,
  one no_text and one failed OCR record using Fake.
- Opened the first saved document, used Zoom in, returned to the same Preview
  and batch, then Done showed the selected subject with 3 documents. A second
  actual picker batch was cancelled in setup. Two leased draft files were
  still present immediately on host closure; open/reconciliation swept them
  after release. The final native fixture DB had no active manifest, three
  documents, three receipts, and all three assigned to the same subject.
- Local evidence in ignored `.verification/m3-input/m4-*` snapshots and test
  fixture DB copies, including picker, partial, restart, retry-success,
  preview-zoom, subject-complete and cancelled-clean screenshots.
- Limits: four-image device scenario, not maximum-20 physical-device stress
  testing. The exact Figma nodes could not be retrieved via the web tool; UI
  follows the approved F1.4/FLOW-03 specification and existing native app
  components. The debug host exercised real product screens, picker, SQLite
  and files under Fake OCR; the signed standalone, API33, production OCR
  binding and real Sentry/participant evaluation remain M6/M7/M5 obligations.
  Remote CI and independent student review are pending. Next milestone M5
  follows the owner's M4 review and integration.

## M5 initial checkpoint — 2026-12-19 (historical before Sentry access; superseded below)

- Latest-main verification: remote main de2b7a2d09335e52e8a70850af58d1a475f36ce8
  contains M4 85ce64d088f9208d6bec063bd7b74e6400e894c9, merged PR #19.
  Created mobile/m5-catalog-monitoring from that main, preserving local dirty
  .gitignore/private data/scratch. No main reset, commit, push or merge.
- PR-17 implemented: public real HTTPS GET /api/subjects, bounded DTO/deadline/
  cancellation/stale state, explicit selected import through Library, UUIDs,
  provenance, normalized-name linking, immutable dispatched selection, local
  edit/count retention, atomic rollback and commit-ack readback. No credentials,
  upload, remote Save/Search/Auth/Sync. Catalog success counts new local subjects;
  duplicates/GET/links/uncertain outcomes cannot invent import-success/failure.
- PR-18 local implementation: final serialized-log envelope reconstruction and
  content-free allowlist, memory-only SDK transport, 10s send timeout, explicit
  JS-only/no-native/no-client-report path, unchanged consent/account/privacy/wire
  fail-closed gates. New transport intentionally rejects event/attachment/session
  channels; it does not verify or provide a separate native crash channel.
- Final gate: typecheck exit0; lint exit0 --max-warnings=0 with command-only
  exclusions for existing bundle.js/labels.mjs; test:ci exit0 **340 tests / 39
  suites**, architecture **118 production files**; check:production exit0.
  Earlier sandbox preflight EPERM and resource timeout attempt was interrupted;
  the final full run outside sandbox passed. Tests did not init a real Sentry
  client. Actual SDK serialization + request doubles are local evidence only.
- API34 emulator-5554 scoped EMU-022/023: live API 4 candidates, imported 2 local
  subjects / 2 origins, repeated mixed/duplicate import no extra subjects/events,
  preserved Local Algorithms rename. Real offline stale error, actual process
  restart preserved both subjects. Public local workflow 5/5 (Save, honest
  Placeholder failure, title Search, image lease, derived count) and actual
  Preview/Subjects UI passed. Three labelled CatalogSource error stubs passed.
  200% live list/scroll/checkbox/footer passed; footer safe-area correction tested.
- B2 compatible installed APK SHA256:
  73F996F886C80C5F30D93515DC9F9298BCB2C839004E4A3520938CFE8B251A8B;
  native fingerprint d6c946030a258983be821dff6d9a681aa0662e6a100b2d49572a910d9047f404.
  Current source and m3-ui JS snapshot match across137 source files:
  1724e208eed437fc403fedfde3a966184bca80d37a4b3b92b2cd37bf5d8ed00d.
  No native rebuild/dependency change. Test-host proof is not standalone/normal
  Router package/API33/physical/real-OCR/evaluation/final acceptance.
- Emulator restored font1.0, airplane1/wifi0/data0; M5 Metro and verification app
  stopped. Fixtures retained. Use .verification/m3-ui for this B2 snapshot;
  .verification/app copied dependency cache marked incomplete for next prepare.
- **Mandatory M5 blocker:** no configured Sentry DSN/token/account/connector.
  Actual SDK Android enrichment/native-path/server-IP audit, actual receipt of
  approved events and query/export reconciliation are **Blocked** (AC-18.1–3,
  EMU-024), not Passed by tests. Monitoring stays Noop. Crash-free sessions N/A.
  Real OCR telemetry/quality remains M7; human review and remote CI Pending.
- Next: obtain permitted Sentry project/account access and complete controlled
  monitoring-verification receipt/privacy/query evidence per
  [M5 verification](../../docs/m5-catalog-monitoring-verification.md).
  Never switch gate flags merely to fill a dashboard or count Placeholder as
  production OCR. Do not start M6/M7 or Git delivery without current owner scope.
- AI L3 contribution recorded in AI_ASSISTANCE.md. Detailed owner-facing report:
  Information/BAO_CAO_M5_CATALOG_MONITORING.md (private, ignored).

## M5 real Sentry checkpoint — 2026-12-19 (current, no commit/push)

- Owner supplied dedicated Expo Sentry project/account and local env. Chrome inspected
  Logs, Settings and quota; enabled Prevent Storing IP Addresses. Existing data
  scrubbers on; existing Business trial ends Jan2,2027. No billing/access change.
- Dedicated development-only com.smartscannermonitoringaudit 1.0.0(1), actual RN
  JS SDK8.28.1/core10.75.2, no Fake/real OCR or native Sentry. Native onReady=false;
  PackageList/three manifests no native Sentry. Compatible native seed isolated
  namespace build succeeded; no dependency changes. Normal app/.test gates unchanged.
- Final-wire guard initially stripped required trace_id; first HTTP200 batch was
  Invalid2.2kB/Accepted0. Fixed to a constant non-correlating protocol sentinel
  00000000000000000000000000000001, never SDK trace/user/document identity.
  Added exact-wire rejection of any different trace. Did not invent receipt.
- Local/Remote/Reject/Offline each passed17 actual business checks and10 approved
  logger signals. Remote one200 batch; reject/offline0 sends. Actual radios off,
  cached reviewed public candidates offline, SQLite/file/Search/import real.
  Only remote10 appeared after reconnection; no persisted/resend queue observed.
- Chrome verified receipt10; full JSONL export10/10 unique server rows reconciled
  against every sent numeric/enum/timestamp. UTC [15:42:55.466,15:42:58.203) on
  Dec19,2026; env monitoring-verification, release
  com.smartscannermonitoringaudit@1.0.0+1. Save1/failure1, Catalog1/failure1
  (imported_count2), Search6 (3hits/3empty). Explicit typed numeric query returned3.
  Mean10.786583/P50 nearest-rank10.495100/P9517.964400ms (n6 small fixture),
  Q0/Q50%, S/(S+Fs)50% under controlled faults; not participant/product accuracy.
- Account/query/export non-OCR M5 gates verified only for this controlled profile.
  Complete-report method used, not untested UI percentile aggregation. Logs
  retention30d per provider; query window plan-dependent, current trial not
  permanent. No IP/user/device/content in final payload or received keys.
  Normal main remains Noop/privacyReady=false/accountReady=false/wireVerified=false;
  requires its own artifact release identity and final-path audit before activation.
- APK209d37bd7620ac04eae0c46485b83baef27bd0164676a814a23d99c2606b807d; native
  fingerprint d6c946030a258983be821dff6d9a681aa0662e6a100b2d49572a910d9047f404.
  141 source/profile files matched running Metro snapshot; manifest
  a8d254a8524d15bf33bed19f47775b167ac924f1d7e7e6d463f3f473d0aa6592.
- Final checks exit0: typecheck, lint --max-warnings=0 (existing scratch command
  exclusions), test:ci356tests/40suites/architecture118, check:production. No
  real SDK initialized in automated tests. Detailed evidence in M5 verification;
  private reports/JSONL/reconciliation/source manifest in ignored Information.
- Audit app/own Metro stopped. Restored font1.0/airplane1/wifi0/data0. Existing
  private data/scratch/.gitignore preserved, no env edits or Git stage/commit/push.
- Next: owner reviews M5 diff; Git delivery only by separate instruction. M6/M7
  not started. Main standalone/API33/physical/release/realOCR/participant study
  and independent student review still pending; crash-free sessions N/A.

## M5 review/handoff and M6 preparation — 2026-12-19

- Owner requests local diff review, M5 handoff and M6 preparation, explicitly
  no stage/commit/push. Future delivery commands are proposed for approval;
  owner creates/merges PR. This overrides historical automatic local merging.
- Read modified/untracked Catalog/Library transaction/HTTP/UI/DI/telemetry,
  final-envelope transport, dedicated audit/helper/fixtures/tests/docs; no
  blocking code defect found. This is Codex self-review, not independent review.
- No production code changes in this checkpoint; retained previous passed
  typecheck/lint/test:ci356tests/40suites/architecture118/production evidence.
  No new SDK upload, emulator scenario, dependency install or native rebuild.
- Added docs/m6-preparation.md: candidate scope, normal Router regression,
  artifact/negative guards, local standalone helper work, API33/API34/physical,
  hard-case/30min, signing/version/upgrade and final M7 distinction. No M6
  case marked Passed. ADB inventory shows only emulator-5554; ocr-bench AVD
  targets API34. API33/physical device not allocated in current evidence.
- Reviewed generated native template: release uses signingConfigs.debug.
  No standalone local helper yet; build:apk remains EAS/cloud. Need explicit
  candidate/final signing and bundled-JS/artifact checks, not an assumed release.
- Explicit tracked/new-file allowlist, proposed exact commit body, guarded
  commit/push commands and draft PR text are in private
  Information/BAO_CAO_REVIEW_BAN_GIAO_M5_CHUAN_BI_M6.md. Exclude .gitignore,
  data, Information, env/credentials/APKs/generated native and existing scratch.
- HANDOFF and AI disclosure updated. No Git stage/commit/push/merge, no branch
  switch or remote Git operation. M6 starts after owner-approved M5 delivery
  and owner PR merge, then verified latest-main branch preparation.
- Handoff validation passed: diff --check exit0,40 exact allowlisted files,
  five pre-existing scratch excluded,no unaccounted mobile changes,index empty,
  all141 previously verified source hashes unchanged,and29 local Markdown
  links resolved. Proposed commit message has no Co-authored-by trailer.

## M6 implementation started — 2026-12-20

- Current owner authorizes M6 from latest main, code first/test after, no commit
  or push. Main fetched and verified at2496c80 (merged PR#20), containing M5
  7e23d4c. Created mobile/m6-preintegration-apk; pre-existing dirty .gitignore,
  data and scratch retained. No stage/commit/push/merge in this task.
- Added visible CandidateNotice only for build-time pre-integration config,
  local candidate build/artifact/negative-source guard, safe explicit-device
  installer and resource-session sampler. Normal engine/monitoring unchanged.
  Generated owned candidate uses normal package and debug signing for internal
  non-debuggable standalone QA, never custodian-signed final acceptance.
- Added isolated 1000-document/10MiB synthetic-text native Search fixture with
  no engine/monitoring. Progress is separate from a completed result. Original
  production cases remain open until actual candidate results are recorded.
- First full code gate passed: typecheck/lint,362tests/42suites, architecture119,
  check:production. Subsequent build-helper/probe-only diagnostics require
  affected validation before final checkpoint, not invented native passes.
- First release Gradle attempt blocked by Java DNS for missing locked release
  AARs. JVM-only hosts resolution (Windows DNS, original TLS hostnames) allowed
  downloads, including observed repo.reactnative.dev redirect. No SDK/library
  downgrade, certificate bypass or system-hosts edit. Native build continues.
- API33 image official archive1707857511bytes/SHA1
  2b96f5bd5c79bfe1cc645e70b3e630b5755d9711 verified against Google catalog;
  existing android-sdk-license already present and SDK installer entered prepare.
  Java downloader stalled; Windows HTTPS downloaded the same official archive.
  Image extracted with path checks into new SDK API33 directory; created separate
  m6-api33 AVD in owned .verification/avd-api33. Runtime gate still Pending.
- Owner has Xiaomi Redmi Note11T Pro+ on Android14 and requests USB tests NEXT
  session. Prepare arm64 support and safe instructions now; no physical-device
  pass claimed and no request to connect again in this task. Android14 phone
  cannot replace Android13/API33 runtime acceptance.

### M6 latest code gate and baseline artifact

- Final code gate after ASCII folding/probe/installer changes: typecheck exit0,
  lint exit0 (--max-warnings=0, CLI exclusions only for pre-existing bundle.js
  and labels.mjs), test:ci exit0:369tests/43suites,architecture119,production
  preflight exit0. Jest sandbox realpath EPERM was resolved by appropriate
  execution access; no assertion weakened. Runtime220.857seconds.
- x86_64 baseline release1.0.0-m6.2/code2 build succeeded (44m03s retry),
  58795345bytes,SHA256 c5e5bdb97c8eaefdcdabce4f168cd21f86a26f276f087271fc97307b59e8cb58.
  aapt/apksigner/zipalign16KiB/bundledJS/source-map checks passed. CertSHA256
  fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c matches
  original normal debug app. Non-debuggable/debug-key internal only,not final.
  Preserved APK/manifest/source marker under .verification/m6-input/candidate-v2.
  This snapshot predates folding optimization; not the latest-source final artifact.
- Latest-source snapshot1.0.0-m6.3/code3 prepared with arm64-v8a,x86_64; actual
  incremental build ongoing. Do not infer ABI/pass from prepared marker.
- Synthetic native Search probe completed1000docs/10486000bytes,30warm queries,
  page30. API34 debug host under heavy native-build host load: first6912.7ms,
  warmmean6242.4ms/p503842.8ms/p9522441.7ms,reopen12660.4ms. Functional30hits
  each; latency target NOT passed in this run. Need controlled remeasurement;
  DB reopen is not process restart. Engine/telemetry none,not OCR/user study.
- Comparable folding CPU medians on same10486chars/debug runtime: old1459.6ms,
  ASCII82.8ms (5samples each). Output/length match in probe; full offset-map
  equivalence tested separately. No end-to-end speedup claim. SQL unchanged.
- Added docs/m6-verification.md,docs/m6-physical-device-checklist.md and
  docs/m7-participant-protocol.md. Physical Redmi Android14 Pending next USB
  session; >=5nonteam participant protocol only, no invented study results.

### Candidate runtime preparation corrections

- API34 matched-certificate baseline install-r code1->2 succeeded without
  uninstall/clear data. First transfer timed out before install (106MB old APK
  under build I/O load); transfer/install timeout now600s,ordinary checks120s.
- Implicit MAIN/LAUNCHER start returned Android error with ADB exit0. Fixed
  helpers to explicit normal MainActivity plus Status-ok check; artifact guard
  now requires aapt launchable-activity. Baseline explicit cold launch succeeded
  6127ms; normal Library/visible pre-integration label with Metro off. Initial
  library empty,not an image-fixture upgrade claim.
- Guard subset after launcher correction7/7 pass,script syntax/scoped lint pass
  before the final absent-package/session-identity checks; final scoped lint
  still to run. Full369-test app gate remains valid for unchanged app graph.
- Installer now detects absence with exact pm-list match for clean phones and
  checks pm-path only when present. Sampler binds SHA/version/ABI to verified
  install record and actual installed version; no false resume-success.
- System PhotoPicker showed Media ANR during native-build host load; Wait chosen,
  UI paused until load clears. Not counted Passed and not yet attributed to app.

### M6 final QA — runtime evidence and navigation correction

- m6.3/code3 exactSHA6c1a989d4ba313562d217dc17e6d885f2d304973267783a14efcd021af78dc59
  passed actual signature/alignment/bundle/map/launcher checks,API34same-cert
  update2->3 with subject/document/image/titleFTS retained,and API33fresh install.
- API33offline/Metrooff: camera deny->Gallery fallback,crop editor/apply full
  frame,rotate90and return0,inline subject creation preserving draft,Save and
  matching Preview,title query/PreviewBack/process restart passed. Later camera
  grant->CameraXpreview/capture/Retake worked on emulated sensor;optics not proved.
- API33batch:multi-select2English/Vietnamese fixtures,review/reorder,2/2Saved,
  separatePlaceholder OCRfailed,actualPreview1English/2Vietnamese. Process restart
  retained3documents and recovered2/2batch receipt without re-import. Native
  picker returnedRecent order instead of click order;explicit review is essential.
- API33first-bootSystemUI popup recurred afterWait;CloseApp via system dialog
  recovered it. dumpsyslastanr said no recordedANR. Keep this observation and
  avoid asserting root cause/app crash from popup alone;subsequent flows worked.
- Searchidle rerun:1000docs/10486000bytes,30samples,page30,first629.2ms,
  mean265.1/p50263.6/p95349.5/reopen263.2ms,all<1s. No Gradle/secondVM during
  rerun,latestB2graph with existing compatible.testnative container. No engine
  or telemetry. Under-build failed run preserved separately,not a code speedup ratio.
- m6.3normal API34 session finished1800849ms,31samples,6Home/resume,onePID20609.
  PSS85428->90195KiB,peak90968KiB. Dataset1doc/1subject,not1000doc/OCRsession.
  Actual completed report .verification/candidate/session-emulator-5554.json.
- Late normalRouter QA found Subject detail Back-to-Subjects followed global
  history toLibrary afterBatchDone;Subjects tab retained detail and blocked easy
  access to index/Catalog. Fixed app/(tabs)/subjects/[id]/index.tsx to dismissTo
  /subjects,matching named parent action. Added subject-route.test.tsx,2tests
  pass for both global-history states. Typecheck/lint/production pass after fix.
- Preparing/buildingm6.4/code4,sameABIs,for native route regression and handoff.
  m6.3evidence is preserved by artifact identity;do not call its30minute session
  an exactm6.4session. Resource/query/layout paths unchanged by parent-back fix.
- ExistingSDKGradle512MiBmetaspace warned exhausted in completedm6.3build. Owned
  candidatecompile now bounds heap2GiB/metaspace1GiB;Metroprepare maxWorkers2.
  GlobalGradle/SDK/library versions unchanged. API33restoredradios0/1/1 then
  gracefully stopped for build RAM;userdata preserved. API34font1.0/radios1/0/0.
- Current M6scope22files,local doc links checked,index empty. Pre-existing
  .gitignore/data/Information/scratch preserved. No stage/commit/push/merge.

### M6 USB-ready final checkpoint

- m6.4/code4 build exit0 in16m07s,119executed/502up-to-date. APK100118389bytes,
  SHA256ac393f4afa391a216d43a9d07baa395e427abacc819dbd995d650345923dc55c,
  arm64-v8a+x86_64,Placeholder/Noop,internal debug signing,normal nondebuggable
  Router. Actual signature/16KiB alignment/bundle/map/identity guards pass.
  Stable copy .verification/m6-input/candidate-v4/app-release.apk plus manifests.
- Final code gate typecheck/lint/production exit0,371tests/44suites,architecture119.
  Prepared119source hashes and lock match current tree; index remains empty.
- BothAPI34/API33 install-r3->4,sameSHA/cert,no uninstall/clear,data preserved.
  API34 exact Library->Batch1->Done->subject->Back now reaches Subjects index.
  Real Catalog offline feedback,online timeout->Retry,import and duplicate
  prevention passed;imported subject remained available offline.
- API33 offline cold restart retains3documents;actual PreviewBatch1 matches
  English fixture. QueryM6Api33 returns3,Preview-Back retains query;subject
  parent-back reaches index/Catalog entry. New SystemUI nonresponding popup
  closed via system dialog;app cold launch then Statusok2260ms. No root-cause
  claim. Camera/font/batch/session evidence from m6.3 is not relabeled exact4.
- RestoredAPI34radios1/0/0,font1.0;API33radios0/1/1,font null/default. BothAVDs
  soft-stopped,userdata retained;Metro off. No real phone connected/tested yet.
- RedmiNote11TPro+/Android14 next USB session: read checklist,actualserial/API/
  ABI,verify then install existingartifact if unchanged. No rebuild needed.
  Physical/fault-storage/finalrealengine/participant/CI-independent review
  gates stay Pending as detailed in docs/m6-verification.md. No Git delivery.

### M6 Redmi USB — 2026-12-21, partial execution

- adb confirmed22041216UC/xagapro,Android14/API34,arm64-v8a. Verified unchanged
  m6.4 SHAac393f4a...dc55c and119source hashes/lock;no rebuild/full-suite rerun.
- Clean install(previousVersion null) succeeded with install-r;StatusokCOLD879ms.
  Normal empty Library/candidate banner confirmed. PHY-01Passed,PHY-11N/A for
  this clean-install session. Internal Placeholder/Noop,not final acceptance.
- Adddocument->Takephoto->Allowcamera opened actual OS permission dialog.
  adb then became offline before Deny/feedback could be confirmed. Helper stopped
  without stale-UI actions;fixture push had not run. Remaining physical cases
  Pending/blocked by USB until device returns. Owner asked to check cable/unlock.
- Originalradio/font/rotation:0/0/0,1.0,accelerometer0/userrotation0;unchanged.
  No data clear/uninstall/Git mutation. Raw install serial remains ignored.

### M6 Redmi USB resumed — executed subset and preservation

- Targeted adb reconnect restored USB;exactm6.4 reused without install/build.
- Physical Gallery rotate90/crop95/apply/rotateback,inlineSubject/Save/Preview
  passed. Offline process restart retains owner document and fixture;Search
  needs explicit submit(not draft change),PreviewBack keeps appliedquery.
- Batch2English/Vietnamese nativePicker/reorder/Save2of2/correctPreviews passed.
  Force-stop/start cold275ms retained documents;Resume receipt2of2,Done subject,
  scopedSearch2hits/PreviewBack/parentback passed. Separate agent-owned unsaved
  batch Remove2->1 then confirmedCancel;no saved docs/source photos removed.
- Font2.0Library/Search/filterwrap/PreviewscrollRetry checked and restored1.0.
  Owner directly reported smooth pinch and visible flash;not FPS/light metrics.
- RealCatalog offlinefeedback,Wi-FiGET/import1/idempotency/localoffline passed.
- CAMERArevoke only as test setup;OSDenyfeedback checked,owner regranted. Real
  preview/capture/Retake/portraitCameraSave/Preview passed;preserved ownertitle/
  subject input. Intermittent hierarchy/transport failure handled by fresh reads,
  no stale selector actions;not enough evidence to assert app crash/root cause.
- Final coldrestart258ms retained5documents. Originalradios0/0/0,font1.0,
  accelerometer0/userrotation0 restored,CAMERAgranted. No new appsource/test/
  dependency changes;reuse371/44gate. No stage/commit/push/merge.
- Partial physical:isolatedrefocus,landscapecapture,controlledlowlightflash,
  Picker while denied. Full fault/storage exactcandidate and M7/CI/humanreview
  remain open. Raw personal images/titles only in ignored outputs/private report.

### M6 Redmi physical gaps closed — 2026-12-21, exactm6.4

- Unchanged source119/lock/APKac393f4a...dc55c;no rebuild. USB transport initially
  offline,reconnect recovered;only freshUI actions. No data reset/uninstall.
- OSdialogDeny->GalleryPicker->syntheticVietnameseReview while CAMERAgrantedfalse
  verified twice. Closed only own unsaved fixture draft,then OSdialoggrant restored
  camera. PHY-05Passed,not inferred from visible Gallery button.
- Owner near10cm->far25-35cm confirmed autofocus sharply recovered;agent captured
  readable Review,Retake returnedcamera. PHY-02Passed observedcase;nativeAF,
  no customtapfocus or quantitativefocus metric.
- Owner confirmed physical90deglandscape;Capture/Review correctly oriented before
  anyRotate. Savednewlandscape fixture,Preview correct before/after restart.
  PHY-03Passed observedcase;portrait UI config unchanged.
- Owner confirmed dimmerenvironment;agent flashoffCapture/Review,Retake,toggle
  verifiedFlashon,Capture/Review. Owner confirmed visibleflash and clearertext.
  Slightframingchange/handshadow,no lux/quality percentage. Saveflashon/restart
  Preview correct. PHY-04Passed observedcase,not OCRaccuracy proof.
- Final coldrestart245ms retained7docs(5previous+2newcaptures). BothnewPreviews
  viewed. Radios0/0/0,font1.0,accelerometer0/userrotation0 unchanged,CAMERAgranted.
  NormalLibrary left ready. No codeedit/testmod/fullsuite/build/Gitdelivery;
  unchanged371tests/44suites gate retained,not reported as freshly rerun.
- Physical fourgap checklist nowPassed with bounds. Fullfault/storage exact
  candidate,CI/humanreview and M7production/participant/signing remainopen.

### M6 local technical gate closure — 2026-12-21

- Fresh targeted storage-schema/library-save/batch-import30/30tests,3suites,
  exit0,28.902s. Retain full371/44source gate,not a fresh whole-suite run.
- Candidate5built11m43s,621tasks:119executed/502up-to-date. Same119production
  source/lock/source-map identity as4;only candidateversion increased.
  APK100118389bytes,SHA4817f872e50bee62fd87b39386cfde94f99a15f38e0306d45b55a599b0a3f600,
  twoABIs,Placeholder/Noop,nondebuggable/internaldebugkey. Artifact guards pass;
  stablecopy candidate-v5 plus manifests. No publication or app behavior change.
- InitialAPI33boot was incomplete/PackageManager unavailable,install failed;
  no uninstall. Hostinstaller now requires boot_completed1 beforeverify/install.
  Syntax/scopedlint/7artifactguardtests pass. Bootalone87663ms reached1;
  SystemUIpopup closed via actualdialog. Attempts/limits retained in gate review.
- ActualnormalBatch2 oncode4,receipt keptwithoutDone,install-r4->5samecert
  retained2/2receipt,all5normalfixture docs,readablePreview. Cold5053ms.
- Isolated.test B2 API33,currentproduction src hash matchescandidate;native
  APK73f996f886c80c5f30d93515dc9f9298bcb2c839004e4a3520938cfe8b251a8b,
  fingerprintd6c946030a258983be821dff6d9a681aa0662e6a100b2d49572a910d9047f404.
  Native storage8/8/publicSave7/7;newprocess storage3/3/Savereplay3/3 passed.
  CoversSQLiteFK/WAL/FTS,rollback,migrationbackupfailure,missingfile,ACKloss/
  compensation. Separateverification DBs/roots,not normallibrary.
- NativeBatch injectedStorageFull:1saved/1failed persisted acrossrestart;
  Retryremaining->2/2,Done subjectcount2/noduplicates. Fakecompleted/no_text,
  no realdiskfill/releasefaultswitch/realOCR claim. Faultprofile remains separate.
- Exact5 Metro-off standalone:API33cold1775ms/titlequery2/PreviewBack;API34
  install-r4->5/cold1642ms,airplane1/0/0,kept2oldnormaldocs,correctVietnamese
  Preview/titleSearch/Backquery. SameSHA5bothAPIs;no wipe/reset.
- Source119/lock/snapshotSHA/link/whitespace checks pass,indexempty. HANDOFF
  consolidated;docs/m6-gate-review.md and private M6->M7 readiness report created.
- M6 local technical candidate gates closed within statedprofiles. Physical4/
  resource3 retainidentity. Ready for assignedM7integration;productionF/G,
  realengine/monitoring/participant/signing,CI/studentreview stillPending.
- Metrostopped/reverse8081removed,bothAVDssoftstopped/dataretained. API33radios
  unchanged0/1/1,API34unchanged1/0/0. Redmi notoperated;kept7docs. No Gitdelivery.
- Auto-review once failed duequota;Preview action didnotexecute. After stated
  resettime/usercontinuation,official review allowed retry and blocked work was
  completed. No bypass or unresolved approval block.

### M6 final diff review and delivery proposal — awaiting owner approval

- Reviewed tracked deltas and all new M6 files: candidate helpers/notice,
  ASCII folding offsets,Subjectparentback,stressprobe/tests/docs. No blocking
  finding identified;agent self-review,not independent student review.
- Confirmed23file delivery allowlist;preserve dirty.gitignore,data/Information/
  env/APKs/keys/rawoutputs and existing scratch. PROGRESS is already tracked,
  no force-add. Index remains empty;no stage/commit/push/merge.
- Source119/lock/snapshotAPK5 match;whitespace and14doclinks pass. Reused
  unchanged371/44,30recovery,7artifactguard and native/API/Redmi evidence.
- Private handoff report contains explicit PowerShell add/commit/push commands,
  literal pathspecs for Router[id],exactstagedallowlist check and fixed message
  file. Three command blocks parsed without execution;shown message matches
  file and has no co-author trailer. No active local commit hook observed;
  proposed workflow still verifies actual message/noCoAuthors before push.
- Owner approval required for Git delivery under current session instruction;
  owner creates/merges PR. M7 binding not started by this review.

### M7 internal integration checkpoint — current working tree

- Base4c3fb76(PR#21 merge),branchmobile/m7-final-acceptance. Owner chose internal
  APK first/no final keystore yet;actual participants/schedule arranged,not results.
- Normal graph consumes createMlKitOcrModule(files),same image leases;engine-neutral
  worker/public composition excludes Placeholder/Fake from bundle. Ordered shared
  disposal waits worker/native before Capture/GC/writes/DB;startup failure releases
  engine. Save/queued/processing labels now describe actual post-Save recognition.
- Distinct integrated build/install workspace,debug key/Noop/banner;Router/project
  roots and Metro cache pinned per workspace. Initial native build25m57s was
  rejected:bundle pointed to old M6 Router context,never installed. New source-map
  content/hash guard rejects stale source;index.ts dependency-suffix false positive
  fixed+regression. Final compile/verify1m39s passed,621tasks/40executed/581up-to-date.
- APK1.0.0-m7.6/code6,100127653bytes,arm64-v8a+x86_64,normal package,min24/
  target36/compile37,bundled JS/nondebuggable/aligned/signature verified. Stable
  .verification/m7-input/candidate-v6. SHA7cc576fe208f6757e69bf7697bd5043a3c3d20140fd4e52ff7394f187365797d.
- Same cert fac61745...1033b9c as M6,internal debug only. MapSHA
  cdb583a2139c318d7ced037534e03d8233a16905cd00d53a9a8470ef31875eb5.
  Source122/lock/marker proof match;no dependency/native/model changes.
- Final full gate:379/379tests,47/47suites,57.177s;typecheck/lint/architecture122/
  production exit0. Excluded only preexisting scratch bundle.js/labels.mjs from
  lint. Prior targeted55/56 had Search5s timeout during build+AVD;final idle full
  rerun passed same case,no timeout/assertion weakening. Initial sandbox JestEPERM
  resolved via approved execution;not reported as a successful test run.
- API34 normal standalone SHA6:upgrade5->6 kept2old docs;offline1/0/0 SaveEnglish
  ->real text/FTS->query12345->correct Preview,Copy,Back-query,restart passed.
  Retry oldM6BaselineDoc failed->completed;blank fixture real no_text. Batch2
  English/Vietnamese2/2saved+OCRcompleted,receipt2/2 afterforce-stop,reopened both
  items;foldedngoai query/snippet preserves accents. Font200% Preview scroll/actions
  reachable;configuration recreation returned Library,not claimed route retention.
  Restoredfont1.0,kept6docs(2old+4new),radios unchanged1/0/0,AVDsoftstopped.
- API33 exactsameSHA6:upgrade5->6 kept5old docs;offline1/0/0 SaveVi->realtext/
  FTS->ngoai->Preview/Back-query;process restart stillcorrectimage/text/index.
  OldM6Upgrade4 receipt still2/2/notDone;6docs=5old+1new. Restoredradios0/1/1,
  fontnull/default unchanged;AVDsoftstopped. No Redmi present/operated this turn.
- Concrete recognition limitation:fixture KỸ read KÝ;raw engine output retained.
  Functional checks are not accuracybenchmark/ordinary>=80% acceptance/study.
- Pending wholeM7:normal/evaluation Sentry audit/receipt,real-engine native hard
  cases/resource/Catalog-online,physicalARM64,actual>=5nonteam study+improvement/
  retest,quality disposition,keystore/final exactAPK,remoteCI/studentreview. Noop
  is deliberate for this internal build,not fulfillment of monitoring requirements.
- HANDOFF/AGENTS/docs/m7-integration.md/AI_ASSISTANCE updated;private report and
  participant worksheet in Information. M6 historical artifacts/evidence remain.
  Index empty,no stage/commit/push/merge;preserve .gitignore/data/private scratch.

### Expanded M7 checkpoint — 2026-12-22

- See docs/m7-monitoring-release.md latest checkpoint. Real Redmi now connected,
  custodian audit7 clean install after owner manually uninstalled oldM6.
- Correct app label Smart Study Scanner verified in APK + real permission dialog.
- Normal integrated Sentry audit7: 3 accepted logs/server3 exact timestamp+message,
  strict sanitized wire privacy passes; real offline1 log dropped/no crash,
  refusal/withdraw no new requests. Private evidence Information/m7-audit.
- Camera bright saved/previewable but default4640x3472 violates16M OCR guard;
  failed original retained. Camera size selection fix +2unit regressions added.
  Typecheck +21tests/5suites pass. Audit8 rebuild and full regression in progress.
- Custodian backup confirmed. Final freeze/API33+34 exactSHA, remaining physical
  hard cases and improvement retest pending. No stage/commit/push/merge.

### Signed 1.0.0 (9) QA continuation

- Audit8 Redmi retest passed bright/low-light real OCR after camera-size fix.
  User confirmed flash fired and the text was clearer. Both synthetic Batch
  items completed; a folded query reopened the correct image after force-stop.
  Catalog online imported one subject. Raw OCR errors were kept.
- A synthetic ARM64 OCR run was interrupted by Home and returned to a usable
  completed Preview. The delete candidate completed before the confirmation UI,
  so it does not count as an in-flight delete. Current ADB reconnect attempts see
  the emulator only while Windows identifies Redmi and its ADB interface.
- Final source checks passed for 126 production source files and 387 tests / 51
  suites, with the two pre-existing scratch scripts excluded from ESLint.
- Signed artifact 1.0.0 (9) SHA
  `7a0978aa1af4ce6d487f53eae4e27973005fe7f5cbad81965dcadac2fb5705c5`.
  API33 and API34 clean and v8→v9 upgrade all passed offline Search/Preview/restart
  on isolated AVDs. API34 upgrade preserved a camera fixture and `no_text`. The
  separate clean run verified Vietnamese OCR Search. The M7 technical checkpoint
  records the remaining physical in-flight delete gate and USB blocker. No
  package data reset, Git staging, commit or publication.

### UI P0/P1 approved implementation checkpoint

- Branch codex/mobile-ui-icons, main base 305c7f3. Private plan moved to
  Information/plan_add_icon.md; do not stage it or the pre-existing dirty files.
- Library full-database Search/Date, shared OCR state icons, Subjects feedback,
  subject Search entry, Search filter icons and Preview action icons implemented.
- Native debug/Metro smoke: API33 + API34 Library/calendar/Subjects create/saved/
  scoped Search passed; API34 real Vietnamese OCR and folded Library search with
  query retained after Preview Back. Calendar seven-column fix visually retested.
- Native Copy success remains unaccepted: isolated Metro lazy import fails;
  native synthetic clipboard probe succeeds. Retest on standalone APK before
  release. Redmi and signed APK upgrade QA not run for this UI change.
- Technical record: docs/ui-icon-update.md. No stage, commit, push or release.
- Final validation after calendar correction: typecheck/lint/production guard/
  architecture passed; test:ci 412/412 tests, 54/54 suites (115.185s). Native Copy
  investigation confirmed the isolated Metro import resolution limitation;
  production code unchanged. All protected dirty hashes unchanged; index empty.

### v12 signed standalone APK, owner-authorized local QA

- Built 1.0.0 (12), existing custodian release key, normal ML Kit + automatic
  diagnostics, ARM64/x86_64, bundled JS/assets, non-debuggable. Frozen artifact:
  .verification/v12/Smart-Study-Scanner-1.0.0-12.apk, SHA256
  3778ecb6fffad43816d1fc0086d90c8548f138d34dd016ec9a0b3f6e80a45bc1.
- Same APK passed v11->v12 upgrades on API33/API34, preserving old image/OCR
  states; offline Search/Preview/Back and force-stop restart passed. No uninstall.
- Standalone Copy + paste equal to actual Vietnamese OCR passed both APIs;
  earlier isolated Metro import-resolution issue did not reproduce. API34 new
  Gallery fixture also completed real ML Kit offline. OCR text not edited.
- Record: docs/v12-ui-release-qa.md. Redmi is owner's next check; no commit,
  push or Release publication authorized or performed. Existing source gate
  412/412 tests /54 suites remains valid; app code unchanged for packaging.

### v12 Redmi acceptance and pre-commit review

- Owner confirmed every v12 Redmi checklist item passed on Note 11T Pro+
  Android14, including data retention, UI P0/P1, offline Copy and font 200%.
  This is owner-reported physical acceptance, distinct from agent AVD evidence.
- Root/mobile README and v12 QA record updated; public download links remain v11
  because v12 publication is not yet authorized. Stale build/version references
  corrected. No application source changed; the 134-file APK snapshot still matches.
- Reviewed exact 39-file Git allowlist and PowerShell command syntax, diff
  whitespace, protected dirty hashes and empty index. Commands for owner approval
  saved privately in Information/GIT_V12_REVIEW.md. No stage/commit/push/Release.

### Owner authorization: v12 Git and Release delivery

- Owner approved the 39-file allowlist and exact commit message, including their
  finalized AI_ASSISTANCE.md content unchanged. No Co-Authors; no main merge.
- README download links updated to v12 for the authorized publication. Planned
  Release tag v1.0.0-build.12 targets the delivery commit on codex/mobile-ui-icons,
  not unmerged main. Upload only frozen APK and SHA256SUMS; keep old releases.
