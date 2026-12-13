# PR-07 — application shell and monitoring foundation

The custom index registers only Expo Router. Its first import constructs one
immutable entry monitoring scope; conditional Sentry wrapping now lives at the
root layout. ApplicationRuntime owns one initialized Library graph, coalesces
StrictMode effect replay and waits for pending startup before final disposal.
Critical startup failure shows safe wording and an actual retry without resetting
the database. Feature screens receive narrow APIs through route composition.

Routes live in root app/; src/bootstrap contains manual composition, not routes.
The architecture checker scans both and rejects feature lookups into bootstrap,
Domain telemetry/UI assets, private cross-feature imports and production Fake
imports. It accepts existing static asset imports without treating them as code.

Library and Subjects display actual paginated SQLite reads with loading/error/
empty states, count queries, after-commit refresh and background-resume refresh.
Search clearly states it is unavailable; acquisition and subject mutation controls
are absent until their owning PRs. There are no production seed subjects/photos,
automatic OCR completion or enabled dummy feature controls.

## Native dependencies and design

Expo-selected versions: Router58.1.0, safe-area5.11.1, screens4.31.0, linking58.0.17,
status-bar58.0.6, font58.0.12 and image58.0.19. npm automatically installed newer
native peers; they were explicitly aligned to SDK metadata: Gesture Handler3.3.0,
Reanimated4.7.1 and Worklets0.13.0. A React DOM peer conflict was resolved with an
override to SDK19.3.0, retaining React19.3.0. No force/legacy-peer override or app
framework upgrade was used; these packages do not add a Drawer/motion feature.
Expo CLI installed packages but returned1 when unable to edit dynamic config;
the required source plugins were added explicitly. Doctor20/20 passed afterwards.

Library428:7902 and Subjects428:7847 context/screenshots/interactions were read.
Inter400/600/700 static TTFs are bundled with their OFL1.1 license; Figma SVG
geometry is downloaded locally and rendered by Expo Image. Native Android system
bars/insets replace illustrative iOS chrome. Screens use the approved colors,
Inter text styles and48dp controls. See assets/fonts/LICENSE_INTER.txt.

Sources: [Expo Router installation](https://docs.expo.dev/router/installation/),
[Expo Image SDK58 SVG support](https://docs.expo.dev/versions/v58.0.0/sdk/image/),
[Inter distribution](https://github.com/expo/google-fonts/tree/main/font-packages/inter).

## Monitoring gate and tests

Nine fixed names are typed: document.saved/save_failed, ocr.started/completed/
failed/retried, search.performed, catalog.import_completed/import_failed. Runtime
validation rejects unknown keys, accessors/symbols, fake engines remotely, invalid
enums and out-of-range samples. Durations are finite0..86,400,000ms; result counts
are integers0..2,147,483,647 and imported counts start at1. Only fixed messages
and primitive allowlisted attributes reach the injected logger. Info/warn severity
is fixed by event name. No feature emissions are introduced here.

The existing Sentry8.28.1 SDK supports manual JS Logs, auto-console opt-out and
beforeSendLog. The adapter/hook is tested with a mocked SDK. Source inspection
shows scope attributes and trace data can be added after that hook; callback
filtering alone is not final-wire privacy evidence. Entry privacy/account/wire
readiness are deliberately false, so remote collection stays Noop even with an
inherited DSN. Unknown/automated/Fake/development/declined modes cannot initialize
a real client. PR18 owns actual account, final envelope, IP and delivery gates.
No synthetic logs are sent to a real Sentry project.

Actual host gates: strict app/test TypeScript, lint,168 tests in18 suites and
architecture54-source-file checking passed. Doctor20/20 passed. The additional
staging regression and related targeted suites passed37/37.

## Build/device evidence

Windows Ninja rejected a generated Gesture Handler object path longer than260
characters. Setting a short CMake staging path after Expo's root plugin was also
rejected because AGP had already read the DSL. The helper now registers that
configuration before eager child evaluation, using the SDK-supported staging API
and per-project hashes under an explicitly supplied short cache root. Source
libraries, global long-path policy and New Architecture are unchanged.
The exact AGP9.2.1 Cmake interface was inspected with javap; public setter exists.
See [Cmake staging API](https://developer.android.com/reference/tools/gradle-api/8.13/com/android/build/api/dsl/Cmake).

Both local x86_64 builds passed against source3a8419d: release11m2s/691 tasks,
isolated debug9m25s/488 tasks. Release APK50,975,613 bytes SHA256
FABAA40C0DD2440E0A66E593425ABCC7429241806360BDDAD90822257B950BAB;
debug94,140,631 bytes SHA256
C56274322F8896CDD41FF1AFE5CF20DF35CC0BCA7B259F89E68EE8896277E1A5.
Release metadata retained min24/target36/compile37; this is local x86_64 QA,
not a production-signed/distribution or API33 runtime claim.

The existing Medium_Phone/API34 AVD was no longer running, so it was restarted
without wiping data. Release install-r succeeded, COLD startup1445ms showed
real empty Library/Subjects/Uncategorized states. Search displayed its honest
unavailable explanation. Tab switching, Subjects' Back to Library and Home/resume
worked. A later COLD startup887ms passed with airplane1/wifi0/mobile0. Radio
settings were restored and read back0/1/1. Startup times are individual emulator
observations, not benchmarks. A bounded800-line current-PID log scan returned
no FATAL EXCEPTION/JavascriptException/ReactNativeJS Error matches.

At system font scale2.0 the Library heading/empty message and all tab labels
remained readable; controls and bottom gesture inset stayed visible. The prior
font setting was absent and was restored by deleting the temporary setting.
Screenshots were immediately visually inspected: [Library](evidence/pr07-library.png),
[Subjects](evidence/pr07-subjects.png), [200% text](evidence/pr07-large-text.png).
The UI is adapted from the approved Figma frames to Android chrome; these are
real empty states, without prototype seed content or enabled acquisition buttons.

CI on the exact source head is
[49112092182](https://github.com/L02-BaKoTuDu/smart-study-scanner/actions/runs/49112092182),
still running at this evidence checkpoint. API33, actual Sentry final-wire/account
verification and independent human review remain separate gates.
