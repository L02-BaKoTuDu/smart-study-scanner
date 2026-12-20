# Controlled M5 Sentry verification

This developer-only profile exercises the locked **real React Native JS SDK**,
not FakeTelemetry, against the owner's dedicated Sentry test project.
It is separate from the normal app and the automated/Fake .test app.
Normal production/evaluation readiness is not granted by this profile.

## Preconditions and boundaries

- Follow AGENTS, monitoring.md and the M5 phase plan. Do not commit credentials,
  env files, APKs, signing keys, participant data or raw SDK causes.
- The owner prepares mobile/.env.local for monitoring-verification, public DSN
  and explicit consent. This profile is scoped to the inspected test project.
- Account scrubbing/IP/privacy/Logs/quota must be reviewed before the first send.
  Do not activate a trial, paid product or account permissions to fill a dashboard.
- Use the existing compatible owned native seed at .verification/app. Its
  builtFingerprint must match the locked native sources. No production/native
  Sentry fallback is allowed if this seed is absent or incompatible.
- Package: com.smartscannermonitoringaudit. Metro and physical package/version/
  versionCode are recorded separately; this debug APK is not a standalone release.
- The helper reuses the validated CNG native seed and changes only the isolated
  namespace/ID/name/scheme. This avoids the observed Windows Expo package-refactor
  stall without modifying installed libraries, normal native sources or SDK versions.

## Prepare, build and start

From mobile, the ordinary local path is:

```powershell
node scripts/monitoring-verification.mjs --build
node scripts/monitoring-verification.mjs --start
```

When the execution environment needs separate workspace/SDK permissions, use:

```powershell
node scripts/monitoring-verification.mjs --clone-native
node scripts/monitoring-verification.mjs --compile-prepared
node scripts/monitoring-verification.mjs --prepare-only
node scripts/monitoring-verification.mjs --start-prepared
```

The owned target is .verification/monitoring. Dependencies are reused through
the existing local snapshot; no package install or SDK upgrade is performed.
Build identity is read from the actual Gradle output-metadata plus APK SHA-256;
the start helper verifies it and injects only that non-secret identity into JS.
The public DSN is used only at runtime, not printed or put in the native build.
No source-map upload token is needed for these content-free manual Logs.

Install the isolated debug APK with adb install -r, preserving other app data.
Use only the observed approved emulator/serial. Forward Metro on tcp:8081.
The four buttons also support explicit developer integration intents:

```text
smart-scanner-monitoring-audit://local
smart-scanner-monitoring-audit://remote
smart-scanner-monitoring-audit://reject
smart-scanner-monitoring-audit://offline
```

Scope an am start VIEW intent to this exact package. The profile asserts its
native-config ID, attested package/version/build/hash, development-only flag,
non-test/non-automated runtime, exact environment/consent and approved DSN
project. An ordinary/test package or environment variable alone cannot opt in.

## Actual verification sequence

1. Run LOCAL: actual Save, receipt replay, title Search and public Catalog import/
   duplicate plus reversible actual SQLite failures. Every business result is
   checked. HTTP Catalog GET is real; the SDK's transport is locally captured.
   Inspect the exact post-SDK serialized envelope immediately before HTTP.
2. Require the full expected counts and native-init=false before opening upload.
   No final payload may contain original scope/user/device/trace/context/
   attachment/session enrichment. Relay requires trace_id, so reconstruction
   writes the fixed non-correlating sentinel 00000000000000000000000000000001.
   This is a protocol placeholder, never a real trace, session or identity.
   Raw inspection stores structure/booleans only, never values.
3. Run remote once: repeat new actual business operations in a new owned DB.
   Only approved fixed event names and bounded attributes reach Sentry. HTTP
   status/SDK flush is not receipt evidence; verify server Logs separately.
4. Run reject: explicitly reject only the SDK request port. Actual business
   operations must still succeed and emit the expected local signals.
5. Turn radios genuinely off, preserving original settings. Run offline using
   previously reviewed public candidates, real SQLite/files/Search, and actual
   SDK transport failure. No remote sample receipt is promised. After flush/
   rejection settles, restore radios and verify no resend contamination.
6. Reconcile actual received counts and numeric samples in one project +
   environment + exact release + UTC window. Keep synthetic faults out of
   participant evaluation. All OCR worker/real-engine signals remain M7.

Each successful phase checks 10 approved logs: Save success/failure one each,
Catalog success/failure one each (2 newly imported subjects), 6 accepted Search
queries (3 hits, 3 empty results). No OCR engine is initialized; OCR remains
pending. Thus this is instrumentation proof, not recognition or user-study data.

The private files directory holds m5-monitoring-status.json and
m5-monitoring-audit.json. They contain only controlled event attributes, build
identity, packet structure, safe statuses and measured samples; no DSN, titles,
queries, images, document/subject IDs, paths or exception causes are exported.
Export to Information for evidence, never to the participant report as real use.
Stop the audit process and Metro after verification. Keep normal/Fake gates
closed and preserve release/API33/real-OCR/participant responsibilities.
