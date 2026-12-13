# PR-04 — bundled native OCR capability

The normal application does not activate OCR in this change. PR-16 owns production
integration and the declared real-image accuracy evaluation. The separate debug
verification target exercises this adapter explicitly; its ordinary Fake checks
do not create the native engine or prepare OCR assets.

## Dependency decision

The inspected npm release of Infinite Red's wrapper was 5.0.1. Its Android Gradle
script applies an ExpoModulesCorePlugin.gradle file absent from the installed
Expo58 core, and its recognition implementation creates a recognizer without
closing it. These are exact-source findings, not a claimed failed wrapper build.
The user approved the proposed local Expo Module fallback (H-NATIVE).

The local module pins `com.google.mlkit:text-recognition:16.0.1`, the bundled Latin
model. It uses the installed Expo module plugin and background function queue.
Each request validates a canonical app-private file and bounded decoded dimensions,
passes a URI to ML Kit, and closes its recognizer in finally. No base64 transport,
external storage access or cloud OCR endpoint is introduced.

The ML Kit initialization provider is removed through source manifest merging;
manual initialization occurs only on a recognition request, as documented by
[Google's MlKit API](https://developers.google.com/android/reference/com/google/mlkit/common/MlKit).
See the [bundled Android text-recognition guide](https://developers.google.com/ml-kit/vision/text-recognition/v2/android).

The TypeScript adapter lazily resolves the module, holds the image reader lease
through completion, permits one active request, and returns only safe typed errors.
Cancellation is cooperative: it discards the eventual result; it cannot interrupt
an ML Kit task already running. Dispose waits for that task and lease release.
Recognized content, native messages and paths are excluded from error payloads.

## Fixtures and host checks

Three synthetic PNGs (English, Vietnamese and blank) are generated from the checked
in source.json by scripts/generate-ocr-fixtures.ps1 using the existing Windows
Arial font. They contain no user documents. The generated text images were viewed.
Fixture preparation is a separate explicit action, allowing radios to be disabled
before the process's first recognition. Assertions check normalized known words,
empty output, safe missing input, cancellation, repeated calls, disposal and leases.
This small feasibility probe is not a measured accuracy percentage.

Actual host results: strict application/test typechecking, ESLint and102 tests in
13 suites passed. The fingerprint regression test proves generated
build directories cannot change native identity; real native-source changes do.
The architecture checker passed for 21 production source files;
the production-entry/Fake exclusion guard passed. Native calls and image readers
are doubles in adapter unit tests. The isolation integration test renders the real
verification host/probe imports with mocked filesystem/asset/factory boundaries.
These host tests do not establish native SDK behavior.

## Native evidence

Both local builds passed with New Architecture enabled: isolated debug, 296 tasks
in 19m43s; normal release, 454 tasks in 20m18s. The latter embeds the JS bundle and
verifies APK v2 signing using the generated debug signing configuration, not final
production credentials. Windows generated CMake paths were bounded with the existing
helper; no SDK/library source patches were made. Native fingerprint:
`6f818d73be51311b3a9e1218ab49ce8d46c1fa3f86bdfa3b5cce8ac810aa0cb1`.

| Local APK | Bytes | SHA256 |
| --- | ---: | --- |
| .test debug | 62,407,147 | `5c34483fc0da540814c443edd6f80a255538e3c6826e3e765967a975c1956590` |
| normal release | 39,374,488 | `c3660b1d0053a4f8835dfa566701a7d8c55232c18d08560d0c25ec96d67fce4a` |

Both local APKs are x86_64, minSdk24/target36/compile37. Each includes 21 Latin model
files and libmlkit_google_ocr_pipeline.so (11,626,128 uncompressed bytes).
The debug APK is 13,950,753 bytes larger than the PR05 debug baseline; this includes
all native/model/asset changes, not a controlled model-only size experiment.
Both packaged manifests lack MlKitInitProvider. Gradle dependencyInsight confirms
text-recognition16.0.1, bundled-common17.0.0, Play Services text-recognition19.0.1
and its common19.1.0 dependency. The model POM also declares ML Kit common18.11.0.
The artifact declares
[ML Kit Terms of Service](https://developers.google.com/ml-kit/terms).

On the existing API34 emulator, the updated .test binary cold-started and Fake
checks passed3/3 before any native OCR request. Synthetic fixture preparation
passed3/3. Before first recognition, airplane=1, wifi=0, mobile_data=0, connectivity
reported no active default network, telephony was POWER_OFF and the route list was
empty. An initial immediate radio-state read lagged and prevented the click;
recognition started only after the actual offline state was verified. ADB reverse
serves local Metro; it does not provide an external Internet connection.

Real native probe: **8/8 passed**, English/Vietnamese59/59 characters, blank empty,
safe missing input, pre-cancellation, five additional successful calls, disposal
and unreferenced cleanup after all reader leases released. Median end-to-end
request time across eight successful image calls was430ms. This is one debug
emulator sample, not a physical-device benchmark. The
[result screenshot](evidence/pr04-api34-offline-ocr.png) was immediately viewed.

Bounded dumpsys samples: before first recognition PSS189,326KB/RSS290,808KB;
after the eight calls and disposal PSS230,491KB/RSS332,232KB. Retained process/SDK
model caches are included. Two samples cannot establish absence of native leaks;
long-run/physical-device profiling remains separate. App telemetry is disabled in
this test target; third-party SDK data behavior is not claimed fully audited.

The normal release APK was installed with `-r` (data retained) and cold-started
successfully on API34, displaying the existing scaffold. PID2234 had zero matches
for fatal/ReactNativeJS error patterns in a bounded600-line log sample. The
[release startup screenshot](evidence/pr04-api34-release-startup.png) was immediately
viewed. This is startup compatibility, not activation of production OCR. After
the test, airplane/Wi-Fi/mobile settings were restored and verified as0/1/1.

The host isolation test intermittently exceeded Jest's default5s while real native
builds contended for resources. Its assertions remain intact; this real Expo
composition test now has an explicit bounded15s allowance. No timing requirement
is inferred from it. Other tests retain their existing limits.

API33 execution, independent review, the >=30 real-image quality evaluation,
production activation and final release verification remain later gates.
