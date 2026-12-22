# M7 — integrated monitoring, device and signing checkpoint

Scope: continue `mobile/m7-final-acceptance`, no stage/commit/push/merge. Preserve
the pre-existing dirty .gitignore, data, Information and scratch files. This is a
technical handoff; course report/poster/landing/AI statement belong to other members.

## Implementation

- Same normal package/entry/application graph with ML Kit. Sentry release/dist are
  derived from approved build identity; test/Fake/unknown targets fail closed.
- Session consent defaults off. Library exposes Privacy & diagnostics; explicit
  opt-in initializes the manual JS-only client. Withdrawal stops forwarding before
  awaiting SDK close, aborts active requests, and invalidates old delivery epochs.
  Sessions do not persist consent or an offline telemetry queue.
- Final transport reconstructs allowlisted envelopes. An additional canonical-body
  check runs immediately before HTTP. Images, OCR/title/query/subject/URI/user/trace
  identifiers are excluded; only the fixed protocol trace sentinel remains.
- Audit builds emit bounded local logcat frames of sanitized candidates/wire/
  receipts/checkpoints. The collector reconstructs exact JSONL and refuses missing
  or incomplete frames. No audit console capture is uploaded automatically.
- The app offers opt-in, refusal and withdrawal during each session. The v7
  physical audit below verifies these controls against the live Sentry project.

## Signing

Owner explicitly appointed **Nguyễn Thành Công** as key custodian. A new release
keystore/password were generated outside every Git repository in an owner-only
directory, with SYSTEM access for local system services. No secret value is in
this document or Git. Private custody metadata and backup instructions are in the
external directory; the owner must back up both keystore and password separately.

Public release certificate SHA-256:
`5ec5c6ad17d3f19cb90e514a9b762f46ddc70aa3d46baabb4254cc5d450eb924`.
It differs from the old internal debug certificate. Do not uninstall Redmi to
resolve this. Final clean/upgrade tests use newly owned release-fixture AVDs.

Release tooling reads `SCANNER_RELEASE_CUSTODY_FILE`, validates that custody/key/
password files are outside the repository, and reads passwords from a private
file inside Gradle. Password values never appear in CLI arguments/config/source.
The release verifier requires the custodian certificate, bundled JS, both ABIs,
non-debuggable identity, current source-map contents and aligned/verified APK.
It does not mark final acceptance merely because signing/build succeeds.

## Historical setup checkpoint

- Typecheck/lint and 30 focused tests in 6 suites passed before the latest small
  delivery-epoch/layout/tooling changes; remaining full regression is Pending.
- Dashboard opened on the correct project, filtered to the new normal-app release
  `com.smartstudyscanner.mobile@1.0.0-m7.7+7`, environment evaluation: no logs before
  execution. This is a baseline, not delivery proof or reused M5 results.
- v7 audit build is being prepared/run; consent/online/offline/refusal/privacy/
  server reconciliation remain Pending until executed.
- Windows sees Redmi and WinUSB ADB Interface (problem code 0), but adb devices
  remains empty after native/libusb server retries. Restored native backend.
  USB transport log reports read failed. Interface restart was refused by Windows
  with Access denied. No driver/key changes, app installs or data deletion on phone.
- Initial browser automation was rejected because Chrome showed private Gemini.
  Owner manually opened Sentry; subsequent reads use only the Sentry window.

Final freeze, exact APK SHA/API33/API34 clean+upgrade, physical ARM64/camera/hard
cases, meaningful-improvement retest and Git delivery command proposal are Pending.

## M7 audit v7 — actual checkpoint 2026-12-22

- User restarted Redmi; adb now connected (Android14 ARM64). User had manually
  removed old M6 app. Package absence verified before clean installation of
  custodian-signed audit7; no agent uninstall/clear operation. All new data retained.
- Correct Android application label **Smart Study Scanner** is verified in APK
  resources and the actual camera permission dialog. Shared build helper fixed.
- Session opt-in/refusal/withdrawal is implemented in normal integrated app.
  Real v7 release com.smartstudyscanner.mobile@1.0.0-m7.7+7, not M5 test host.
- Default-off checkpoint: attempted0. Explicit opt-in: two online envelopes,
  3 logs (ocr.started/ocr.failed/search.performed), HTTP200. Dashboard export
  has exactly3 matching messages/timestamps. Independent strict wire allowlist
  review passes, infer_ip/agent never, fixed uncorrelated trace sentinel.
- Real airplane1/wifi0/data0: ping network unreachable, offline Search still
  works; one attempted log dropped (status0), app remains responsive. SDK flush
  true does NOT mean received. Consent withdrawal plus online query leaves
  attempted2/received2 unchanged before the offline phase. No persisted log queue.
- Private JSONL, exact dashboard export and reconciliation are in Information/
  m7-audit. These contain local operational evidence and must not enter Git.
- Real bright camera Save/Preview succeeds but OCR rejects default Redmi output
  4640x3472 (>16M). Original failed document retained; no text edited. Camera now
  selects largest device-reported size <=16M, fails closed to Gallery if none.
  No saved-master resize, model/engine guard relaxation or native change.
  Regression typecheck +21tests/5suites passed; signed audit8 rebuilding and real
  camera retest Pending. This is an additional concrete evidence-based improvement.
- Release key custodian Nguyen Thanh Cong; owner confirmed external backup done.
  Public cert5ec5c6ad17d3f19cb90e514a9b762f46ddc70aa3d46baabb4254cc5d450eb924.
- Audit7 SHA9d393c74be56ef8a3db63b46a5fdfc6535d7e578b02ba42ab33f7555b1b1162c
  snapshot .verification/m7-input/audit-v7-release-key, bothABIs/nondebuggable.
- New release QA API34 booted with Vulkan disabled; audit7 clean install succeeds.
  Soft-stopped to release build resources. API33 QA new fixture exists, not booted.
  Old M6/M7 AVD data untouched. Exact final freeze/clean+upgrade tests still Pending.
- Previous full regression385/50 passed before camera patch; final full required.
  No stage/commit/push/merge. Course reports/poster/landing/AI statement excluded.

## Release 1.0.0 (9) and Redmi retest

The one release candidate to use for QA is
`.verification/m7-release/candidate-v9/Smart-Study-Scanner-1.0.0-9.apk`.
APK SHA-256 `7a0978aa1af4ce6d487f53eae4e27973005fe7f5cbad81965dcadac2fb5705c5`.
It is signed with the custodian certificate above, aligned, non-debuggable,
contains bundled JS, and includes ARM64 and x86_64. Label is Smart Study Scanner.
The build output and retained APK have identical bytes. Install and runtime
results below refer to this SHA only where explicitly marked v9.

- Redmi v7 bright photo landed in Preview with OCR `unsupported_image`. The
  measured default camera size 4640×3472 exceeded the 16,000,000-pixel guard.
  v8 selects the highest supported camera size within that guard before capture.
  The first bright v8 retest completed OCR (533 ms engine observer duration).
  Both dim captures (flash off and on) completed OCR too. The owner saw the flash
  fire and found the second image easier to read. OCR accuracy varies by photo.
  Examples of untouched recognition errors are `Ôn tập` → `On tộp` on the bright
  cover and `KỸ` → `KÝ` on the Vietnamese synthetic fixture.
- Redmi v8 upgraded from signed v7 without uninstall; the failed original photo
  and all new documents were retained. A batch of two synthetic images saved
  2/2 and both OCR jobs completed. After force-stop, searching `ngoai` opened
  the correct Vietnamese photo with the stored recognition, and Back kept the
  query. Online Catalog listed sample subjects and imported one to local storage.
- The ARM64 15MP synthetic stress run logged OCR start before the background
  snapshot and completion after foreground return. The saved document and
  recognized text were available afterward. The attempted in-flight delete
  fixture completed before the confirmation could be reached, so the actual
  in-flight delete remains unverified at this checkpoint.
- Full source gate passed after the camera change: typecheck, ESLint with only
  the two pre-existing scratch scripts excluded, architecture (126 files),
  production guard, and 387 tests in 51 suites. The first unscoped lint invocation
  failed on the old generated bundle and was superseded by the scoped rerun.
- API33 upgrade on a dedicated QA AVD: v8 fixture retained on v9; Metro port
  absent, radios off, real OCR text and folded Search reopened the correct
  Preview. Back retained the query and force-stop/relaunch passed again. The
  earlier v8 Gallery ANR occurred during host build load; opening Gallery and
  saving the upgrade fixture succeeded after build completion without a reset.
- API33 clean on its own QA AVD: package absent before installation, Library
  empty on first launch. The system picker initially listed no images despite
  MediaStore registration. A soft reboot retained the same APK and media, and
  the picker then showed both synthetic files. Save → OCR → Search → Preview →
  Back and repeat retrieval after force-stop all passed offline. No AVD reset.
- API34 clean on its own QA AVD with the same v9 SHA: package absent before
  installation, cold launch 2677 ms and empty Library. Saved a synthetic
  Vietnamese image offline. `ngoai` initially had no result while OCR was still
  pending, then the same query displayed the correct result and accented snippet.
  Preview and Back retained the document/query. After force-stop, the same
  keyword reopened the stored photo and OCR. The emulator used the host renderer
  here after system UI hangs on the previous, separate API34 upgrade AVD.
- API34 upgrade on `m7-release-upgrade-api34`: the system photo picker on this
  fixture did not list its registered PNG. The emulator camera provided a
  synthetic image instead. Saved in v8, it returned `no_text`. Installer verified
  same-certificate v8→v9 with the recorded SHA. Offline title Search, Preview,
  Back, force-stop/relaunch and the original photo in Zoom passed. `no_text`
  was preserved. Vietnamese text retrieval on API34 is covered by the clean run.
- All four v9 install records are in `.verification/integrated/install-*.json`.
  Each records the exact APK SHA, API, prior version and certificate. The test
  artifacts remain in `.verification/m7-input`. QA AVDs were soft-stopped after
  checks and retained their fixtures. The single retained APK above is the one
  tested across all four installs. Its bytes are fixed for handoff.

## Remaining physical gate

Windows recognizes the Redmi and ADB interface. After USB reconnect, `adb devices`
listed only the emulator. The list remained empty after the last QA AVD stopped
and the ADB server restarted. The Redmi in-flight delete test remains open. The
source integration test verifies that a late result cannot resurrect a deleted
document, but that test does not establish the device timing. Physical captures
and other ARM64 results above were obtained on the signed audit builds. The last
Redmi session left airplane mode enabled for stress testing. Restoring the radio
state requires the handset or a renewed ADB connection.

Git index is empty. The reviewed command list is local at
`.verification/m7-input/m7-git-review.md` for approval after the remaining gate.
