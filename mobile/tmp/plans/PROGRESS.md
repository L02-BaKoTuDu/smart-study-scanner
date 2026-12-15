# Progress and handoff

Current baseline: `83ee44d` contains M2 (PR-11/12) and the E-OCR engine portion
of PR-16. It merged to `main` in PR #17. The latest local checkpoint below covers
the M2 UI follow-up, evaluation scoring and M3 (PR-13/14) work. The main-app
binding of the real engine is scheduled at M7.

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

## Current execution — 2026-12-15

The current work is on `mobile/m3-management-preview`, created at `83ee44d`.
This follow-up has not been committed. See the latest checkpoint for device,
benchmark and M3 evidence. Validation of this tranche precedes M4.

## Local facts (read without network)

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

The normal composition now has the OCR runner with PlaceholderOcrEngine and the
Search feature wired (M2). Capture acquisition, document edit/delete, advanced
Preview, Batch and Catalog are still absent. Existing native factory is not
activated by normal bootstrap. Do not redo OcrEngine/Fake/contracts or assume
storage Save and read-only shell constitute the Gallery-to-Preview product flow.

## Remaining milestone status

| ID | Status | Next acceptance/evidence |
| --- | --- | --- |
| M0 / PR-01–08 | Implemented; historical local evidence inspected | Regression only when affected; no feature redo |
| M1 / PR-09/10 | Completed; locally integrated34d1bb1 | AC-09.1–4 + AC-10.1–4; docs/capture-verification.md |
| M2 / PR-11/12 | Implemented locally; not merged | Durable lifecycle + placeholder unavailable; deterministic Fake retrieval/recovery; Search (global + subject scope). Native Gate D and AC-12.3 latency recorded in the M2 checkpoint |
| M3 / PR-13/14 | Not started | Metadata/delete/GC/races, Zoom/Copy/context |
| M4 / PR-15 | Not started | Ordered batch/persistent manifest/per-item retry |
| M5 / PR-17/18 | Not started | Actual Catalog import + monitored Save/Search/Catalog/failure/privacy/query gates; real-OCR portion deferred to M7 |
| M6 / PR-19–21 preparation | Not started | Full pre-integration regression, API33 candidate, standalone placeholder APK explicitly labelled pre-integration |
| E-OCR / PR-16 | Engine and evidence delivered locally; app binding pending | createMlKitOcrModule + contract tests; real API34 offline probe and 110-image benchmark recorded in the E-OCR checkpoint. Main-app binding and end-to-end acceptance wait for M7 |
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
  H-SEARCH exact literal AND/prefix/folding/date semantics and H-CATALOG live
  deployment/UX suitability still need their recorded decisions reconciled with
  relevant specs at M2/M5; resolve only real ambiguity, not settled architecture.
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

## Next session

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
