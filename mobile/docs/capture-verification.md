# M1 Capture verification — original PR-09/10

Status: mandatory M1 implementation/verification and local review passed.
Integrated into mobile/dev by --no-ff merge34d1bb1; tested source f11a5e5.
External/final production gates remain pending. PROGRESS is the live handoff.
Normal composition uses PlaceholderOcrEngine. This is a pre-integration build.
Live integration state belongs in `tmp/plans/PROGRESS.md`.

## Implementation and design

Gallery uses Android's system picker without Camera/broad library permission.
Camera requests permission explicitly, queries rear-flash hardware capability and
captures through CameraView. A scoped session owns immutable private drafts,
crop/rotate, metadata, frozen Save identity, ambiguous-outcome recovery and cleanup.
Library owns durable Save/receipts, Subjects and actual saved-ID Preview.
The common application Save wrapper observes serialized execution evidence and
does not infer newness from a pre-read. Domain imports no telemetry or SDK.

Figma contexts/interactions: Review428:7894, Camera428:7821, Save428:7833,
Preview428:7919, source428:7955, Crop428:8255 and subject picker428:8513.
Existing Library428:7902/Subjects patterns and shared Inter/tokens are reused.
Crop/rotate/camera SVG geometry is downloaded locally; dynamic content is the
selected/captured photo. Android system bars replace illustrated iOS chrome.
Advanced Zoom/Copy/Edit stay in M3. No prototype recognition text is seeded.

## Host evidence

- Final full regression:221/221 tests in27 suites; architecture79 production files.
- TypeScript and lint passed; production guard passed.
- Expo dependency check up to date; Doctor20/20.
- Additional affected helper tests17/17 and verification-host tests5/5 passed
  after fixing Metro watch/probe configuration; final typecheck passed.
- Session/media/UI tests cover cancel, delayed Unicode title validation, edits,
  source/date, crop bounds, failure-retained drafts, double submission, frozen
  ambiguous retry, native handle/lease cleanup, subject creation and honest Preview.
- Real host SQLite tests cover durable acknowledgement, rollback, receipt replay,
  ambiguous reconciliation and exact FakeTelemetry counts/exclusions. Native/file
  doubles in host tests are labelled and do not prove device image behavior.

## Native evidence collected so far

API34 x86_64, existing Medium_Phone/emulator-5554, boot completed1. No data wipe.
Initial debug build passed13m55s/517 tasks; normal release passed15m16s/729 tasks.
Initial native fingerprint:
`32a19db77732ff8b0602c471cebca1789921f16031d6abd9bd01c3faf4a35c8d`.
Final incremental builds disable the optional Camera document-scanner runtime.
No native OCR code/model was changed or activated. Debug passed9m23s; normal
native/config release passed12m15s. Qualified APK-only rebuilds for the reviewed
JS passed2m7s then1m8s; no Prebuild/dependency reinstall was repeated for those
JS-only edits. The helper now requests :app:assembleDebug to avoid unrelated
library distribution tasks on future builds.

Affected public native probes passed Save7/7, Subjects8/8, then cold-process
restart Save3/3 and Subjects3/3. Each uses its existing owned verification DB.

Gallery cancel returned to source selection without a draft. The real system
picker displayed access limited to selected photos. Imported grid320×240 was
rotated90 degrees and cropped to left50%; Preview showed blue/yellow columns.
Create Subject selected its returned identity and preserved the entered title.
Blank title produced validation only after Save. No Camera permission was asked.

The first fault attempt used a TEMP trigger, which did not affect Expo's separate
exclusive transaction connection. The first correction was initially served from
stale Metro CI mode (watch disabled); neither attempt is counted as a fault pass.
The fixture now uses a trigger confined to verification-capture.db and drops it
after the controlled write. Metro local start now enables watch with two workers
while retaining all SDK/upload exclusions. No native rebuild was needed for that
JS-only correction.

On the updated fixture, a real SQLite rollback retained the image and
M1_Real_Retry title. Retry reached the correct Preview and FakeTelemetry displayed
success1/failure1. This traffic never initializes Sentry. Evidence:
[retained failure](evidence/m1-retained-sqlite-failure.png),
[successful retry and event counts](evidence/m1-retry-events.png),
[actual rotated/cropped Preview](evidence/m1-transformed-preview.png).
Every screenshot was visually inspected immediately.

After force-stop, a read-only copy of the owned DB/WAL and native stored PNGs
confirmed3 documents and3 receipts, one per synthetic title:

| Fixture | Stored PNG dimensions | Bytes | Receipt | OCR |
| --- | --- | --- | --- | --- |
| M1_Retry_Grid |120×320|2663|saved|pending,0 attempts|
| M1_Retry_Exif |240×320|35975|saved|pending,0 attempts|
| M1_Real_Retry |320×240|3566|saved|pending,0 attempts|

PNG IHDR dimensions and byte count match persisted metadata; EXIF6 output was
visually checked for exactly one clockwise orientation bake. This readback is
not another fake-engine or OCR recognition result. Workspace cache holds the
readback report and controlled files; no DB/image payload is added to Git.
Original Gallery hashes remained unchanged:

- grid PNG:`d174a73e8e2bd89ea709c1862ad2e98b9465326453f75437df5d9452d72276f1`
- EXIF JPEG:`f1f7c0f772532c4c895c8261ccbe841aa97ed028c645fe0f44e7f38e9362992e`

## Final normal-release device checks

Gallery imported the EXIF fixture without asking for Camera; package permission
still reported CAMERA granted=false afterwards. Create Subject selected the
returned M1_NormalGeometry identity, retained M1_Normal_Exif title, and Save opened
the correct image. Back returned to the originating Library with the actual
dated thumbnail. Subjects displayed one document in that subject and zero in
Uncategorized. Search/date prototype controls are not advertised before their
later implementation. Library follows the three-column/FAB design, adapting to
two columns for large text. Existing persisted terminal OCR statuses/text remain
visible; new pending records honestly report unavailable.

From that subject, Camera requested permission only after explicit action.
Denial retained an independent Gallery fallback; canceling the picker and Back
returned to the same subject with its count unchanged. A second request/grant
opened the actual virtual-scene CameraView. Native flash capability was false,
and Flash unavailable was disabled. Capture → Retake → Capture → common Save
opened M1_Normal_Camera with source Camera and the original subject. Back returned
to that subject with exactly two documents. Reopening the saved Camera document
displayed its actual stored image, not a pending draft.

At font_scale2.0, Library showed two readable columns; Review tools, source chooser,
long title input and the Save button above the real soft keyboard remained usable.
The unsaved large-font draft was discarded through confirmation without creating
a third document. Font modification recreated the Activity at Library; an initial
automation attempt to use the previous Preview Back target was rejected and no
pass was inferred from that stale target.

Metro was stopped. With wifi_on=0 and mobile_data=0, the remaining wlan0 subnet
route was linkdown with no default route. Force-stop/relaunch changed the normal
PID12208→13542. Library restored both photos, Gallery Preview reopened offline,
and the subject still contained two documents. Background/resume retained the
same subject/count. An800-line current-PID scan found0 fatal/JS exception matches.
Original font_scale1.0, Wi-Fi1, mobile_data1 and hard-keyboard IME1 were restored
and read back. Camera permission remains granted for the QA application.

All screenshots were immediately visually inspected:
[Gallery Preview](evidence/m1-normal-gallery-preview.png),
[Camera capability/viewfinder](evidence/m1-camera-ready.png),
[saved Camera Preview](evidence/m1-normal-camera-preview.png),
[large Library](evidence/m1-large-library.png),
[large Save/keyboard](evidence/m1-large-save-keyboard.png),
[offline cold restart](evidence/m1-offline-restart-subject.png).

## Final artifact identity and acceptance mapping

- Normal package com.smartstudyscanner.mobile, version1.0.0/code1;
  minSdk24/target36/compile37; QA ABI x86_64 only.
- Normal release APK58,910,206 bytes; SHA256
  `b2ad9525b4337466a93ec2ddcbe3c97f7a049cf648a5b70af11067b279bfdf94`.
- Verification debug APK104,167,023 bytes; SHA256
  `681b9f915abe61acffd6543d1e4fe25a6106f38578468a9088e6d06073fa1a95`.
- Final native fingerprint
  `0491d0c0a9aff75e112efc8f3032473b05ef7db99c2b19043f55e0e0c1f651fa`.
- Normal APK signature verified with JDK17/apksigner; Android Debug certificate
  SHA256:`fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`.
  This is a locally signed pre-integration QA artifact, not a production release.
- Actual APK permissions exclude RECORD_AUDIO, READ/WRITE_EXTERNAL_STORAGE and
  READ_MEDIA_*; CAMERA is declared. Existing Internet/network/vibration/overlay
  framework declarations remain. No signing key/APK/DB payload is committed.

| Original AC | Evidence / local result |
| --- | --- |
| AC-09.1 | Picker cancel, native Gallery path and common Save; Passed |
| AC-09.2 | Retained title/create-subject/fault/retry/actual Preview; Passed |
| AC-09.3 | Library/Subject photos/counts and offline new-process restart; Passed |
| AC-09.4 | Real SQLite execution tests and native FakeTelemetry1 failure/1 success; Passed |
| AC-10.1 | Denial, grant, Gallery fallback and retake on API34; Passed |
| AC-10.2 | Native PNG120×320 crop/rotate, EXIF240×320, original hashes unchanged; Passed |
| AC-10.3 | Actual virtual-camera/unsupported-flash evidence; physical checks explicitly Pending; Passed for M1 |
| AC-10.4 | Camera/Gallery persisted source and common boundary counts; Passed |

EMU-009/010/011/012 and affected EMU-005/006/007/008 checks passed for this scope.
Physical optics/flash, API33 candidate/final device gates, external real OCR,
Sentry delivery/privacy, independent human review and remote CI remain explicit
later responsibilities; this document does not assert their completion.
