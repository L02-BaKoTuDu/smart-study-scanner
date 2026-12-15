# PR-03 — OCR contract and verification target

The production entry remains `index.ts`. OCR Domain owns one foreground attempt,
not scheduling or persistent storage. `ProcessOcr` consumes the public Library
work contract and accepts text-only engines. It preserves valid empty recognition,
reduces exceptions to safe codes, checks cancellation, and relies on guarded
attempt/image identity when committing. A failed storage acknowledgement never
becomes a fabricated OCR success.

`test-support/ocr/FakeOcrEngine.ts` provides explicit per-image scripts, deferred
completion, failures and retry sequences. Its in-memory work store is a contract
fixture, not proof of SQLite persistence. Test compositions have no Sentry import.

## Separate debug host

H-TEST was explicitly approved by the task owner. The helper creates an owned,
ignored `.verification/app` snapshot with a separate manifest/entry, package
`com.smartstudyscanner.mobile.test` and visible Verification/Fake label. Production
files are not rewritten. Source/dependency copies avoid a demonstrated Windows
Expo glob loop with directory junctions. Dependencies are recopied only when the
lock changes. Environment files are excluded, the verification manifest omits
Sentry/native autolinking, and Sentry plugin/upload/DSNs are off,
and only debug build/start actions are accepted. Native changes require rebuilding.

```sh
npm run check:production
npm run android:verify:build
npm run android:verify:start
```

Use the existing compatible JDK/SDK, install the generated debug APK and forward
localhost8081 to Metro. On an emulator, open the React Native developer menu's
Change Bundle Location and set `localhost:8081`; the emulator default10.0.2.2
does not reach a server bound only to localhost in this Windows setup. The host
button exercises the real Domain operation with
three synthetic scripted outcomes. It does not invoke a native recognizer. Native
OCR/storage probes will be added in their owning PRs.

`check:production` rejects a verification identity/main, public Fake selection and
transitive test-support imports. The entry also checks debug mode and exact test
identity before registering. The helper refuses unowned directories and release
arguments. These checks prevent accidental selection; they are not a signing or
distribution security boundary against someone deliberately rewriting source.

## Actual validation

2026-12-13: strict app/test typechecking, zero-warning lint, production import
guard, and 69 tests across eight suites passed. Tests include controlled
cancellation/delay, retries, stale/deleted claims, storage failures, invalid
claims and real RNTL host interactions. Native SDKs/Sentry are absent or mocked.

The first Windows native build failed in Ninja because RN's CMake object-path
limit was 1024 in the deeply nested worktree. An initial retry lowered that limit
to 240 and passed app CMake, then hit the same limit in Sentry's separate target.
The verification manifest now omits the unused Sentry dependency entirely;
native autolinking output confirms its absence. Production keeps the SDK.
On Windows the verification helper stages CMake output in `.verification/cxx`
by default. It sets the object-path budget to 254 so CMake has room to hash long
names while leaving a margin for Ninja's dependency files. Set
`SCANNER_NATIVE_BUILD_ROOT` to a shorter absolute directory if the checkout path
is especially deep.
See [CMake's documented setting](https://cmake.org/cmake/help/latest/variable/CMAKE_OBJECT_PATH_MAX.html).
The initial junction-based Prebuild also failed and was replaced with snapshots.
These failures are retained here rather than reported as passing device evidence.

The final debug build passed in7m10s (232 tasks), and installed successfully on
the existing API34 emulator alongside production. Inspected artifact:46,291,951
bytes, SHA256`8ba029bd6d6292c4e6a5126603c8edff6ddf1c55c3a29748605f1b30b6d8ad65`,
package`.test`, min24/target36/compile37, x86_64, debuggable, v2 QA signature.
Its first start could not load Metro; selecting localhost through the observed
developer menu resolved the connection without rebuilding or changing production.

EMU-002 passed: the labelled host rendered Ready; pressing its observed button
returned `PASS 3/3: success, no text, failure`. With airplane mode enabled, a
force-stop/cold restart rendered Ready and the same interaction again returned
PASS3/3. ADB reverse served Metro locally; the Fake itself uses no network or
Google module. Airplane mode was restored to its original disabled state. A
bounded log check for the restarted app PID found zero fatal/JS-error/Sentry/
MLKit matches. This is a smoke check, not packet-capture or leak-proof evidence.
The production package remained installed alongside the test package.

The [content-free result screenshot](evidence/pr03-api34-offline-pass.png) was
visually inspected. APKs, raw logs, bundles and generated native output are not
committed. Expo dependency check and pinned Doctor1.21.9 also passed20/20.
API33, native OCR/storage and full Gate D remain pending. Human review and hosted
CI are separate gates; this document does not claim maintainer approval.
