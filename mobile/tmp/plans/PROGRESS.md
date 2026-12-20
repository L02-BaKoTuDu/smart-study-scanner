# Progress and handoff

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
