# UI icons, Library search and Subjects feedback

Scope: approved P0 + P1 on `codex/mobile-ui-icons`, based on main `305c7f3`.
The working plan was moved to private `Information/plan_add_icon.md` at the
owner's request; it is not part of the report source or Git delivery.

## Implementation

- Library retains its date-grouped grid and now has a real Search documents
  field and calendar Date filter. It uses the same Search use case/model as the
  Search tab, with independent screen state; filtering queries all stored rows,
  not only the first page. Submit applies the draft; Date supports start/end,
  Apply/Cancel/Clear. Existing folding, literal AND/prefix, pagination, stale
  response guards, offline SQLite and telemetry semantics are reused.
- The adapter is `src/bootstrap/presentation/LibrarySearchRoute.tsx`. Only thin
  routing stays in `app/`. Do not place it in `src/app/`: Expo would select that
  folder as the Router root. The architecture guard explicitly allows public UI
  imports from this narrow UI composition folder, still rejecting those imports
  in non-UI bootstrap modules. Library never imports Search, so no feature cycle.
- `DocumentOcrStatus` is shared by Library, Subject Documents, Search and Preview.
  Completed has a green outlined check and green label; failed has a warning;
  pending/no_text have distinct neutral icons; processing retains one spinner.
  Recognition completion is not a claim that transcription is accurate.
- Subjects has loading copy, outlined empty/error states and a success panel
  after actual successful create/rename. View subjects or Android Back dismisses
  it. Cancellation/failure/deletion never shows Subject saved; Uncategorized
  remains available. Subject detail rename acknowledges success then returns
  to Subjects. No success state is persisted across processes.
- Subject Documents has a labelled search entry with a magnifier. Search has
  magnifier/calendar/folder icons. Preview Zoom/Edit/Copy have action icons;
  clipboard success shows a green check only after the copy port succeeds.
- Four tabs and v11 automatic diagnostics remain. No OCR engine, persistence
  schema, backend, credentials or release signing change. No new dependency.

## Design references and intentional differences

Observed Figma nodes in `bakotudu-smart-study-scanner`:
S01 `428:7902`, S06 `428:7847`, Subjects Loading `428:9007`, Empty `428:9014`,
Error `428:9022`, Success `428:9030`; interaction group `428:8820`.

New SVGs are project-authored equivalents of observed outlines, not exact Figma
exports. See `assets/icons/README.md`. Existing success/danger tokens are reused.
The app keeps its approved fourth Settings tab (the reference has three tabs).
Library filters in place; Search remains a separate full-feature screen. Large
fonts stack the toolbar and reduce grid columns; calendar content can scroll.
The saved confirmation uses a native modal so Android Back cannot leave an
editor or confirmation stuck. Sort state and actual data remain screen-owned.

## Validation record

Do not treat historical v10/v11 QA as results of this UI change. Runtime QA uses
an existing debug native shell and Metro under a separate verification
package, with real on-device ML Kit and telemetry disabled. It is not a new signed
standalone release; no GitHub Release is changed by this task.

## Automated verification

- Final source gate: typecheck, ESLint (only pre-existing bundle.js/labels.mjs
  scratch excluded), production guard and architecture (134 source files) passed.
- Final `test:ci` after the calendar correction: **412/412 tests, 54/54 suites**,
  115.185 seconds (`.verification/ui-icons/final-tests.log`). Typecheck, lint,
  production guard and architecture passed again on the same final source.
- New coverage includes Library submit/date/clear/races/pagination, successful
  vs cancelled/failed subject writes, five OCR outcomes, a narrow UI composition
  architecture regression and actual SQLite filtering outside the first 30 rows.
- Initial parallel AVD/Metro/full-test execution timed out in a large UI fixture;
  unfinished mocked operations affected a subsequent assertion. The corpus-size
  assertion is now covered using actual SQLite; the UI test uses a small page to
  exercise navigation/query transitions. Timeouts/assertions were not relaxed.
  Final full-suite execution ran without AVD/Metro contention and passed.

## Native/Metro UI checks

Evidence is local and ignored under `.verification/ui-icons/`. The test package
is `com.smartstudyscanner.mobile.test`; production package data was not reset.

- API 33 and API 34: Library toolbar and calendar, Subjects empty/Uncategorized, actual
  create → Subject saved → View subjects, and subject-scoped Search passed.
- Real ML Kit recognized the project's synthetic Vietnamese image. Library
  displayed the green check/status and a folded `ngoai` query found its OCR text.
  Opening Preview and returning retained that Library query. Preview action
  icons rendered. Raw OCR text was not corrected.
- Visual QA found a seven-column calendar wrapping into six columns. The fix
  uses explicit week rows; retest screenshots show aligned weekdays/days.
  Library toolbar stacks and calendar/footer wrap at font scale 2.0; the original
  font setting was restored. Debug-only warnings overlay some screenshots;
  large-font tab-label truncation is not claimed fixed by this work.
- Copy in the API 34 debug/Metro runtime returned **Could not copy text**, without a
  crash. The clipboard adapter is unchanged. A synthetic native clipboard probe
  on API 33 succeeded; invoking the adapter exposed a Metro lazy-import error:
  the isolated shell could not resolve `./node_modules/expo-clipboard/build/Clipboard`.
  A dependency junction was prepared, but the subsequent Metro restart/retest
  was not completed. This is not evidence of a production clipboard regression.
  Do not mark native Copy success or the green Copied feedback as accepted from
  this run. Success/failure presentation is covered by automated tests; verify
  the real clipboard again in a newly built standalone APK before release.
- Native screenshots include `emulator-5570-library-toolbar.png`,
  `emulator-5570-subject-saved.png`, `emulator-5570-calendar-seven-columns.png`,
  `emulator-5570-calendar-font200-final.png`,
  `emulator-5570-library-ocr-green.png`, `emulator-5570-preview-action-icons.png`
  and `emulator-5570-library-query-after-preview.png`.

No updated signed APK or Release was created. Redmi validation, standalone
upgrade/data retention and forced native loading/error states remain outside
the completed checks above. Keep these distinct from passing component tests.

### Subsequent authorized v12 build

The owner subsequently authorized a signed v12 APK and standalone runtime QA.
Both API 33 and API 34 passed v11→v12 data retention, restart/Search/Preview,
the new Library toolbar/calendar and Copy with pasted text equal to actual OCR.
The debug-shell Copy gap above is closed for that standalone artifact; its
historical failure remains recorded. See [v12 acceptance](v12-ui-release-qa.md)
for the exact SHA, signature and evidence boundary. The owner subsequently
confirmed that the full v12 Redmi checklist passed, including UI/Copy and font
scale 200%. The owner then authorized Git delivery and v12 Release publication;
main merge is reserved for the owner's PR review.
