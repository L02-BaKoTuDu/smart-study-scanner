# PR-08 — local subject management and browsing

Library owns subject commands and full-detail reads. Names normalize to NFC,
collapse whitespace and trim, permit1–120 Unicode codepoints, reject NUL and
compare lowercase NFC while retaining accents. Uncategorized is virtual and
cannot be renamed/deleted. IDs/clocks are injected at composition.

Subject writes use the existing shared document write queue and SQLite exclusive
transactions. Rename/delete validate expected revisions. Delete updates only
document subject links/revision/timestamps before removing the subject; OCR,
images, FTS projections and save receipts remain intact. Catalog-origin links
follow the existing schema cascade. After-commit hints refresh lists and counts.
No subject telemetry event or native dependency was added.

Subject pages use bounded keyset queries for Name/Created ascending/descending,
with stable ID ties and sort-matched cursors. Default name-ascending cursors remain
compatible. Subject documents use the existing effective-date page contract and
private image leases. Routes carry only subject IDs or the virtual literal.
The nested Subjects stack keeps tabs visible. Acquisition/Preview/Search actions
are absent until their delivering PRs.

The reusable name-only editor owns its draft and in-flight guard; callbacks return
the resulting subject to the caller. React Native Modal handles Android Back and
keyboard resize without a new navigation/state provider. Cancel makes no write
and retains list/sort context. Stale revision and duplicate errors retain drafts.
Options capture subject ID/revision, never row indexes. The native options dialog
names its target explicitly instead of copying Figma's fixed prototype pixel
offset; it supports large text and screen readers. Create/edit/delete dialogs,
colors, typography, cards and controls follow the inspected Figma frames.

Design references read with screenshots/interactions: Subjects428:7847,
Subject documents428:7859, Create428:9049, Edit428:9058, Delete530:26452,
Options450:15457. SVG assets are local. No fictional seed subjects/photos are
inserted in production.

## Actual verification

Strict application/test TypeScript, lint and architecture61-source-file checks
passed. Full suite187 tests/22 suites passed; following the final FAB/unmount
guard changes, relevant suites21/21 and production preflight passed. Host
integration tests use real Node SQLite and explicit file doubles, covering
canonical duplicates/concurrency, revisions, all keyset sorts/ties, preservation
and failure rollback after document unassignment.

The compatible isolated PR07 debug APK was reused with a refreshed JS snapshot.
API34 native public Subject probe passed8/8: create/duplicate/blank/rename/stale,
common public document Save/count, controlled completed OCR fixture, atomic
delete/unassignment with actual image lease and saved receipt, virtual rejection,
four sort modes and close/reopen. After force-stop/COLD launch, separate restart
checks passed3/3 for document/OCR, private image readability and retained subject.
Only the owned verification-subjects database/files contain these fixtures.

An initial local incremental release build passed3m39s (42 executed/649 current);
final Figma FAB/unmount build passed1m5s (30 executed/661 current). Final x86_64
APK51,006,089 bytes SHA256
048F867D52C0027E711B55D53F2F573798105E2604CE381FF7B3448F011AB772.
Normal release install-r/COLD startup succeeded. Initial UI checks passed blank
validation, retained duplicate draft, keyboard Done create and Cancel preserving
Created sort. The final APK retained the created subject across install-r/COLD
restart893ms, then successfully renamed it to PR08 math renamed, refreshed the
list and opened S07 with the correct name/count and the Subjects tab still visible.
The editor resized above the actual soft keyboard with Save/Cancel visible.
Delete confirmation named the selected subject and explained preservation;
Cancel returned to the same S07. The synthetic subject was then deleted via the
list menu, leaving only Uncategorized. Opening Uncategorized showed real empty
content without edit/delete options. No production document fixtures were added.

At system font scale2.0 the list, longer subject name, sort chips, FAB and blank
create dialog remained readable with all controls visible. Android Back canceled
that form without writing. The absent font setting was restored by deleting the
temporary setting; hardware-keyboard IME setting stayed at its original1.
An attempted multi-key automation sequence did not enter the intended rename;
no pass was inferred from it. The successful rename was performed after reading
the actual focused input/keyboard and is evidenced below. A bounded800-line
current-PID log scan after final UI checks found no fatal/JS exception matches.

Screenshots were immediately visually inspected:
[duplicate draft](evidence/pr08-duplicate.png) (initial APK),
[editor/keyboard](evidence/pr08-editor-keyboard.png),
[S07](evidence/pr08-subject-documents.png),
[delete confirmation](evidence/pr08-delete-confirmation.png),
[large list](evidence/pr08-large-subjects.png),
[large editor](evidence/pr08-large-editor.png),
[native8/8](evidence/pr08-native-subjects.png),
[cold restart3/3](evidence/pr08-native-restart.png).

CI manual run [49114446359](https://github.com/L02-BaKoTuDu/smart-study-scanner/actions/runs/49114446359)
on source d6e78e7 initially passed TypeScript/lint/Doctor/tests and failed fetching
the upstream Foojay resolver1.0.0 plugin. A retry is in progress. Local direct
artifact HTTP200 is not evidence of runner connectivity. PR07 encountered the
same upstream resolution failure. CI success is not claimed until the retry ends.

API33 runtime, physical-device durability and independent human review remain
pending; no merge or completion of later feature PRs is asserted.
