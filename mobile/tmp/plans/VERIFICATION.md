# Shared verification policy

Read only current-phase sections and required [EMU cases](verification-cases.md).
Results live exclusively in PROGRESS. No app checks/builds were run for this
documentation task; documentation validation creates no new application evidence.

## Test profiles

| When | Required checks | Evidence boundary |
| --- | --- | --- |
| Coding | Existing Jest with --runTestsByPath actual affected files | Targeted rules/adapters/components and deterministic failure/race cases |
| Milestone completion | npm run typecheck; npm run lint; npm run test:ci; npm run check:production | Full regression once; test:ci already includes architecture, do not duplicate it unchanged |
| Dependency/native/config changes | Above + actual Expo config/dependency compatibility/Doctor and native build | Existing compatible tooling, scoped environment, no routine reinstall/upgrade |
| Local Review | Git diff + architecture/production evidence + scope/AC/privacy review | Reuse unchanged passed checks |
| Docs only | Links, PR/AC/case/dependency coverage, hashes and preservation | No dependency install, app suites, emulator or APK needed |

Use implementation checkout package scripts, not the old baseline. Existing
test:unit/test:integration/test:components partition suites. Build:apk is EAS/cloud,
not a local release command. Do not invoke a proposed release helper before it
exists. Fake/automated tests must never initialize Sentry even with inherited DSN.

Domain tests have no React/Expo/native/network dependency. Integration uses real
SQLite/use cases/public repositories where possible; label file/native/HTTP
doubles, which cannot prove device behavior. Components test observable actions
and states, not snapshots alone. Preserve all existing negative, fault, architecture,
privacy and Fake exclusion assertions. Missing suites are not Passed.

## B1 / B2 / artifact policy

- B2 default for JS-only compatible work: reuse installed debug APK/Metro and
  record actual JS source/snapshot plus native fingerprint. Match helper's owned
  isolated identity/entry/fingerprint; do not claim stale binaries verified changes.
- B1 for changed lock/native dependency/module/plugin/config/embedded native fonts/
  ABI: incremental Prebuild/Gradle/build/install as needed. Preserve CNG config and
  Windows short CMake staging fix. No ordinary clean builds, cache clearing,
  global permission changes, dependency reinstalls or new AVDs per milestone.
  Group related native configuration during milestone design; reuse that compatible
  binary for JS iterations instead of building once per original PR ID.
- Use resolved JDK/SDK/Gradle; keep SDK-supported target/compile. MinSdk support,
  actual API33 execution and ABI coverage are separate. x86_64 QA is not universal
  ABI/production-signing proof. Inspect environment only when needed or changed.
- Local standalone candidates bundle JS/assets, run with Metro stopped, and record
  package/version/min/target/ABIs/alignment/certificate/SHA. Placeholder builds are
  labelled pre-integration, never accepted production. Do not use EAS/remote CI.
- M7 final artifact rejects Placeholder/Fake/test entry and uses the accepted
  external engine plus approved signing. Freeze one SHA for API34 AND API33 and
  separate clean fixture install from same-certificate upgrade evidence. No APK/
  key commits or publication without actual distribution authorization.

## Device evidence

Use an existing approved emulator/device, synthetic/consented data and public
feature UI/ports. Verify selected serial/API/ABI/boot when necessary; historical
availability is not fresh proof. Arrange actual API33 access for M6/M7 rather than
inferring Android13 from API34/minSdk. Follow the Android skill when using its tools.

Install-r preserves existing data. No ordinary uninstall, DB reset, AVD wipe or
unrelated storage fill. Fault hooks/resets target only known-owned debug fixtures;
destructive operations need authorization and verified absolute paths. Preserve
user data. Physical optics/flash/ABI limitations remain gaps, not emulator passes.

For applicable UI changes verify exact Figma/native adaptation, Back/origin,
keyboard, safe areas, long text, 200% fonts and >=48dp targets with interactions.
Capture minimal screenshots; immediately visually inspect each before further
actions. Choose targets from current hierarchy. Use bounded current-process/crash
logs and persisted-state readback; screenshots alone do not prove interactions.

Force-stop/relaunch into a new process for restart evidence; resume/old Promise
does not count. Verify radios/routes before first-offline claims, then restore
temporary network/font/IME settings. No private images/OCR/title/query/IDs/URIs,
credentials or raw native error payloads in telemetry/log evidence.

Record Passed/Failed/Blocked/Pending/Not Applicable with reason and actual exits,
counts, source/lock/native/APK/engine/fixture/device identity and limits. Invalidate
only affected evidence after code/config/engine/signing changes. No unchanged reruns.

## Original gate ownership

| Gate | Current owner / disposition |
| --- | --- |
| A0 / A baseline and shell | M0 historical proof; later affected DI/navigation/startup regressions mandatory |
| B persistence | M0 historical storage/Save proof; affected transactions/files/receipts/FTS/migration regressions mandatory |
| C capture/management | Subjects M0 done; acquisition M1, management/Preview M3, Batch M4 |
| D deterministic same-app retrieval | M2 complete Fake flow with actual UI/SQLite/FTS; real engine not needed |
| E production OCR | Old PR-04 component proof only; external E-OCR + M7 full acceptance |
| F full MVP and actual evaluation | M7 with real engine, services, privacy and >=5 non-team participants; M6 prepares only |
| API33 candidate | M6 applicable placeholder subset; M7 complete production candidate/exact-final requirements |
| G exact signed standalone | M7 only: both APIs/same SHA/upgrade, real engine, privacy and actual evaluation |

EMU-001–008 have historical M0 evidence; EMU-003 is frozen/external-native scope,
not new app-team work. Rerun only affected regressions. EMU-009–020 cover M1–M4;
022–024 M5; 025–032 M6 candidate subsets and M7 full acceptance. EMU-021/028
real-OCR portions are external/joint M7. Candidate counterparts are separate tests
and do not close original production cases. Catalog retains original steps/results.

## Monitoring and final acceptance

Preserve MON-FOUNDATION/SAVE/OCR/SEARCH/CATALOG/NOOP/ISOLATION/PRIVACY, post-commit/
applied-state ownership, duration-through-persistence, dedup/retry/query exclusions,
recognized vs no_text, strict enums/keys/ranges and reconstructed safe envelopes.
Explicit bounded placeholder classification is an M2 application schema amendment,
not free text or false real/Fake classification; keep all nine fixed event names.

Mock/FakeTelemetry proves contracts, not delivery or accuracy. Real success/failure
Logs, final JS/native/account/IP metadata audit, identical release/environment
filters, reconciled count/avg/P50/P95/rate denominators and quota/sampling/retention/
offline/drop/late limitations need actual M5/M7 evidence. beforeSendLog alone is
not final-wire proof. Unverified gates block collection/claims; Noop preserves app
behavior. Crash-free sessions stay Not configured while auto sessions are disabled.

M7 needs actual >=5 non-team participant tasks/counts/observations and interpretation/
improvements. Synthetic fixtures, screenshots and placeholder pilots are not a
substitute. External OCR team supplies declared >=30-image quality/accuracy/resource
evaluation and target disposition; app agent performs no model choice or accuracy
benchmark. Mandatory failed gates cannot become Passed by documentation.

## Documentation validation

Validate exact archive bytes/hash, 21 PR/75 AC coverage, all 32 EMU steps/results,
requirement/flow/dependency ownership and acyclic local graph, links, mirrored docs
and unchanged source/evidence/spec hashes. Record actual validator results in
PROGRESS. Remote CI/independent human review remain Pending, not local merge gates.
