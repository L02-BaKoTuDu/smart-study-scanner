# Local pre-integration candidate

This is the M6 **Placeholder / monitoring Noop** app, not the accepted M7 release.
The normal Router entry and package `com.smartstudyscanner.mobile` are retained.
The visible banner says PRE-INTEGRATION / OCR UNAVAILABLE. It is an internal
**Android debug-key-signed, non-debuggable release variant** with embedded JS.
The generated template key is not a custodian-approved final release key.

## Prepare/build/verify

The current m6.5/code5 with both ABIs is already built and verified;
see [current evidence](m6-verification.md). Run verify/install only if source and
artifact are unchanged. Redmi physical proof belongs to m6.4 with unchanged
production sources; both APIs ran exactm6.5. The version2/3 commands below describe the earlier build
sequence, not instructions to replace the current artifact before phone testing.

Run from mobile with the existing locked dependencies and compatible owned
`.verification/app` native seed (its sourceRoot/builtFingerprint must match).
No EAS, SDK upgrade, telemetry upload, signing-key creation or app installation
is performed by these build commands.

```powershell
node scripts/build-candidate.mjs --clone-native --version-code 2 --abi x86_64
node scripts/build-candidate.mjs --compile-prepared
node scripts/build-candidate.mjs --verify
```

`--clone-native` replaces only the checked owned candidate native output. Use it
once for a new native profile, not before every incremental build. For an update
or ABI extension without recreating native output:

```powershell
node scripts/build-candidate.mjs --prepare-only --version-code 3 --abi arm64-v8a,x86_64
node scripts/build-candidate.mjs --compile-prepared
```

Preparation copies current source and records SHA-256 for each source file plus
lock/native identity. Compilation rejects changed prepared sources and updates
the owned native version from the prepared marker. No `.env.local` is copied or
loaded: all inherited EXPO_PUBLIC/SENTRY/OCR override settings are removed from
the build process, then only explicit pre-integration/Noop/public Catalog values
are injected. Candidate config explicitly labels CI-build versus runtime identity.

Output is ignored `.verification/candidate/android/app/build/outputs/apk/release/app-release.apk`.
The verified `candidate-artifact.json` records APK hash/bytes, certificate, package,
version, min/target SDK, actual native ABIs and source map identity. aapt,
apksigner and zipalign inspect the actual file. Source maps must include the
Placeholder and exclude test-support/Fake/audit/real-engine composition sources.
This does not prove Android13 runtime or production engine quality.

If this machine's Java DNS fails while Windows HTTPS works, the execution log
records a JVM-only hosts-file workaround in ignored `.verification/java-hosts`.
Resolve public vendor hostnames afresh and preserve HTTPS/certificate validation;
never disable TLS or modify system hosts. Network/cache prerequisites are real,
not permission to substitute a dependency version.

## Install without destroying existing data

List devices, then choose one explicitly. The installer verifies the APK again,
checks device API/ABI, backs up any existing base APK, compares its certificate,
rejects downgrades and only runs install-r. It never uninstalls or clears data.
Absent-package detection uses an exact package-list match, so a fresh phone
does not depend on pm-path's error exit. Transfer/install allow up to ten minutes
on slow USB/disks; ordinary shell checks remain bounded. The verified launcher
is started by explicit component and its Status must be ok, rather than treating
ADB's zero exit as proof that an implicit launch succeeded.
On a certificate mismatch, stop and decide with the owner; do not auto-repair by
removing the app. Evidence stays in the owned ignored workspace.

```powershell
adb devices -l
node scripts/install-candidate.mjs emulator-5554
```

Use the actual USB serial for the Redmi phone at the next session; do not invent
or preselect it. A Xiaomi Redmi Note 11T Pro+ / Android14 is planned, not yet tested.
An x86_64-only APK will correctly be rejected on arm64. The current combined-ABI
candidate is already prepared. Stop Metro/Expo Go before standalone cold-start
checks. Keep clean install and matched-signature update evidence separate.

The owned candidate build bounds Metro to two workers and Gradle to a 2GiB heap /
1GiB metaspace. It does not change global Gradle settings. On this host, avoid
concurrent native builds and multiple AVDs while measuring or testing UI.

## Measurements

`measure-candidate-session.mjs <emulator-serial> 30` samples the actual candidate
process/PSS for 30 minutes and performs Home/resume every five samples. It writes
the verified install manifest's APK SHA/version/ABI and rejects a different
currently installed version. It resumes the explicit launcher without a route
deep link and requires Android's successful launch status. It writes
an explicit completed flag only after the planned duration; a started process or
short sample is not a passed 30-minute session. This is a stability/resource
observation with Placeholder, not native OCR processing or a user study.

The developer `.test` host has an explicit `m6-stress` action for a separate
`verification-m6-search-stress.db`: 1,000 records and at least10MiB synthetic text,
real Android SQLite/FTS + shared Search/snippets, no engine/monitoring. Text is
seeded fixture data, not recognized OCR. It never touches normal library.db or
promotes missing image keys to a Preview claim. Complete durations and progress
are written locally; incomplete probes remain Not Passed.

No model binding, Sentry activation, user-study results, final signing or APK
publication is provided by this helper. Those are retained M7 gates.
