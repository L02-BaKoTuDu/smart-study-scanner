# Phase 4 — M4 Ordered Batch Import

Shared execution/DoD: [WORKFLOW](WORKFLOW.md). Shared checks: [VERIFICATION](VERIFICATION.md).
Status and authorization: [PROGRESS](PROGRESS.md). Do not reload unrelated phases.

## Original requirements and dependency edges

| Original ID | Requirements | Original prerequisites (retained) | Spec sections |
| --- | --- | --- | --- |
| PR-15 | F1.4/F1.5, FLOW-03; batch Preview/Zoom reuse; H-SCOPE. | PR-13, PR-14. | A§9/10/12.3/13/18. |

## M4 scope and dependencies

Depends on M3, retaining original PR-15 → PR-13/14. Future branch:
mobile/m4-batch-import. Batch inclusion is retained by this request, not silently
removed or reopened for routine approval. Read F1.4/F1.5/FLOW-03 and A§9/10/12.3/13/18.

### Implementation tasks

1. Multi-select into private staged drafts; show and explicitly confirm final order,
   remove items, set base title/subject, reuse metadata/Preview/Zoom. Do not assume
   a picker guarantees selection order; preserve a deterministic confirmed order.
2. Persist a batch manifest with stable per-item document IDs, numbering, status
   and recovery inputs before execution. Reuse common Save and per-image OCR work;
   one image is one document, never a PDF/multipage/shared OCR result.
3. Bound staging/copy/worker concurrency, per-item progress/failure and image leases.
   Keep partial successes; retry unsaved items with the same identities. Reconcile
   receipts after interruption/unknown commit; a deleted item never resurrects.
4. Cancel/storage-full/new-process restart preserve committed items and safely
   clean only owned unsaved drafts. Correct subject/count/origin context persists.
5. Reuse Save monitoring per newly committed item/conclusive execution failure;
   no batch summary event or receipt replay double counts. No new instrumentation
   in UI loops or OCR result sharing. Placeholder/Fake isolation remains.

### Skills / required verification

Affected Domain/Data/Presentation + layered-testing; Figma batch review/progress
and RNTL interactions. No new architecture or job framework. Real SQLite manifest/
receipt/restart/GC tests, file lease/fault doubles explicitly labelled; remove/
order/numbering/retry/cancel/fail-after-one-commit/no-duplicate tests; FakeTelemetry
dedup/source/failure checks. API34 EMU-020 through actual picker/review/Save/Preview,
force-stop/reopen, partial retry and per-image OCR states in test composition.
Reuse EMU-018/019 only for affected races/context; shared full gate and B2/B1 policy.

Next: M5. Real OCR quality never blocks Batch application development.

## Acceptance register

The following original criterion text is retained. Checkboxes are not fresh test
results; PROGRESS records actual outcomes. External/production-only criteria stay
pending until their named owner supplies evidence. Workflow/engine ownership
exceptions are explicit in WORKFLOW and ocr-handoff, never inferred as passes.

### PR-15 acceptance criteria

- [ ] AC-15.1: Each retained selected image becomes one document with stable order/title/identity and its own OCR state.
- [ ] AC-15.2: Partial failures preserve saved items and retry only unsaved items without duplication/resurrection.
- [ ] AC-15.3: Restart/cancel/storage-full behavior and batch Preview/Subject context are verified on API34.
- [ ] AC-15.4: Batch counting is exclusively per newly committed document/conclusive execution failure, with no receipt-replay or batch-summary double count.
