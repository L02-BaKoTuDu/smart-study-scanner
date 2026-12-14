# Emulator scenario catalog

Load only current-phase cases. Shared build/environment/privacy/evidence rules are
in VERIFICATION; live status/results are only in PROGRESS. Original steps, specific
preconditions/data and expected results are retained, not asserted as executed.
EMU-003 is frozen/external-native scope. EMU-021/028 real OCR and real-production
portions of024–032 require external engine/M7. Placeholder candidate counterparts
are separate tests and do not close the original production cases.

## EMU-001

- **Related PR:** PR-01
- **Requirement:** Foundation / empty DSN
- **Objective:** Verify baseline installation and startup.
- **Environment:** Normal baseline APK, engine not implemented.
- **Preconditions:** Baseline installable APK and ENV verified; no DSN; no existing personal dataset.
- **Test data:** Synthetic empty installation.

**Steps:**

1. Install verified baseline APK and resolve its actual launch component.
2. Launch, inspect visible scaffold and filtered current-process/crash logs.
3. Force-stop and relaunch without a DSN.

**Expected result:** Scaffold opens and stays responsive without SDK/DSN startup crash. No feature/navigation/API33 claim.

**Evidence:** Install exit, source/APK hash, launch screenshot and relevant crash-window review.


## EMU-002

- **Related PR:** PR-03
- **Requirement:** F2 testability / H-TEST
- **Objective:** Verify isolated Fake composition and production exclusion.
- **Environment:** Verification debug APK, API34, Fake.
- **Preconditions:** H-TEST approved; helper/entry/identity guard implemented.
- **Test data:** Success/empty/failure fixture manifest.

**Steps:**

1. Inspect package/name/debug metadata and confirm distinct verification installation.
2. Open the labelled verification host; run controlled Fake contract outcomes.
3. Run production preflight negative checks against verification/Fake selection.

**Expected result:** Fake needs no native model/network; test identity/label are explicit and production rejects test graph.

**Evidence:** Metadata/guard output, host screenshot and Fake/native-factory-not-called assertion.


## EMU-003

- **Related PR:** PR-04
- **Requirement:** F2 / US-03 / early Gate E
- **Objective:** Prove bundled native model component offline.
- **Environment:** Verification target with real native adapter, API34.
- **Preconditions:** Exact native package built; controlled clean dataset; model must be bundled.
- **Test data:** Licensed English/Vietnamese image, blank image, malformed input.

**Steps:**

1. Start offline before first recognition in a fresh test install.
2. Run actual adapter on each fixture through the native probe.
3. Repeat calls/orientation cases, inspect resources and close/disposal.

**Expected result:** Real text/empty/error results follow contract without downloading a model; resources remain bounded.

**Evidence:** Resolved model/native versions, screenshots/safe result assertions, timing/size/resource notes.


## EMU-004

- **Related PR:** PR-05
- **Requirement:** Local DB/files foundation / Gate B
- **Objective:** Verify real native SQLite, FTS and private files.
- **Environment:** Verification debug target, API34.
- **Preconditions:** Storage native modules and migration probes installed.
- **Test data:** Small generated image, fresh DB and prior-version fixture.

**Steps:**

1. Open/migrate fresh and controlled prior-version test DBs.
2. Create/query FTS and copy/finalize an app-owned image through public storage probes.
3. Restart/reopen and exercise a controlled failing migration without deleting data.

**Expected result:** Real native DB/FTS/file persistence works; migration failure is safe and non-destructive.

**Evidence:** Schema/FTS/readback assertions, restart screenshot and safe failure record.


## EMU-005

- **Related PR:** PR-06
- **Requirement:** F1.5 / Gate B
- **Objective:** Verify public durable Save and reopen.
- **Environment:** Verification target, API34, no OCR dependency.
- **Preconditions:** Library factory and native storage ready.
- **Test data:** Controlled reviewed image, title and subject fixture.

**Steps:**

1. Invoke the public Save command through the verification driver.
2. Read its ID/metadata/title projection and actual image through normal query/image-loader ports.
3. Force-stop/relaunch and requery the same ID.

**Expected result:** One saved document and permanent image/title index survive restart with pending OCR.

**Evidence:** Known fixture ID/receipt/status assertion and matching Preview/probe screenshot.


## EMU-006

- **Related PR:** PR-06
- **Requirement:** F1.5 / failure integrity
- **Objective:** Verify Save compensation and idempotent retry.
- **Environment:** Verification target, API34.
- **Preconditions:** Controlled file/DB fault hooks exist only in test composition.
- **Test data:** Same-ID save request, failed copy/DB/ack cases.

**Steps:**

1. Inject each supported failure boundary without filling unrelated device storage.
2. Retry the identical intended ID after failure or ambiguous acknowledgement.
3. Inspect saved rows/index/receipt and referenced/private orphan handling.

**Expected result:** No false success, duplicate, overwritten master or lost draft; mocks/fault injection labelled accurately.

**Evidence:** Per-boundary command/result log and count/receipt/file-integrity assertions.


## EMU-007

- **Related PR:** PR-07
- **Requirement:** F4.1 / Gate A
- **Objective:** Verify actual shell, navigation and startup lifecycle.
- **Environment:** Normal/verification compatible build, API34.
- **Preconditions:** Router/shell/bootstrap integrated; fresh empty library.
- **Test data:** Empty DB, large text setting where safe.

**Steps:**

1. Launch and navigate available Library/Subjects/Search shell routes.
2. Exercise Back and background/resume; observe initialization counts/error retry.
3. Inspect safe areas, tabs, accessibility and no-DSN behavior.

**Expected result:** One application graph and valid available states; no double root or inaccessible controls.

**Evidence:** Native screenshots, lifecycle assertions and filtered startup logs.


## EMU-008

- **Related PR:** PR-08
- **Requirement:** F4.2/F4.3 / US-05
- **Objective:** Verify subject management and non-destructive deletion.
- **Environment:** Normal/verification build, API34.
- **Preconditions:** Subject UI ready; seeded public Library fixtures for contained-document case.
- **Test data:** Blank/duplicate/new names and two subject fixtures.

**Steps:**

1. Create/rename/cancel subjects and sort Name/Created; inspect target menus.
2. Delete a subject containing controlled documents after confirmation.
3. Restart and browse Uncategorized/counts.

**Expected result:** Validation and caller identity are correct; documents/images/OCR remain, counts reflect actual data.

**Evidence:** Form/menu/confirmation/screenshots and real persisted count/unassignment assertions.


## EMU-009

- **Related PR:** PR-09
- **Requirement:** F1.1/F1.5/F4.1/F5.1 / FLOW-02
- **Objective:** Verify single Gallery to saved image workflow.
- **Environment:** Normal build, API34, OCR pending/unavailable honest.
- **Preconditions:** Seeded synthetic Gallery image; camera permission unavailable/denied if declared.
- **Test data:** Lecture Fixture JPEG with known appearance.

**Steps:**

1. Choose Gallery then cancel; confirm no new document.
2. Select image, review/change as needed, enter title/subject or create a subject.
3. Save, view the matching Preview and Library/Subject entry, restart.

**Expected result:** No camera permission needed; cancellation saves nothing; correct image/metadata persist and Back returns origin.

**Evidence:** Picker/review/Save/Preview screenshots, counts and restart readback.


## EMU-010

- **Related PR:** PR-09
- **Requirement:** F1.5 / Save recovery
- **Objective:** Verify draft preservation and correct validation timing.
- **Environment:** Verification composition with controlled failure, API34.
- **Preconditions:** Single import draft and fault seam ready.
- **Test data:** Empty then valid title; one fail-then-success save.

**Steps:**

1. Focus/leave title field without Save and observe validation policy.
2. Attempt invalid Save, then enter valid metadata/create Subject.
3. Cause Save failure, retain/retry the same draft and verify resulting ID.

**Expected result:** Only valid committed Save navigates to Preview; title is not overwritten and failed work is retained.

**Evidence:** Error/retained-draft/retry screenshots plus one-ID receipt assertions.


## EMU-011

- **Related PR:** PR-10
- **Requirement:** F1.2 / US-02 / FLOW-01
- **Objective:** Verify Camera intent/permission/retake and Gallery fallback.
- **Environment:** Normal build, API34 virtual Camera.
- **Preconditions:** Camera module configured; disposable permission state.
- **Test data:** Virtual-camera image and seeded Gallery fallback image.

**Steps:**

1. Open Camera through explicit user action, deny permission and use Gallery fallback.
2. Return, grant permission when requested and capture/retake/confirm.
3. Save through normal metadata path and reopen the photo.

**Expected result:** Permission timing/recovery and same save model work; hardware limitations are labelled.

**Evidence:** Permission/retake/review/Preview screenshots and no unexpected audio permission.


## EMU-012

- **Related PR:** PR-10
- **Requirement:** F1.3
- **Objective:** Verify genuine crop/rotate/orientation.
- **Environment:** Normal/verification build, API34.
- **Preconditions:** Image editor ready.
- **Test data:** Known grid/orientation and EXIF fixtures.

**Steps:**

1. Review fixture, rotate and crop a known region.
2. Confirm saved output and reopen after restart.
3. Retake/Change photo and cancel a new draft without changing saved original.

**Expected result:** Transforms affect the reviewed master correctly; original Gallery file and existing saved document remain intact.

**Evidence:** Before/after fixture geometry and orientation screenshots/readback.


## EMU-013

- **Related PR:** PR-11
- **Requirement:** F2.1/F2.2 / Gate D partial
- **Objective:** Verify success, no-text and failure states with Fake.
- **Environment:** Verification target, API34, Fake.
- **Preconditions:** Real runner/SQLite lifecycle and fixture controller ready.
- **Test data:** Three immutable keys with success/empty/failure outcomes.

**Steps:**

1. Import/review/Save fixtures using normal UI.
2. Release controlled recognition outcomes and inspect Preview/list statuses.
3. Browse failed/no-text originals and inspect persisted text/index.

**Expected result:** Independent durable completed/no_text/failed states, no image loss and no invented sample recognition.

**Evidence:** State/text/index assertions and matching status/image screenshots.


## EMU-014

- **Related PR:** PR-11
- **Requirement:** F2 retry/recovery
- **Objective:** Verify delay, retry, duplicate claims and restart.
- **Environment:** Verification target, API34, Fake.
- **Preconditions:** Durable runner/fixture restart manifest ready.
- **Test data:** Held result; fail-then-success and multiple-document scenarios.

**Steps:**

1. Hold one recognition and attempt repeated Retry/navigation without duplicate processing.
2. Release failure, explicitly Retry, then release success.
3. Force-stop during a processing claim, relaunch and inspect bounded recovered work.

**Expected result:** One worker/guarded attempts, explicit retry and new-process recovery; no old Promise or terminated-job claim.

**Evidence:** Attempt/owner/state assertions and restart evidence.


## EMU-015

- **Related PR:** PR-12
- **Requirement:** F3.1/F3.2/F3.3
- **Objective:** Verify local search scope/filter/clear semantics.
- **Environment:** Verification target, API34, Fake-known texts.
- **Preconditions:** Search/real FTS ready; subjects/dates controlled.
- **Test data:** Title-only, accented OCR and multi-match fixtures.

**Steps:**

1. Search globally then inside a Subject; use keywords and subject/date Apply.
2. Exercise Clear query, Clear dates and Clear filters independently.
3. Check punctuation/quotes/no-result/error/stale response, page/sort and return from Preview.

**Expected result:** Correct unique hits, title fallback, preserved intended scope/criteria and Unicode-safe native highlights.

**Evidence:** Criteria/result-ID assertions, filter/search/Back screenshots and query timing context.


## EMU-016

- **Related PR:** PR-12
- **Requirement:** F1/F2/F3/F5 / Gate D
- **Objective:** Verify complete deterministic same-app OCR retrieval journey.
- **Environment:** Verification target, API34, Fake.
- **Preconditions:** Gallery/save/worker/FTS/Search/Preview integrated.
- **Test data:** Predictable OCR token unrelated to document title.

**Steps:**

1. Import/review/Save a controlled image through the real flow.
2. Release Fake text, search its unique token and open the matching image.
3. Repeat empty/failure/Retry and force-stop/reopen persisted results.

**Expected result:** Full Fake workflow works without Google/model/Internet; image remains available on failure and retrieval survives restart.

**Evidence:** End-to-end screenshots, stable IDs/text/index and restart results.


## EMU-017

- **Related PR:** PR-13
- **Requirement:** F4.4 / FLOW-07
- **Objective:** Verify metadata editor and count/search refresh.
- **Environment:** Normal/verification build, API34.
- **Preconditions:** Editor and real repository ready; search suite available when merged.
- **Test data:** Saved document with completed Fake/real OCR.

**Steps:**

1. Edit title/subject from Preview, cancel and confirm no mutation.
2. Save an edit, inspect caller/list/count/title query and persisted OCR.
3. Simulate revision/write failure and preserve the edit draft.

**Expected result:** Metadata/index/count update atomically; OCR/image unchanged; correct origin restored.

**Evidence:** Editor/return screenshots and record/projection/OCR revision assertions.


## EMU-018

- **Related PR:** PR-13
- **Requirement:** F4.5 / OCR deletion race
- **Objective:** Verify confirmed delete, GC and stale result guard.
- **Environment:** Verification target, API34, delayed Fake.
- **Preconditions:** Deletion and safe GC implemented; disposable dataset.
- **Test data:** One saved document with held recognition and one control document.

**Steps:**

1. Cancel a delete first and confirm persistence.
2. Confirm deletion while recognition holds an image reference; release its old result.
3. Restart and retry GC/old save receipt, then inspect search/count/control image.

**Expected result:** No resurrection or stale index, cleanup retry is safe and control document remains intact.

**Evidence:** Confirmation/status screenshots, receipts/index/GC assertions and safe logs.


## EMU-019

- **Related PR:** PR-14
- **Requirement:** F5.1/F2.2 / US-06
- **Objective:** Verify Zoom/Copy/expansion and origin restoration.
- **Environment:** Normal/verification build, API34.
- **Preconditions:** Preview/gesture/clipboard bindings ready.
- **Test data:** Long OCR text and global/scoped/date-filtered lists.

**Steps:**

1. Open Preview from each supported origin, Zoom/pan and return.
2. Expand/collapse complete OCR lines and Copy with real native confirmation; exercise copy failure in verification target.
3. Return to prior list/query/filter/scroll anchor and check deleted/missing-file recovery.

**Expected result:** Correct image/state retained; actual clipboard/gestures work; safe-area/accessibility and context survive.

**Evidence:** Rendered screenshots plus real interaction/clipboard readback where permitted.


## EMU-020

- **Related PR:** PR-15
- **Requirement:** F1.4 / FLOW-03
- **Objective:** Verify batch order, partial failures and restart retry.
- **Environment:** Verification target, API34, per-item Fake.
- **Preconditions:** H-SCOPE approved; multi-image drafts and manifest ready.
- **Test data:** Ordered 3-5 fixtures; one controlled failing save.

**Steps:**

1. Select/review order, remove one item, set base title/Subject and import.
2. Interrupt after one document commit or inject an item failure.
3. Relaunch/retry remaining items, open batch Preview/Zoom and inspect counts/states.

**Expected result:** Stable numbering/order/IDs, preserved partial successes, no duplicate/resurrected documents and per-image OCR.

**Evidence:** Manifest/receipt/count assertions, partial-progress and batch-context screenshots.


## EMU-021

- **Related PR:** PR-16
- **Requirement:** F2/F3 / Gate E
- **Objective:** Verify integrated production recognition offline.
- **Environment:** Normal production-mode candidate, API34, bundled real engine.
- **Preconditions:** Adapter/lifecycle/search ready; clean synthetic install and offline state.
- **Test data:** English/Vietnamese/blank corpus with known image IDs.

**Steps:**

1. Disable/verify network before first app recognition, then import/capture/review/Save.
2. Wait for actual persisted native result, search recognized text and Preview image.
3. Exercise empty/failure/retry/restart and record resource/quality measurements separately.

**Expected result:** No model download, real text/status/index persistence and correct image retrieval; no Fake marker/selection.

**Evidence:** Native/model/candidate metadata, real results, screenshots and measured corpus report.


## EMU-022

- **Related PR:** PR-17
- **Requirement:** Backend import / F4
- **Objective:** Verify live selected subject import then offline use.
- **Environment:** Normal candidate, API34, approved HTTPS backend.
- **Preconditions:** H-CATALOG approved and real deployment reachable.
- **Test data:** Reviewed sample subjects; local renamed/conflicting subject fixture.

**Steps:**

1. Load actual GET /api/subjects and review mapped candidates.
2. Select/import, resolve duplicates explicitly and repeat import.
3. Restart offline and select imported subjects in Save/browse.

**Expected result:** Local UUID/provenance/count correctness, idempotency and offline availability; no remote write/key needed.

**Evidence:** Sanitized request route/status, local mapping/readback and offline screenshots.


## EMU-023

- **Related PR:** PR-17
- **Requirement:** Backend failure isolation
- **Objective:** Verify failed catalog cannot break the local app.
- **Environment:** Verification/normal candidate, API34.
- **Preconditions:** Controlled invalid/timeout/server-error fixtures and offline state.
- **Test data:** Known local document and unmodified local subjects.

**Steps:**

1. Exercise timeout/server error/malformed response using controlled transport and label it as stubbed.
2. Attempt live refresh offline and inspect safe recovery/stale states.
3. Save/browse/OCR/search/Preview local data and verify imported/local counts remain correct.

**Expected result:** No corrupt imports or local-data changes on failure; offline workflow independent of backend.

**Evidence:** Safe error-state screenshots and local record/count invariants with real/stub boundary labels.


## EMU-024

- **Related PR:** PR-18
- **Requirement:** Assignment 3 §4.3; monitoring.md MON-SDK-QUERY/PRIVACY/ISOLATION
- **Objective:** Verify actual success-event and technical-failure receipt, metric queries and privacy separately from deterministic mocks and actual participant evaluation.
- **Environment:** Existing API34 emulator, authorized content-free real-SDK candidate, real OCR engine if OCR is transmitted, environment=monitoring-verification and exact release/build/time window.
- **Preconditions:** PR-07 and feature observers landed; resolved SDK/options known; account Logs/query/privacy gates ready; approved DSN/project access; no user study data; no Fake composition initializes Sentry.
- **Test data:** Controlled safe Gallery image/native OCR fixture, known matching/nonmatching query fixtures (queries never sent), replayable Save receipt and reversible conclusive storage/import fault. Private sentinel values exist only in mocked tests.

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


## EMU-025

- **Related PR:** PR-19
- **Requirement:** F1-F5 / FLOW-01-09 / Gate F
- **Objective:** Verify complete production MVP journeys.
- **Environment:** Integrated production candidate, API34, real engine; Fake target only for deterministic cases.
- **Preconditions:** All feature/monitoring/catalog prerequisites merged and scope frozen.
- **Test data:** Controlled diverse corpus, subjects, dates and online samples.

**Steps:**

1. Execute both Camera/Gallery add-organize and browse/search-find-verify paths.
2. Execute edit/delete/subject/batch, all filter clears, retry and Back/context cases.
3. Restart and run core offline; then online catalog and backend-unavailable recovery.

**Expected result:** All approved journeys pass with correct persisted image/data; Fake/native/online evidence separated.

**Evidence:** Per-step actual results/screenshots/logs, build hash and full traceability review.


## EMU-026

- **Related PR:** PR-19
- **Requirement:** Resilience/performance/accessibility
- **Objective:** Verify hard cases with declared fixture/device limits.
- **Environment:** Integrated candidate, API34.
- **Preconditions:** Safe fixture reset/fault controls; no personal data.
- **Test data:** Declared 1,000-document/10 MB OCR set, long text and bounded large images.

**Steps:**

1. Measure native local query latency with fixture/device definition, not perceived retrieval claims.
2. Test large text/keyboard/long lists, missing images and controlled storage/DB failure recovery.
3. Exercise foreground/restart/serial OCR in a timed 30-minute native session and inspect relevant crash/resource windows.

**Expected result:** No data loss/unbounded work; meaningful measurements and limitations, not assumed target success.

**Evidence:** Measured timing/memory/fixture sizes, screenshots and safe fault/crash results.


## EMU-027

- **Related PR:** PR-20
- **Requirement:** Android13 runtime prerequisite
- **Objective:** Verify the integrated production candidate on API33.
- **Environment:** Actual confirmed API33 device/emulator, real engine.
- **Preconditions:** API33 environment allocated; no substitution by API34/minSdk.
- **Test data:** Same representative offline/management corpus as Gate F.

**Steps:**

1. Recheck selected serial/API33/ABI and inspect candidate APK metadata/signature.
2. Install/launch, test fresh offline native OCR and complete representative local journeys/restart.
3. Exercise permissions/recovery and record exact candidate/source/signing.

**Expected result:** Candidate actually functions on API33; metadata and API34 results are independent.

**Evidence:** API33 device properties, install/launch/flow results, screenshots and candidate hash.


## EMU-028

- **Related PR:** PR-16, PR-20
- **Requirement:** F1.2/F1.3/F2 physical limits
- **Objective:** Verify real-camera quality and physical ABI/orientation.
- **Environment:** Available authorized physical Android device; preferably API33 for final compatibility coverage.
- **Preconditions:** Confirmed physical device/camera and consented images; not currently assumed available.
- **Test data:** Realistic board/slide/rotation/flash scenarios.

**Steps:**

1. Capture/refocus/retake and review/crop/rotate actual lecture-like material.
2. Save/recognize offline and inspect readability, memory and supported hardware controls.
3. Compare with controlled imported image and record hardware-specific limitations.

**Expected result:** Real capture integration works; handwriting/code/formulas/lighting limitations reported honestly.

**Evidence:** Device/API/ABI and physical fixture metrics/screenshots without publishing private material.


## EMU-029

- **Related PR:** PR-21
- **Requirement:** Standalone final / Gate G
- **Objective:** Verify exact signed final artifact on API34.
- **Environment:** Final production APK, API34, real engine, Metro stopped.
- **Preconditions:** Final hash/signing/version recorded; disposable clean test install.
- **Test data:** Small approved regression corpus.

**Steps:**

1. Clean-install final artifact using approved fixture protocol, resolve launcher and cold-start with Metro stopped.
2. Run offline Save/OCR/search/Preview, restart/persist and approved online catalog behavior.
3. Compare package/engine/version/config and relevant crash/privacy evidence with release manifest.

**Expected result:** Self-contained production operation, no Expo Go/Metro/Fake/debug interface or missing native model.

**Evidence:** Exact final SHA, install/cold-start/flow evidence and metadata/release manifest.


## EMU-030

- **Related PR:** PR-21
- **Requirement:** Standalone API33 / Gate G
- **Objective:** Verify the same signed final artifact on Android13.
- **Environment:** Exact same final SHA, confirmed API33 device, real engine.
- **Preconditions:** Gate F/PR-20 candidate evidence plus current API33 access; no new artifact modification.
- **Test data:** Same final small offline/online regression corpus.

**Steps:**

1. Confirm the APK hash equals EMU-029 artifact and device reports API33.
2. Clean-install/cold-start without Metro, test offline real OCR/retrieval/restart and relevant permissions.
3. Record actual results and blockers separately from candidate/metadata evidence.

**Expected result:** Final submission artifact functions on Android13; no inferred API33 pass.

**Evidence:** Same-SHA verification, API33 device/installation/flow screenshots and final checklist.


## EMU-031

- **Related PR:** PR-21
- **Requirement:** Upgrade and persistent data
- **Objective:** Verify a matched-signature update preserves local data.
- **Environment:** Signed pre-release baseline and final APK, API34 plus applicable API33.
- **Preconditions:** Both builds signed with the approved same custodian key; version progression valid; fixture data only.
- **Test data:** Saved document/subject/OCR/index/receipts and known image.

**Steps:**

1. Install the compatible signed baseline and create/verify known local records.
2. Install final with -r, then launch/reopen all prior fixtures and Search.
3. Keep clean-install evidence separate and do not silently uninstall on signature mismatch.

**Expected result:** Approved migration/update preserves private image/data/index; mismatch is reported rather than deleting real data.

**Evidence:** Both versions/certificate hashes, installation exits and before/after record assertions.


## EMU-032

- **Related PR:** PR-21
- **Requirement:** Artifact identity/signature/Fake exclusion
- **Objective:** Verify release packaging matches installed production identity.
- **Environment:** Final APK and installed production app, APIs as available.
- **Preconditions:** Release helper/SDK tools and manifest ready.
- **Test data:** Final file; deliberately wrong verification artifact only for negative preflight tests.

**Steps:**

1. Inspect nonempty APK, package/version/min/target/ABIs/embedded JS, alignment/signature and SHA.
2. Run negative release checks rejecting test identity/entry/Fake/missing signing.
3. Confirm installed launcher/version is the production package, then freeze artifact for handoff.

**Expected result:** One traceable signed production artifact; QA .test APK cannot be substituted or labelled as final.

**Evidence:** Tool outputs, source/native/engine manifest, certificate fingerprint and installed identity evidence.
