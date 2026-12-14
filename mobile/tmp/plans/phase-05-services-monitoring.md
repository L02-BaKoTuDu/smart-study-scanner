# Phase 5 — M5 Backend Catalog and Sentry Monitoring

Shared execution/DoD: [WORKFLOW](WORKFLOW.md). Shared checks: [VERIFICATION](VERIFICATION.md).
Status and authorization: [PROGRESS](PROGRESS.md). Do not reload unrelated phases.

## Original requirements and dependency edges

| Original ID | Requirements | Original prerequisites (retained) | Spec sections |
| --- | --- | --- | --- |
| PR-17 | Assignment 3 backend integration; F4 subject import addition approved by H-CATALOG. | PR-08. | A§12.9/14/20. |
| PR-18 | Assignment 3 §4.3 approved interaction/reliability evaluation; monitoring.md MON-SDK-QUERY/PRIVACY; H-MONITOR scope resolved; actual SDK/account evidence still required. | PR-15, PR-16, PR-17. | A§15.3/20. |

## M5 scope and dependencies

Future branch: mobile/m5-catalog-monitoring. Catalog implementation needs only M0;
the consolidated milestone follows M4 so all owned feature events can be verified.
Original PR-18 dependencies PR-15/17 are local; PR-16's REAL OCR delivery/metric
evidence is explicitly retained for E-OCR/M7. Do not block independent non-OCR
application monitoring on engine delivery or mark those deferred OCR checks passed.

### Implementation tasks

1. Read actual backend route/API schema and live deployment for GET /api/subjects;
   validate/map bounded DTOs and pagination into Catalog Domain. Confirm H-CATALOG
   suitability/UX only if still genuinely unresolved. No invented /catalog API,
   write credentials, Auth, upload, remote Search or Sync implementation.
2. Review/select samples, import through a Library-owned public transactional
   operation with local UUID/provenance and normalized-name conflict handling.
   Persist idempotently, retain local edits and counts; Catalog must not directly
   mutate Library tables. Imported subjects remain usable offline after restart.
3. Bound HTTP timeouts/cancellation and show distinct loading/empty/error/stale/
   offline/retry states. Failure cannot mutate good local data or gate Save,
   OCR lifecycle, Search or Preview. Emit only accepted new local import/conclusive
   import failure events; GET load/no-change/duplicate replay is not an import count.
4. Reuse existing Sentry SDK/typed port/Noop/Fake and narrow JS manual Logs. Audit
   actual final JS/native envelopes (not just beforeSendLog mocks), SDK-added scope/
   trace/device/user/IP metadata and account settings before enabling collection.
   Keep no-DSN/disabled/Fake/automated modes fail-closed; no automatic console/tap/
   native logs, sessions, Replay, profiling or persistent event queue.
5. Demonstrate real received Save/Search/Catalog success and genuine controlled
   technical failure signals, exact names/bounded numeric attributes, duplicate/
   exclusion semantics and environment/release isolation. Verify count/avg/P50/P95,
   rate numerator/denominator reconciliation or supported complete report export;
   document offline/drops/late arrivals/quota/sampling/retention/query limits.
6. Keep controlled pre-integration/placeholder data separate from production
   evaluation. Never transmit Fake. Do not label placeholder Unavailable as real
   engine failure/accuracy; native OCR success/no_text and production engine metrics
   remain E-OCR/M7 acceptance. No synthetic logs in participant-evaluation results.

### Skills / specification sections

A§6/12.9/14/15.3/20; actual API route/docs; monitoring §§2–12 (only relevant
sections while implementing, complete wire/query gate at verification). Domain/
Data/Presentation + layered-testing; Expo data-fetching for actual transport;
Figma for Catalog UI, RNTL for its states. Sentry tooling skill only when using
that service. Backend/Sentry functionality access is allowed; Git/GitHub delivery
remains prohibited. Do not reinstall Sentry or enable products to fill dashboards.

### Required tests / native evidence

- DTO malformed/timeout/network/status/pagination and import duplicate/provenance/
  concurrent edits/rollback with explicit controlled transports and real SQLite.
- Actual reviewed live GET → selected local import → restart offline; separate
  stubbed server/error fixtures. API34 EMU-022/023; no backend changes to fake success.
- Full feature FakeTelemetry regressions (MON-FOUNDATION/SAVE/OCR/SEARCH/CATALOG/
  NOOP/ISOLATION/PRIVACY) with no real network; actual account/envelope/query proof
  separately via EMU-024, including transport failure isolation. Its real-OCR step
  and production dataset portion stay Pending until M7, not satisfied by Fake.
- Shared full gate. Missing live access/account/privacy evidence is a genuine
  blocker for the affected mandatory gate, not permission to silently enable or
  invent delivery. Continue independent authorized work without merging failed
  mandatory M5 checks. Remote CI and human review remain Pending, not polled.

Next: M6 after local M5 gates; M7 later completes all retained production-specific ACs.

## Acceptance register

The following original criterion text is retained. Checkboxes are not fresh test
results; PROGRESS records actual outcomes. External/production-only criteria stay
pending until their named owner supplies evidence. Workflow/engine ownership
exceptions are explicit in WORKFLOW and ocr-handoff, never inferred as passes.

### PR-17 acceptance criteria

- [ ] AC-17.1: The real reviewed GET contract supplies selectable validated sample subjects without credentials.
- [ ] AC-17.2: Selected imports persist locally/idempotently with derived local counts and preserved local edits.
- [ ] AC-17.3: Offline/server/timeout/invalid-response failures do not break Gallery/Save/OCR/Search/Preview.
- [ ] AC-17.4: Approved optional Catalog events reflect new local imports/conclusive local failures without names/IDs or duplicate/no-change/GET-load counts.

### PR-18 acceptance criteria

- [ ] AC-18.1: Actual Sentry receives approved successful user-operation and technical-failure signals in a controlled API34 verification environment; error issues alone do not satisfy interaction evidence.
- [ ] AC-18.2: Actual payload/metadata and environment/release/Fake/test isolation meet monitoring.md; business operations remain unaffected by monitoring failure/offline state.
- [ ] AC-18.3: Dashboard or supported query/report aggregates are reconciled to received counts and numeric samples, with denominators, quota/sampling/retention/delivery limitations documented.
- [ ] AC-18.4: All instrumented-feature FakeTelemetry regressions pass without real network, and candidate-vs-final evidence plus unconfigured crash-free sessions are labelled honestly.
