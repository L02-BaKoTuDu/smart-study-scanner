# Phase 1 — M1 Capture and image review

Shared execution/DoD: [WORKFLOW](WORKFLOW.md). Shared checks: [VERIFICATION](VERIFICATION.md).
Status and authorization: [PROGRESS](PROGRESS.md). Do not reload unrelated phases.

## Original requirements and dependency edges

| Original ID | Requirements | Original prerequisites (retained) | Spec sections |
| --- | --- | --- | --- |
| PR-09 | F1.1/F1.5, baseline F1.3, F4.1/F4.2, baseline F5.1; US-01/05/06; FLOW-02/04. | PR-08. | A§9/10/12.2/13/18. |
| PR-10 | F1.2/F1.3, US-02; FLOW-01 and Camera branch of FLOW-04. | PR-09. | A§10/11.3/12.1/18. |

## M1 scope and dependencies

Depends on completed M0. Future branch: mobile/m1-capture. Reuse shared Save,
SubjectEditor, image ownership/leases, shell/DI and monitoring ports. No real OCR
dependency. Advanced Zoom/Copy stays in M3; Batch stays in M4.

### Implementation tasks

1. Add honest PlaceholderOcrEngine against the EXISTING OcrEngine contract and
   normal manual composition. It returns Unavailable, never empty-text success.
   Keep Fake and the existing native factory out of the normal import graph;
   preserve legacy native files without activating/extending/installing anything.
   Add contract/composition guards; see ocr-handoff. No runner until M2.
2. Gallery → app-private immutable draft → review/change/cancel → validated
   title/subject/create-subject → common durable Save → real basic Preview.
   Preserve drafts/metadata on failure; keep original Gallery file untouched.
3. Complete actual Library thumbnails/effective-date grouping/status/read states
   and Subject origin/return context. No fictional photo seeds. Save completion
   navigates only to the resulting document ID, not a transient image URI.
4. Add just-in-time Camera permission/capture/retake, independent Gallery fallback,
   capability-aware flash and genuine crop/rotate/orientation for both sources.
   Transform the private reviewed master; do not replace already saved images.
5. Instrument the common application Save boundary once using monitoring §4.1:
   newly durable save or conclusive operational failure only; no cancel/validation/
   receipt replay/ambiguous acknowledgement double counts. Domain stays pure.
6. Integrate both entry paths and no-text/status wording without pretending OCR
   ran. In normal composition show unavailable/pending honestly; image Save/browse
   works offline regardless. Scope/file budgets/native API selection follow the
   approved architecture, with a focused compatibility probe only if needed.

### Skills and specifications to load

Capture/Save A§9/10/12.1/12.2/13/18; Features F1.1–1.3/F1.5/FLOW-01/02/04;
monitoring §4.1. Load affected Domain/Data/Presentation + layered-testing;
Expo overview/native-ui for acquisition/editor changes, Figma skill only exact
affected frames, RNTL only component APIs. Do not repeat broad architecture design.

### Required tests and verification

- Picker cancel/no Camera permission; denied/granted/retake/fallback/flash unsupported;
  review change/cancel; orientation/crop/rotate; blank/long Unicode metadata and
  retained input/create-subject selection; double Save, full disk/DB/file failure,
  stable-ID replay/acknowledgement and correct Preview image after restart.
- FakeTelemetry event/source/count/exclusion/timing and throwing/Noop isolation;
  placeholder always unavailable, no normal Fake/native factory import/init.
- API34 EMU-009/010/011/012; affected EMU-005/006/007/008 regression, not a wholesale
  redo. Real picker/files/SQLite/image transform/keyboard/safe-area/large-text checks.
  Camera emulator evidence cannot satisfy physical optics/flash evidence EMU-028.
- Run the shared milestone full gate once. B1 for changed native dependencies or
  config; otherwise B2. Native package changes must retain SDK/New Architecture/
  API33 compatibility. A placeholder APK remains pre-integration.

### Local review / integration

Review shared Save reuse, resource cleanup and permissions/privacy; integrate M1
only when its required local checks pass. Record physical/final engine limitations
without claiming their acceptance. Next ready milestone: M2.

## Acceptance register

The following original criterion text is retained. Checkboxes are not fresh test
results; PROGRESS records actual outcomes. External/production-only criteria stay
pending until their named owner supplies evidence. Workflow/engine ownership
exceptions are explicit in WORKFLOW and ocr-handoff, never inferred as passes.

### PR-09 acceptance criteria

- [ ] AC-09.1: Gallery cancel creates no document; valid import uses the same durable Library Save API.
- [ ] AC-09.2: Title/subject/create-subject flow preserves user input and failed drafts, then opens the saved image's Preview.
- [ ] AC-09.3: The same document appears in Library/Subject and survives app restart without Internet.
- [ ] AC-09.4: Newly durable saves and conclusive operational failures emit the exact approved events once through FakeTelemetry; replay/cancel/validation/ambiguous acknowledgement does not create false counts.

### PR-10 acceptance criteria

- [ ] AC-10.1: Camera permission/retake and Gallery fallback function on API34 without gating Gallery on Camera.
- [ ] AC-10.2: Crop/rotate produce readable saved output through the shared draft/save pipeline.
- [ ] AC-10.3: Virtual-camera evidence and still-pending physical quality/flash checks are clearly separated.
- [ ] AC-10.4: Camera/Gallery source classification is correct through the common durable Save instrumentation, with no additional UI/capture emissions.
