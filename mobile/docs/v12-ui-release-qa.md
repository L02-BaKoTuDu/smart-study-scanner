# v12 UI P0/P1 — signed APK acceptance

Signed v12 accepted by the owner after Redmi testing. The owner authorized Git
delivery on `codex/mobile-ui-icons` and publication under `v1.0.0-build.12`.
Main merge remains the owner's separate PR step.

## Frozen artifact

| Field | Value |
| --- | --- |
| Application | Smart Study Scanner |
| Package | `com.smartstudyscanner.mobile` |
| Version / versionCode | `1.0.0` / `12` |
| APK | `.verification/v12/Smart-Study-Scanner-1.0.0-12.apk` |
| Bytes | `100631909` |
| APK SHA-256 | `3778ecb6fffad43816d1fc0086d90c8548f138d34dd016ec9a0b3f6e80a45bc1` |
| Certificate SHA-256 | `5ec5c6ad17d3f19cb90e514a9b762f46ddc70aa3d46baabb4254cc5d450eb924` |
| ABIs | `arm64-v8a`, `x86_64` |
| minSdk / targetSdk | `24` / `36`; actual API 33/34 results below |
| Engine / monitoring | Bundled ML Kit Latin / v11 automatic diagnostics policy |

The existing external custodian key signed this build. Verification confirmed
signature, alignment, application label, bundled JS/assets, source-map snapshot
and `debuggable=false`. Signing secrets were not copied into Git. The source
snapshot matches 134 current project files, including the new Library route,
status component and icon assets. Build completed in 17m 8s. Source gate was
already passed: 412 tests / 54 suites, typecheck, lint, architecture and production
guard; no application code changed during this packaging task.

## Runtime checks — Metro stopped

All runs use the APK SHA above. Existing release QA AVDs retain their data;
the installer checks certificate equality before `adb install -r`. No uninstall,
clear-data, reset, or deletion of old documents was used. Fixture checks are
offline; they do not establish dashboard receipt of new Sentry logs.

| Check | API 33 | API 34 |
| --- | --- | --- |
| v11 → v12, same certificate, no uninstall | Pass | Pass |
| Old fixture Search → Preview → Back | Pass | Pass |
| Force-stop/reopen, old fixture still available offline | Pass | Pass |
| New Library toolbar and calendar | Pass | Pass |
| Standalone Copy acknowledgement and pasted text equal to OCR | Pass | Pass |

API 33 preserved `M7Api33Upgrade` with its Vietnamese OCR text and image. The
Copy button showed the new green check and `Copied text.`; pasting into an input
matched the original OCR text after whitespace normalization. OCR was not edited.
API 34 preserved `M7Api34UpgradeCamera`, including its saved camera image and
`no_text` state. A new synthetic Vietnamese image was imported through Gallery
and recognized offline by real ML Kit as `V12Vietnamese34`; Copy and paste matched
its actual OCR text too. No old document was removed or rewritten for this check.
These runs resolve the Copy acceptance gap from the separate debug/Metro shell;
that older lazy-import failure is not reproduced on the standalone release.

Early attempts encountered cold-boot/service/render readiness issues, including
an interrupted execution environment. Only completed runs with install receipts
and UI assertions count above. They are recorded separately from earlier failed
attempts; AVDs were restarted without wiping their fixtures.

## Evidence and limits

Local evidence is ignored under `.verification/v12/`: build/proof metadata,
`v12-apk.json`, `SHA256SUMS.txt`, per-device install/upgrade/copy JSON, logs and
screenshots. The two upgrades are not clean-install evidence. Native emulator
execution is x86_64; the owner's physical Redmi result is recorded separately
below. No new participant study or v12 dashboard audit is established by these
emulator checks.

## Owner-reported Redmi acceptance

Nguyễn Thành Công confirmed in this task that the entire v12 checklist passed
on Xiaomi Redmi Note 11T Pro+, Android 14. The checklist covered upgrade/data
retention, offline restart, UI P0/P1 (Library Search/Date, Subjects feedback and
action icons), standalone Copy/paste and font scale 200%. This is the owner's
manual acceptance report, not an additional agent-operated physical-device run.
The following installation/check guidance remains useful for later retests.

Install this exact APK over the existing app; keep the app/data if Android reports
a signature mismatch. Check old notes/images/subjects remain, Library query and
Date Apply/Cancel/Clear, completed green check, create/rename saved feedback,
subject search, Preview Copy → paste, Zoom/Edit icons, font scale 200% and
force-stop/reopen. Keep actual ML Kit recognition errors unchanged when reporting.
The owner authorized publication of this exact artifact; build metadata and
per-device acceptance evidence remain unchanged by publication.
