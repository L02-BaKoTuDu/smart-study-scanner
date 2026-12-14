# Phase 3 — M3 Document management and Preview

Shared execution/DoD: [WORKFLOW](WORKFLOW.md). Shared checks: [VERIFICATION](VERIFICATION.md).
Status and authorization: [PROGRESS](PROGRESS.md). Do not reload unrelated phases.

## Original requirements and dependency edges

| Original ID | Requirements | Original prerequisites (retained) | Spec sections |
| --- | --- | --- | --- |
| PR-13 | F4.4/F4.5, FLOW-07/08; T-META-01/T-DEL-01. | PR-11. | A§9/10/12.7/12.8/13/18. |
| PR-14 | F5.1/F2.2, US-06; FLOW-05/06/07/09; S09/Zoom/OCRSection. | PR-12. | A§12.5/12.6/13/18. |

## M3 scope and dependencies

Depends on M2 (preserves original PR-13 → PR-11 and PR-14 → PR-12).
Future branch: mobile/m3-management-preview. No post-save image replacement,
manual OCR-text editor, remote deletion or Sync work.

### Implementation tasks

1. Reusable metadata editor: title/subject Save/Cancel, preserved draft/errors,
   expected-revision conflict and correct caller. Atomically update title FTS and
   counts with metadata; do not rerun or mutate OCR/image for a metadata change.
2. Confirm/cancel deletion against an immutable document ID, delete visibility/
   projection, persist deleted receipt and bounded known-root file GC intent.
   Handle in-flight OCR/leases, repeated GC/delete/old Save retries without
   resurrection, stale index or deleting another document's image.
3. Complete actual stored-image Zoom/pan, expanded full OCR lines, native clipboard
   success/failure feedback and safe unavailable/missing/deleted states. Fake OCR
   text exercises Copy only in the test target; normal placeholder never supplies it.
4. Restore Library/Subject/global/scoped Search/Save origin, query/filter/page/
   scroll anchor and current document identity. Routes remain thin, IDs only where
   appropriate; no raw private content in URLs or a new global state container.

### Skills / specification sections

A§9/10/12.5–12.8/13/18; F4.4/F4.5/F5.1/F2.2 and FLOW-05–09; exact editor/
confirmation/Zoom/OCRSection Figma nodes. Domain/Data/Presentation/layered-testing,
RNTL, Figma; Expo native-ui only for clipboard/gesture native APIs. Reuse existing
tokens/dependencies; justify new native capability rather than adding a UI kit.

### Required tests and verification

- Metadata cancel/no-op/conflict/failure retains input; atomic title FTS and subject
  counts; original image/OCR unchanged. Delete cancel/confirm/tombstone/FTS counts.
- Controlled recognition holds a lease during deletion; late terminal result is
  rejected; failed GC/restart retry and old receipt cannot resurrect data. Control
  document and its file remain intact; fault injections do not erase user data.
- All origin restoration combinations; real gestures/clipboard, long Unicode OCR
  expansion, copy failure; current-ID deleted/missing-file recovery, Back/keyboard/
  safe area/200% text. No optional subject/preview telemetry is introduced.
- API34 EMU-017/018/019 with real SQLite/files, Fake for deterministic OCR races,
  actual clipboard/Zoom and labelled controlled failures. Shared full gate; B2
  unless native capability/config changes require B1.

Next: M4 after successful local integration.

## Acceptance register

The following original criterion text is retained. Checkboxes are not fresh test
results; PROGRESS records actual outcomes. External/production-only criteria stay
pending until their named owner supplies evidence. Workflow/engine ownership
exceptions are explicit in WORKFLOW and ocr-handoff, never inferred as passes.

### PR-13 acceptance criteria

- [ ] AC-13.1: Metadata Save updates queries atomically, Cancel makes no mutation and OCR remains unchanged.
- [ ] AC-13.2: Confirmed deletion removes visibility/index and persists cleanup intent; cancel preserves the document.
- [ ] AC-13.3: In-flight OCR and retry/GC cannot recreate deleted data or remove another document's file.

### PR-14 acceptance criteria

- [ ] AC-14.1: Preview/Zoom show the same stored image and return to the correct document/list/query/filter context.
- [ ] AC-14.2: Copy reports actual native success/failure and OCR expansion preserves complete readable lines.
- [ ] AC-14.3: Missing images/deleted records, safe areas, keyboard and accessibility have verified recovery behavior.
