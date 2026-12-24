# Implemented flows and UI inventory

Code references: Expo Router `app/(tabs)`, `CaptureScreen`, `CameraPanel`, `BatchScreen`, `BatchImport`, `DocumentPreviewScreen`, `DocumentZoom`, Library/Subjects/Search screens, remote-catalog `CatalogScreen`, SettingsScreen and InstructionsScreen.

| Flow | Implemented behavior | Boundaries / report cautions |
|---|---|---|
| Library/Subjects | Four tabs: Library, Subjects, Search, Settings. Local subject create/rename/delete and counts; Uncategorized retained. | Historical M1/PR08 images show older three-tab UI. |
| Capture | Gallery or camera permission flow, review, crop/rotate, metadata, shared Save, correct private-image Preview. | Gallery does not require camera access. Continuous camera Save-and-capture-next is not implemented. |
| Batch | Ordered Gallery multi-select (up to20); review reorder/remove; numbered per-item titles/IDs frozen at confirm; persistent manifest; shared per-item Save/receipt/OCR; partial retry/cancel/restart and Subject context. | Gallery batch is not continuous camera capture. Test used four selected photos, not proof of the maximum on every picker/device. |
| Search | Submit query, literal AND/prefix, scope/date/sort and retained back-navigation context. | UF-02 real-time/clear-while-typing request remains outstanding. |
| Preview/manage | Same-image zoom/pan, OCR expansion/Copy, title/subject edit, delete confirmation, guarded GC. | no_text/failed are distinct; editing metadata does not repair OCR content. |
| Catalog | Subjects → Import sample subjects → explicit selection → idempotent local import. Error/timeout/offline/empty/retry states. | Network optional; does not sync documents. |
| Settings v10 | Logo; Privacy & diagnostics; Instructions; Notion and Google Docs switches show future-phase alert and remain false. | No Notion/Docs request, export, auth or sync; switches are nonfunctional previews. |

Loading, empty, validation, recoverable error, busy and cancellation states are in individual screen/model contracts; failures retain saved data where applicable. Large-text checks are recorded for specific Android runs, not universal accessibility certification. No Assignment2 Figma/export baseline is present; design/README is a scaffold and cannot prove implemented screen equivalence.

For images use Images/Inventory.md. Latest v10 actual screenshots are missing here; current logo is an asset, not a screen capture. Historical screenshots are suitable only with version/engine/verification captions.
