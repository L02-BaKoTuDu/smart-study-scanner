# Preparation validation — 2026-12-24

Result: **PASS**, 1533 document/provenance checks; 0 failures.

```json
{
  "original_documents": 27,
  "generated_references": 17,
  "images": 30,
  "configuration_files": 9,
  "evidence_files": 3,
  "indexed_sources": 89,
  "planned_entries": 71,
  "chapter_subsections": 55,
  "portable_links_checked": 354,
  "preserved_report_inputs": 15,
  "concurrent_input_changes": 1,
  "passed_checks": 1533,
  "warnings": [
    "Concurrent change in report/main.tex preserved; cannot claim byte-identical preservation of this input."
  ],
  "errors": []
}
```

Validated source-index paths/hashes and exact original Git blobs, all55 numbered chapter subsections,6front-matter items, conclusion/references,8appendices and all71entry fields/readiness/source mappings. Generated local links stay inside report/Plan. Fifteen protected existing inputs are byte-identical. A concurrent student-ID edit in report/main.tex was observed and preserved (hashes in concurrent-input-changes.json); these tools never write that path, and no claim of its byte-identical preservation is made. Current branch/HEAD/cached integration ref unchanged; preparation outputs remain under report/Plan, with that separate concurrent report/main.tex change. Nothing outside report/ changed. Secret scan covers high-confidence plaintext credential formats and prohibited signing/APK files; this is not a guarantee of exhaustive privacy auditing. Three sample images were visually inspected (current logo, historical M4 Library, historical PR08 native Subjects host); remaining images are explicitly historical and not individually audited here.

## Restricted-report reader simulation

Using only Plan→Source_Index→local sources, a writer can explain product scope, architecture/manual DI, persistence/FTS/receipt/lease lifecycle, real OCR binding and limits, Catalog/backend APIs, screen flows, state handling, consent/monitoring transport, configured CI/deploy and recorded v10 QA/release identity. Each chapter row resolves to local files. No original app checkout, dependency installation, external service access or legacy snapshot links are necessary to draft these supported facts.

Exact original copies preserve internal repository links; their legacy link destinations are not portability requirements and should be resolved through Source_Index. Code paths are audit references; concise derived documents supply the needed implementation content without copying the full source tree. Editorial cross-references are distinct from work-package scheduling: source-based packages may proceed independently, and final assembly waits for reviewed outputs. Missing primary evidence blocks final claims, not supported partial drafting.

Still cannot responsibly complete from report alone: official rubric/AI-policy validation; confirmed student IDs and individual reviews; submitted Assignment2 design comparison; quantitative>=5external-user study/results; representative normal-user monitoring/retest; current v10 screenshots/raw QA; final poster/landing and live release/tag/CI/deployment confirmation. These are explicit gaps in Plan and Assignment checklist, not silently completed deliverables. The small audit7 sample is not participant analytics. Owner-reported v10 Redmi pass is not an independent study.

## Execution boundary

No final report prose/LaTeX content written, no app source or CI modification, no new product features/dependencies/build/device operations, no Git checkout/merge/push/fetch or live PR/CI query. Historical app results were not rerun. Plan.md/Source_Index.md are complete preparation artifacts, with pending human evidence clearly named. Re-run this validator after adding reviewed sources; do not rerun collection blindly over later human edits.
