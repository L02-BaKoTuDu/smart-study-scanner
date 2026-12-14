# Phase 2 — M2 OCR lifecycle and Search

Shared execution/DoD: [WORKFLOW](WORKFLOW.md). Shared checks: [VERIFICATION](VERIFICATION.md).
Status and authorization: [PROGRESS](PROGRESS.md). Do not reload unrelated phases.

## Original requirements and dependency edges

| Original ID | Requirements | Original prerequisites (retained) | Spec sections |
| --- | --- | --- | --- |
| PR-11 | F2.1/F2.2, US-03; FLOW-09; A§11 lifecycle/recovery. | PR-09. | A§6/8/9/10/11/12.4/12.5/13. |
| PR-12 | F3.1/F3.2/F3.3, US-04; FLOW-05/06 and Gate D completion. | PR-11. | A§10.4/12.6/13/18/19. |

## M2 scope and dependencies

Depends on M1. Future branch: mobile/m2-ocr-search. Reuse existing OcrEngine,
ProcessOcr/Fake, schema, common Save, public Library ownership and native FTS.
Real-engine delivery is not a prerequisite. Reconcile H-SEARCH exact semantics
against approved inputs before Search acceptance; lifecycle work is independent.

### Implementation tasks

1. Implement Library-owned OcrWorkPort claims/CAS results/failures/index writes,
   foreground single worker, attempt/image revisions and process owner. Atomic
   state+current OCR projection; never keep a SQL transaction across recognition.
2. Add explicit retry and bounded new-process recovery; dispose/cancel safely,
   reject stale/deleted/image-replaced callbacks and duplicate claims. A placeholder
   attempt persists Unavailable failure; no fabricated no_text/completed state or
   automatic busy retry loop. Save and original image remain usable.
3. Bind Placeholder in normal composition, controlled Fake only in the isolated
   labelled .test app. Exercise real UI/storage/worker with Fake success/empty/
   failure/delay/throw/retry/restart. No fake fixture text in normal builds.
4. Implement global/scoped Search using bound literal AND token-prefix FTS,
   approved case/diacritic/đ folding, newest-first/effective-date/ID ordering,
   unique current-document hits, title fallback for pending/failed/no-text docs,
   bounded paging, safe Unicode snippets/highlights. Preserve global vs Subject
   origin and independent keyword/date/subject Apply/Cancel/Clear semantics.
5. Add accepted attempt/applied-terminal/accepted-retry monitoring outside Domain;
   monotonic engine-through-commit durations. New bounded engine enum placeholder
   must be explicit in application schema/validator/tests and documented alongside
   monitoring; never label it mlkit_latin or fake. Keep placeholder/test datasets
   out of production real-OCR metrics; remote gate stays fail-closed until M5.
6. Emit search.performed only for current accepted completed nonempty initial
   query, including zero hits. Exclude stale/cancelled/errored/automatic/page/
   refresh work and never transmit query text, dates, subjects, IDs or snippets.

### Skills and specification sections

A§6/8–11/12.4–12.6/13/18–20; Features F2/F3/FLOW-05/06/09; monitoring §§3/4.2/4.3.
Domain/Data/Presentation + layered-testing; RNTL for state interactions; Figma for
Search/filter/status frames. Performance guidance only for measured query work.
No native OCR/model selection skill or implementation.

### Required tests and verification

- Atomic claims/status/text/index with real SQLite; double retry/worker, lease
  disposal, claim/recovery bounds, cancel vs error, stale attempt/image/deletion,
  crash/reopen and callback rejection. Fake controls use no arbitrary sleeps.
- Literal quoting/operators/punctuation/multiple prefixes, accents/đ, duplicate
  title+OCR hits, title-only fallback, local inclusive date/DST boundaries,
  sort/page/filter independent clears, latest-response wins, stable origin.
- Exact OCR/Search event names/enum/monotonic duration/count/retry exclusions,
  failure isolation, Fake-only remote exclusion and placeholder no-success guard.
- API34 EMU-013/014/015/016 with real app UI/SQLite/FTS/private images. Full Gate D
  requires Save → Fake text → persisted projection → Search → same Preview,
  empty/failure/Retry and new-process reopen. Placeholder normal path separately
  proves unavailable + metadata retrieval; it is not real recognition evidence.
- Measure native query latency with declared fixture/device/warm/cold samples;
  query target is not proof of improved human retrieval. Shared full gate; B2
  unless an actual native fingerprint change requires B1.

Next: M3 after successful local review/merge. Real OCR ACs remain external.

## Acceptance register

The following original criterion text is retained. Checkboxes are not fresh test
results; PROGRESS records actual outcomes. External/production-only criteria stay
pending until their named owner supplies evidence. Workflow/engine ownership
exceptions are explicit in WORKFLOW and ocr-handoff, never inferred as passes.

### PR-11 acceptance criteria

- [ ] AC-11.1: Committed documents remain usable regardless of recognition outcome or navigation.
- [ ] AC-11.2: Guarded status/text/index persistence and bounded interrupted recovery work with Fake on API34.
- [ ] AC-11.3: Duplicate Retry and stale callbacks cannot create duplicate work or overwrite a newer image.
- [ ] AC-11.4: OCR event names/fields/counts/timing follow accepted lifecycle transitions, with no false failure or duplicate terminal/retry events and no Domain SDK/telemetry dependency.

### PR-12 acceptance criteria

- [ ] AC-12.1: Title/current OCR search is offline, unique per document and includes failed/no-text metadata matches.
- [ ] AC-12.2: Global/scoped/date filtering and independent Clear behavior match approved requirements.
- [ ] AC-12.3: Gate D complete deterministic workflow passes on API34 and performance results are measured/disclosed.
- [ ] AC-12.4: One fixed search.performed event represents a current accepted completed nonempty initial query; cancelled/superseded/errored/automatic queries and raw private criteria are excluded.
