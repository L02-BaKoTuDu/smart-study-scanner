# v11 — automatic technical diagnostics

The team approved automatic diagnostics for the evaluation release. Version
1.0.0 / code 11 starts the existing Sentry manual-event client when the app opens;
Settings shows Privacy information with no opt-in/withdrawal controls. The page
and Instructions explain automatic collection and offline drops. v9/v10 keep
their original session opt-in behavior and are not changed by this release.

The approved Sentry project, event allowlist, final-wire sanitizer and exclusion
of photos/OCR text/titles/queries/personal paths remain unchanged. Automated/Fake
builds still have no approved target. SDK/transport failure cannot block document
operations. Offline events are best effort, not queued for later upload. No new
automatic console/native capture, replay, session tracking or user identifiers.

For user testing, tell participants that this evaluation build sends limited
technical events automatically. Open the app and perform Save/OCR/Search/Catalog
operations; merely opening the app does not create a new app-start telemetry event.
Filter Sentry Logs by project smart-study-scanner, environment evaluation and
release `com.smartstudyscanner.mobile@1.0.0+11`. Do not mix pilot/device checks
with external-user study results. Older users must install v11 to adopt this policy.

Recorded artifact identity, gates and executed acceptance follow.

## Frozen artifact

- Version: 1.0.0 / code 11; standalone, non-debuggable, ARM64 + x86_64.
- APK: `Smart-Study-Scanner-1.0.0-11.apk` (100616937 bytes).
- SHA-256: `56737c62c059ab9cfeef55b554129803ee15997a360120bfcc5e0a9c226cf4f9`.
- Certificate SHA-256: `5ec5c6ad17d3f19cb90e514a9b762f46ddc70aa3d46baabb4254cc5d450eb924` (same as v9/v10).
- Build: successful in 21m37s; signature/alignment and source-map guards passed.
- Code gate: typecheck, lint, production guard, architecture (131 files);
  396/396 tests in 52 suites passed. The first run had a test-only unstable
  snapshot mock; fixed and full suite rerun passed without runtime changes.
- Native/device acceptance and dashboard receipt: see Executed acceptance below.

## Executed acceptance

- API34: same-certificate upgrade 10→11, no uninstall/reset. Existing camera
  photo and `no_text` state remained accessible via title Search/Preview/Back.
  Automatic diagnostics became active without user action online and after
  force-stop/relaunch offline; offline Search/Preview remained usable. Radio
  settings restored to their pre-test state; AVD soft-stopped with data retained.
- Sentry dashboard: project smart-study-scanner, filter release
  `com.smartstudyscanner.mobile@1.0.0+11`, environment evaluation. Baseline had
  no matches. After the API34 online Search, the dashboard showed **1 matching
  log**, `search.performed`, displayed timestamp Dec 22, 2:54:23.849 PM.
  The 85-log project total includes historical releases; it is not 85 v11 logs.
  This confirms actual delivery from v11, not just client initialization.
- Initial API34 baseline startup timed out while the host was compiling/R8 and
  low on RAM; after build completion and an AVD restart it passed. No fixture
  reset, data deletion, runtime workaround or assertion weakening was used.
- Scope: v11 regression is targeted to this diagnostics change and upgrade data
  retention. It is not a new full physical Redmi acceptance or a ≥5-person study.
  v10 Redmi results and v7 wire audit remain historical. Existing sanitizer tests
  passed in the v11 suite; this receipt check is not a repeat of all v7 audit cases.
- Private evidence: `.verification/v11/` install/smoke JSON, UI XML/screenshots,
  `sentry-v11-receipt.txt`, full-test and build logs. Share only sanitized evidence.

- API33: same frozen SHA, same-certificate 10→11 upgrade, no uninstall/reset.
  Existing Vietnamese OCR/photo remained accessible through `ngoai` Search,
  Preview and Back. Automatic diagnostics active online and after offline
  force-stop/relaunch; offline retrieval passed. Radio settings restored.
- API33 harness: an early UI hierarchy attempt timed out; a subsequent fast ADB
  key injection produced `gno` instead of `ngoai`. The final run typed characters
  sequentially and asserted the exact input before checking results. All required
  assertions passed; app source and fixtures were unchanged for the reruns.
- Source parity: the reviewed branch matches all 131 prepared source files after
  Git LF/CRLF normalization (50 EOL-only differences). Native fingerprint and
  dependency lock are unchanged from v10; the frozen v10 APK was preserved.

Release: [v1.0.0-build.11](https://github.com/L02-BaKoTuDu/smart-study-scanner/releases/tag/v1.0.0-build.11).
The new tag is created at the pushed v11 source commit, not the older M7 base.
