# PR-05 — local storage foundation

Schema1 provides constrained subjects/documents/OCR rows, durable save receipts,
file-GC intent and catalog provenance. Search uses an external-content FTS5 table
with insert/update/delete triggers on a unique document projection. Source and
index changes share SQLite transactions. Product Save/queries are PR-06; this PR
does not claim a completed document flow or activate an OCR worker.

The application-lifetime WriteCoordinator serializes writes and migrations without
poisoning its queue after rejection. Migrations validate contiguous versions,
refuse newer schemas, snapshot existing data with SQLite's WAL-aware backup API,
and commit schema/version together. Failure retains data; there is no reset/drop
fallback. The platform adapter uses dedicated connections and bound parameters.

The installed SDK's `withExclusiveTransactionAsync` opens a new connection and
executes BEGIN before its callback. A connection-local foreign-key setting cannot
be enabled inside an active transaction. Our adapter therefore opens a dedicated
connection, enables FK/FULL/busy handling before BEGIN IMMEDIATE, and owns its
commit/rollback/close. Reads on the main handle cannot accidentally join it. The
native probe explicitly checks FK inside the real transaction handle.

PrivateImageFiles owns generated paths under app-private documents. It stages and
promotes through async copies, temporary parts, header/native decoded-dimension
validation and no-overwrite finalization. Existing finals can be reused for the
same immutable draft identity. Ambiguous move failures preserve finalized bytes.
Drafts/original Gallery sources are retained on failure. Promotion/reader leases
protect bytes through acknowledgement/read completion; cleanup rechecks references
and leases. Part cleanup limits removals to old generated names in owned roots.
No arbitrary URI deletion or Gallery/source deletion exists.

The Library ImageStore port exposes opaque refs and safe results; concrete native
errors/paths stay in Data/infrastructure. Expo Crypto supplies injected UUIDv4s.
No ORM or new state/DI framework was introduced.

## Privacy and platform configuration

Expo-selected versions: sqlite58.0.19, filesystem58.0.18, crypto58.0.9. The CLI
installed dependencies, then returned exit1 because it could not edit the dynamic
app config; the required SQLite FTS plugin was added in source. No reinstall or
unrelated audit fix was performed.

Android backup is disabled. A source CNG plugin also generates legacy full-backup
and Android12+ cloud/device-transfer exclusions for private files, databases,
preferences, external app data and device-protected equivalents. The generated
manifest/XML and packaged APK resources were inspected. This is configuration
evidence, not a completed backup-transport experiment. iOS file sharing is off.
See [Android's backup rules](https://developer.android.com/identity/data/autobackup).

## Executed checks

- Host SQL: six tests run against real Node22.17.1 SQLite/FTS and backup, covering
  constraints, projection consistency, rollback, successful/failed controlled
  upgrades and queue recovery. Node22 minimum is now22.16 because the backup API
  was added there; existing Node24.3+/26 ranges remain. No tool was reinstalled.
  See [the versioned Node API](https://nodejs.org/download/release/v22.17.1/docs/api/sqlite.html).
- Files: ten tests use deterministic native-file/decoder doubles, covering copy/
  move/read failures, ambiguous acknowledgement, leases/GC races, safe StorageFull,
  invalid paths/MIME/dimensions and scoped cleanup. These are not native evidence.
- Full suite87 tests/10 suites, app/test typecheck, lint and architecture19 files
  passed. This includes two driver-mocked UI tests that permit only safe step
  metadata and scrub an unknown private-message sentinel.
- Expo dependency validation and Doctor1.21.9 passed20/20.
- Native debug build passed5m05s,267 tasks. First attempt failed in Windows Ninja's
  SQLite target due path length; the debug helper now limits CMake object paths
  for app and native libraries in generated verification output. No node_modules
  source patch or production Gradle customization is required.
- APK48,456,394 bytes, SHA256
  `929470e03a8d797df7b149bb8607585a1cf077bc7651a0d9f958120a9a75ac8f`,
  `.test`, debuggable, v2 QA signature, x86_64, min24/target36/compile37; installed
  on existing API34.
- Native smoke8/8 passed on API34: actual FK, FTS, rollback, failed migration with
  snapshot preservation, persistent decoded private PNG, leases and missing-file
  error. The self-generated1x1 white PNG contains no private document content.

The final8/8 native run also verified a unique empty database at version0,
migrated it to1, closed/reopened it and confirmed the FTS schema; only that owned
temporary fixture was removed. The persistent probe was then force-stopped and
cold-started: Ready -> the read-only restart button -> PASS restart3/3, proving
the saved opaque image reference, native-decoded private PNG and FTS persisted.
Installed APK SHA matched the inspected artifact. The new app PID30033 had zero
fatal/JS-error matches in a bounded log read. This is not exhaustive crash analysis.

Both [storage](evidence/pr05-api34-storage.png) and
[restart](evidence/pr05-api34-restart.png) result screenshots were visually
inspected. No APK, raw log, database, private photo or generated native project
is committed. Hosted release CI and human review remain pending at PR opening.
Physical disk exhaustion, power-loss/fsync guarantees, API33, public Library Save
and independent student/native review remain separate checks.
