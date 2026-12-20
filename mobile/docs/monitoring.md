# Application Monitoring and Product Evaluation

**Implementation checkpoint, 2026-12-19:** the historical planning observations
below describe the original review, not the current checkout. Locked RN SDK
8.28.1 / core 10.75.2 and controlled API34 Save/Search/Catalog receipt, final-wire
privacy and full JSONL reconciliation are verified in
[M5 verification](m5-catalog-monitoring-verification.md). Normal app readiness
flags remain closed pending its actual release-path audit; real OCR and participant
data are not covered. Relay requires trace_id: final reconstruction replaces the
SDK trace with the fixed protocol sentinel 00000000000000000000000000000001,
which identifies no user/document/session and must never be used for correlation.
No new business event or event attribute is approved by this compatibility field.

**Original planning status (historical):** approved narrow monitoring scope; proposed implementation, not yet implemented at that review.
Assignment 3 §4.3 requirements were supplied by the team on 2026-12-12. This resolves
H-MONITOR's product/architecture decision. SDK resolution, account capabilities,
delivery, queries, privacy and participant evaluation remain **Not Run / unverified**.
This document is the monitoring source of truth; [architecture](architecture.md)
defines module boundaries and [plan](../tmp/plan.md) assigns implementation PRs.
No SDK initialization changes, events, dashboards or participant tests occur in
this documentation task. Significant documentation authorship: OpenAI Codex, L3;
student review and implementation approval remain pending.

## 1. Objectives and evidence requirements

Assignment 3 §4.3 (10 points) requires a suitable tool, a meaningful user-interaction
aspect, a technical-reliability aspect, relevance, actual-results interpretation
and collection limitations. Sentry installation, screenshots or errors alone do
not meet this requirement. §4.2 requires **at least five actual participants outside
the development team**. Wiki's 5–10 participants remains a recruitment target;
five eligible external participants is the minimum, not optional.

Evaluate whether students use durable saving/search/retry, whether those operations
finish reliably, and whether OCR/query delays make retrieval difficult. Logs and
documented observations supplement those signals. Usage counts are not unique
users, satisfaction, task success, OCR accuracy or causal evidence of improvement.
Preserve the independent >=30-image OCR accuracy benchmark and paired retrieval/
SUS study in architecture/plan.

## 2. Inspection and transport decision

### 2.1. Actual repository state

- package.json declares `@sentry/react-native ~8.28.0`. There is **no mobile lockfile,
  node_modules or resolved package**. A resolved SDK version cannot be verified
  without the future authorized dependency work. Do not label 8.28.0 installed.
- Existing index.ts conditionally initializes/wraps Sentry when a public DSN is
  present, with automatic sessions, performance/user-interaction tracing, failed
  request capture, logs and breadcrumbs disabled; attachments are off. Its JS
  beforeSend removes user/request/extra/breadcrumbs. Metro/plugin already exist.
- This is not proof of native payload scrubbing or account feature entitlement.
  No connected Sentry connector is available. A read-only CLI project-view probe
  from mobile failed with **Not authenticated** and an **EPERM** opening/creating
  its user-level .config/sentry/cli.db location. No account query result/dashboard
  validation was obtained; historical authentication is not current project access.
  The host sentry-cli skill was consulted; no login/configuration repair or account
  mutation was attempted. A maintainer must restore normal-host access before PR-18.
- Official [8.28.0 release](https://github.com/getsentry/sentry-react-native/releases/tag/8.28.0)
  exists and advises 8.28.1 for a Cocoa certificate update. The upstream
  [SDK version table](https://github.com/getsentry/sentry-react-native/blob/main/SDK-VERSIONS.md)
  maps 8.28.0 to JS 10.75.2. Neither establishes this project's resolved patch.
  PR-01 records the actual compatible lock, JS/native versions and package exports;
  no upgrade/install is performed here.

### 2.2. Proposed smallest transport: manual Structured Logs

**Conditional selection:** one structured log per approved application event,
fixed message equal to the event name, primitive numeric/enum attributes, using
the existing SDK's manual logger. Success/started/retry/query logs use info; approved
terminal failure logs use warn. A warning log is not captureException/error issue.
Separate safe ErrorReporter/native crash reporting remains for genuine exceptions.

Official [React Native Logs](https://docs.sentry.io/platforms/react-native/logs/)
documents logger methods, attributes and beforeSendLog; it warns that logs can
be lost around crashes. This supports the proposal, not proof for the unresolved
local SDK. [Explore](https://docs.sentry.io/product/explore/) describes count/
average/percentile aggregation and saved queries. [Widget Builder](https://docs.sentry.io/product/dashboards/widget-builder/)
supports log widgets. Account access and numeric-field query execution must still
be demonstrated in PR-07/18 before using this transport for participant evaluation.

| Alternative | Assessment |
| --- | --- |
| Manual structured logs | Recommended: same SDK, independently countable fixed events and numeric samples in one dataset; needs a narrow enableLogs change |
| Application Metrics counters/distributions | [Current RN Metrics docs](https://docs.sentry.io/platforms/react-native/metrics/) describe count/gauge/distribution APIs; not chosen because a second dataset/product gate is unnecessary for this small event study. No dual log+metric emission |
| Manual spans/transactions | Additional tracing/sampling/trace lifecycle not needed; preserve tracing off |
| captureMessage/captureException for routine success | Rejected: routine usage must not become error issues |
| Breadcrumbs alone | Rejected: contextual breadcrumbs are not independent event counts |
| New provider/backend/persistent event store | Out of scope |

### 2.3. Hard transport gates and minimal future SDK change

PR-01 captures the lockfile-resolved `npm ls @sentry/react-native @sentry/core`,
package exports/types and bundled native/JS versions. PR-07 checks that the resolved
SDK supports the selected logger/filter options with mocked tests. PR-18 validates
actual account delivery and queries. If unsupported, keep Noop and report a blocker;
do not silently use issue messages or introduce a provider. A same-SDK Metrics
fallback requires an explicit revised adapter/query decision and evidence first.

Only future PR-07 may narrowly enable manual JS logs in approved real/verification
environments, gated by DSN, consent/runtime configuration and privacy readiness.
Candidate options from [RN options](https://docs.sentry.io/platforms/react-native/configuration/options/):
`enableLogs: true`, `logsOrigin: "js"`, `enableAutoConsoleLogs: false`,
`beforeSendLog` with fail-closed validation. Verify actual types/behavior first.
Explicitly remove any resolved automatic console/native-log integrations. Keep all
existing unrelated privacy/tracing/Replay/profiling/breadcrumb settings off.
Never enable console capture just to collect these nine events.

The adapter uses explicit attributes, not interpolated messages, logger.fmt,
global scope attributes, user context or arbitrary objects. The filter validates
message, severity, required keys/enums/numeric types and configured environment/
release, then reconstructs the allowlist. Drop unknown events/attributes rather
than recursively trying to scrub arbitrary application data. Verify final wire
enrichment, not only the input callback (§9).

## 3. Approved catalog and bounded attribute contracts

All application event names below are fixed literals. Required fields cannot be
undefined, NaN, Infinity, negative durations/counts or free-form strings.

| Event | Exact event attributes | Owner / purpose |
| --- | --- | --- |
| document.saved | source: camera or gallery | Library application Save wrapper; adoption of durable saving |
| document.save_failed | error_code: SaveErrorCode | Same wrapper; terminal operational save failures |
| ocr.started | engine: Engine | OCR application attempt boundary; actual engine calls |
| ocr.completed | engine, duration_ms, outcome: recognized or no_text | OCR committed-result boundary; processing completion |
| ocr.failed | engine, duration_ms, error_code: OcrErrorCode | OCR committed genuine terminal failure |
| ocr.retried | No event attributes | OCR requestRetry boundary; accepted explicit retries |
| search.performed | duration_ms, result_count, scope: global or subject | Search application/model acceptance boundary |
| catalog.import_completed | imported_count | Remote Catalog accepted local import commit; useful online-to-offline integration uptake |
| catalog.import_failed | error_code: CatalogErrorCode | Remote Catalog accepted import's genuine terminal operational failure |

`duration_ms`: floating-point **milliseconds**, finite 0..86,400,000. This is a
validation ceiling, not a timeout policy. Drop an invalid sample/event, do not clip
a percentile silently. `result_count`: integer 0..2,147,483,647, the number of
documents returned in the **initial accepted result page**, not an invented exact
global total; zero means no matches for that initial query. Pagination/automatic
refresh is not another search event. `imported_count`: integer
1..2,147,483,647 newly created local subjects, not a remote subject identifier.
Counts describe one operation; no event sends per-subject details.

`Engine`: mlkit_latin or fake. The fake value exists **only in FakeTelemetry test
assertions**; SentryTelemetry rejects it, and Fake builds inject Fake/Noop for all
events, including Save/Search that have no engine field. Engine versions are in
the controlled release manifest, not arbitrary event attributes. Add a future
engine literal only through a reviewed contract/catalog change.

| Enum | Permitted categories; never original messages |
| --- | --- |
| SaveErrorCode | storage_full, storage_unavailable, database_unavailable, image_unreadable, write_conflict, unexpected |
| OcrErrorCode | engine_unavailable, unsupported_image, image_unreadable, recognition_failed, unexpected |
| CatalogErrorCode | storage_full, storage_unavailable, database_unavailable, write_conflict, unexpected |

An unavailable engine rejected **before** an actual attempt emits neither started
nor failed; engine_unavailable applies only if a real invocation terminates with
that failure and its failure state is committed. Expected validation/permission
denial/cancellation is UI behavior, not one of these technical failure events.
Network/timeout/invalid GET responses while loading catalog choices are not a
local import failure: handle them normally, and use the existing safe diagnostic
boundary if justified. Do not mislabel them as catalog.import_failed.

### 3.1. Optional events assessed

- **Include** catalog.import_completed/import_failed: one bounded pair complements
  the assignment's useful online workflow and verifies persistence, without a new
  funnel. Selection/load/cancel/same-import replay does not count as completed.
- **Defer** document.previewed: render/focus/zoom repeats are hard to interpret,
  and Save/Search plus observed retrieval tasks already supply interaction evidence.
- **Defer** subject.created: useful later, but adds little to the current evaluation.
- **Defer** batch.completed: per-document Save outcomes already account for partial
  batches; a summary would add ambiguous denominators and double-count risk.
- No events for taps, route changes, form values, keystrokes or arbitrary UI actions.
  PR-08/14 therefore add no subject/preview telemetry; PR-15 only verifies existing
  per-document counting.

### 3.2. Illustrative TypeScript contracts (proposed files only)

```typescript
type Engine = "mlkit_latin" | "fake";
type SaveErrorCode = "storage_full" | "storage_unavailable" |
  "database_unavailable" | "image_unreadable" | "write_conflict" | "unexpected";
type OcrErrorCode = "engine_unavailable" | "unsupported_image" |
  "image_unreadable" | "recognition_failed" | "unexpected";
type CatalogErrorCode = "storage_full" | "storage_unavailable" |
  "database_unavailable" | "write_conflict" | "unexpected";
type TelemetryEvent =
  | { name: "document.saved"; attributes: { source: "camera" | "gallery" } }
  | { name: "document.save_failed"; attributes: { error_code: SaveErrorCode } }
  | { name: "ocr.started"; attributes: { engine: Engine } }
  | { name: "ocr.completed"; attributes: {
      engine: Engine; duration_ms: number; outcome: "recognized" | "no_text" } }
  | { name: "ocr.failed"; attributes: {
      engine: Engine; duration_ms: number; error_code: OcrErrorCode } }
  | { name: "ocr.retried" }
  | { name: "search.performed"; attributes: {
      duration_ms: number; result_count: number; scope: "global" | "subject" } }
  | { name: "catalog.import_completed"; attributes: { imported_count: number } }
  | { name: "catalog.import_failed"; attributes: { error_code: CatalogErrorCode } };

interface Telemetry {
  emit(event: TelemetryEvent): void; // validated, best effort, never throws
}
interface MonotonicClock {
  nowMs(): number;
}
```

No arbitrary string/index-signature attributes, private IDs or error causes cross
this contract. Numeric ranges require runtime validation as TypeScript alone
cannot enforce them. Runtime configuration and SDK envelope metadata are separate
from event attributes. No Domain import of Telemetry/Sentry is needed.

## 4. Authoritative emission semantics

### 4.1. Document saving — PR-09/10/15

The common Library application wrapper observes the durable Save operation, not
button presses, screen mounts, batch-progress callbacks or a filesystem copy.
Use a narrow internal Save execution disposition: **created / receipt_replayed /
not_committed / unresolved**. Preserve the public save/getSaveOutcome API; expose
this disposition only to the module's application wrapper through its internal
operation result/commit acknowledgement. Do not infer newness from an earlier
get(id) check: concurrent saves make that unsafe.

- Emit document.saved once only for a newly committed document+image+metadata+
  pending OCR+title index+receipt after the authoritative acknowledgement. Read
  source from the committed record, not the current screen route.
- Receipt replay/reconciliation, reopen, metadata edits and catalog imports emit
  no saved event. A batch calls this same wrapper once per child, never emits a
  second saved event from Capture/batch/UI. Camera vs Gallery source is stable;
  batch Gallery children have source=gallery.
- Emit save_failed once for a valid accepted execution conclusively terminating
  without commit because of a mapped operational error. Validation rejects,
  cancellation and receipt replay are excluded.
- A failed acknowledgement with unknown commit outcome is **unresolved**, not
  immediately save_failed. Resolve via the existing receipt protocol. A later
  receipt replay does not emit a new success; an interrupted process may lose
  the success sample. Never trade local data integrity for metric completeness.
- A deliberate retry after a conclusive failed execution is another execution:
  it may add a failure or a new created success. Do not deduplicate all failures
  forever by document ID. Repeated callbacks within one execution emit at most once.

The observed Save rate therefore counts terminal execution outcomes, not all
button presses or a longitudinal success rate per document.

### 4.2. OCR — PR-11/16

Use the existing claim/owner/imageRevision/attemptId guards. A single narrow
application observer around ForegroundOcrRunner's injected engine/work ports
records process-local attempt state; no SDK or telemetry API enters ProcessOcr/
RetryOcr Domain code. The observer can see engine invocation and the work port's
applied/stale acknowledgement without duplicating OCR business rules.

1. Successful claim alone is not started. Immediately before the real
   engine.recognize invocation, take monotonic t0 and emit started once for that
   actual invocation. Image resolution/preprocessing and pending/claim queue time
   are outside this interval. An invocation that throws synchronously still counts.
2. Recognized/empty result is committed through finish. Only an **applied current
   transition** emits completed, with recognized for nonempty accepted text or
   no_text for accepted empty/whitespace text; both are valid completions.
3. For a genuine engine failure, fail must persist an applied current failed
   transition before failed is emitted. No-text, cancellation, supersession,
   stale attempt, deleted document or image-revision mismatch is not a failure.
4. Take t1 immediately after the accepted terminal commit acknowledgement.
   duration_ms=t1-t0 measures **engine call through durable outcome acknowledgement**,
   including result mapping/persistence, not queue time or pure model-inference
   latency. Apply the identical interval to completed and failed.
5. If terminal persistence fails, do not emit a terminal OCR event; preserve
   recovery state and the saved image. The storage diagnostic is separate.
   Recovery that requeues an interrupted old attempt, or stops repeated recovery
   for a poison image, emits no fabricated OCR completion/failure.
6. A valid explicit retry emits retried only after the failed/no_text -> pending
   transition is durably accepted. Preserve public requeue's Result<void> contract.
   The existing committed OcrStateChanged notification with reason=explicit_retry
   supplies that transition fact; unchanged/rejected calls publish no such fact.
   One application subscription, registered by composition, uses a bounded local
   revision guard against repeated callbacks. Missing notification means a lost
   telemetry sample, not a business retry. Repeated/concurrent taps, pending/
   processing/not-found rejects, mounts and recovery emit no retried event.
7. Each actual recovered engine invocation gets a new attempt and may emit its
   own started/terminal pair. No process can complete an old in-memory timer after
   termination; no duration is reconstructed from a persisted wall-clock timestamp.

Use the injected monotonic adapter backed by performance.now when supported and
verified on Hermes/native. Reuse the core clock file, adding an explicit monotonic
port rather than confusing epoch timestamps with intervals. If no trustworthy
monotonic source exists, block timing acceptance or document a reviewed fallback;
do not silently use Date.now or clamp negative results into misleading zeroes.
Forced-stop/background suspension may create started-only samples. Even without
loss, completed/failed can belong to starts outside the reporting window.

### 4.3. Search — PR-12

The Search application/model assigns a process-local intent token to the latest
normalized **nonempty user-initiated query/criteria revision** after the existing
debounce/submit acceptance. Changes from a rapid typing burst coalesce. Take t0
immediately before calling Library's initial search-page operation; t1 immediately
after query, row/snippet mapping and latest-intent acceptance, before React render.
The interval excludes debounce delay, typing, image rendering and later pagination.

Emit once only if that intent completes successfully and remains the current
accepted result. Cancelled, superseded, invalid, errored, empty-query browse,
pagination and change-feed/foreground refreshes emit no search.performed.
Do not attach to onChangeText or emit for every raw keystroke. Repeated identical
criteria without a new user intent do not count; an explicit later repeat can.
Use returned initial-page length for result_count and global/subject for scope;
no keyword, filter value, subject ID/name or snippet is sent. A user pausing while
typing can generate several accepted queries; counts describe executions, not
unique human search sessions. Verify this limitation against the actual UX.

### 4.4. Remote Catalog — PR-17

Emit completed only after an accepted selection creates at least one new subject/
origin mapping in the local import transaction. imported_count is the actual
new-row count. Existing rows, locally renamed subjects and idempotent reimports
do not generate additional completed events. Emit failed once for a valid selected
import conclusively failing before commit with a mapped operational code.
Cancel/no-selection/name-choice validation, initial GET failures and unresolved
commit acknowledgements do not emit a misleading terminal import event. Keep the
same per-execution duplicate guard and receipt/acknowledgement principles as Save.
These optional counts are import commits/failures, not catalog fetch reliability.

## 5. Ownership, composition and files

No analytics feature module, service locator, global mutable telemetry registry
or persistent analytics store. Proposed files follow architecture conventions:

```text
src/core/contracts/telemetry.ts                 event union and application port
src/core/contracts/clock.ts                     existing epoch + monotonic ports
src/core/infrastructure/monitoring/
  SentryTelemetry.ts                           fixed-message logger adapter
  NoopTelemetry.ts                             no SDK/network work
  validateTelemetryEvent.ts                    strict event/envelope allowlist
  SentryErrorReporter.ts                       existing separate safe diagnostics
test-support/monitoring/FakeTelemetry.ts         isolated recorded test events
src/features/library/application/withSaveTelemetry.ts
src/features/ocr/application/OcrTelemetryObserver.ts
src/features/search/application/acceptedSearchTelemetry.ts
src/features/remote-catalog/application/withImportTelemetry.ts
src/bootstrap/createInfrastructure.ts           one configured adapter/clock
src/bootstrap/createModules.ts                  explicit injection into wrappers
```

PR-07 creates only the foundation; each later feature adds its own small wrapper/
observer as delivered. Pure Domain has no dependency on the telemetry port or SDK.
Factories accept narrow application dependencies and expose the same public
feature API. Neutral internal commit/transition dispositions may be enriched where
needed to observe actual transitions; no telemetry row/flag on domain entities.

Choose Fake in automated/Fake-OCR compositions, Noop with absent DSN/disabled
consent/unapproved environment, and Sentry only for approved real-engine evaluation/
production or controlled real-SDK verification. Unknown build modes fail closed.
The root decides that policy **before Sentry initialization**, not only when
choosing a business-event adapter. An inherited DSN alone must not initialize a
JS/native client in automated/Fake/declined-monitoring modes. PR-07 verifies native
auto-initialization as well as the JS gate; Noop.emit alone cannot stop an already
initialized native SDK. A proposed immutable telemetryEnabled build/runtime input
defaults false until readiness is approved; it is public configuration, not a secret.
Adapter/configuration is immutable for its owned lifetime; recreating the graph
for a consent-mode change disposes subscriptions rather than mutating a global.
Sentry SDK itself remains initialized once at the app boundary, not per module.

emit is synchronous best-effort and never awaited by a business operation.
Catch adapter/validation/async SDK failures; never throw or turn a successful
commit into an error. No retry recursion or telemetry-about-telemetry events.
Guard SDK initialization/configuration errors at the root too: degrade monitoring
and record the verification blocker without making application startup depend on it.
Use bounded process-local guards tied to active executions/intents, release them
on completion/disposal; do not keep an unbounded ID set or deduplicate by title.
No subscriptions are created during React render. SDK buffering, if any, is
SDK-owned; this design adds no persistent queue/database or custom uploader.

## 6. Deduplication, offline and interrupted delivery

Business receipts/CAS guards ensure business correctness, not analytics delivery.
Use local execution tokens/claim identities only inside the observer. They are
never serialized to Sentry. Duplicate acknowledgements get no second emission.
A new process does not scan historical documents to backfill usage. Committed
change notifications can be wake-up hints but are not a reliable telemetry outbox.

An event can be lost between commit and emit, during SDK buffering, rate limiting,
network loss, process death or server ingestion. SDK/network retries can also
duplicate a sample. There is **no exactly-once delivery guarantee**, no reliable
cross-event/participant join and no total-order guarantee. Do not add an event
queue or persistence migration to fix this without separate approval.

Keep offline core workflows fully functional; telemetry must not wait for network,
flush or credentials. Explicit SDK flush may be attempted with a short timeout
only at a controlled verification/evaluation checkpoint, never after every Save/
Search/claim. A flush acknowledgement alone does not prove server ingestion.
PR-18 separately observes online/offline/restart behavior for the resolved SDK;
do not assume logs have the native crash envelope cache's delivery guarantees.
Late events may miss the chosen window/retention; report missingness honestly.

## 7. Environment, release and data-set isolation

| Runtime | Adapter / environment policy |
| --- | --- |
| Unit/integration/component tests and any FakeOcrEngine app | FakeTelemetry or Noop only; Sentry not initialized, even if a DSN is accidentally inherited |
| CI and ordinary development | Noop by default, no DSN requirement or real event transmission |
| Authorized synthetic real-SDK API34 verification | Dedicated verification project if available, otherwise strictly environment=monitoring-verification and controlled release/time window; only real engine for transmitted OCR samples |
| Actual external-participant evaluation | Real production OCR, environment=evaluation, consented study and exact candidate release/dist/time window; no synthetic failures mixed into this data |
| Final production | environment=production, verified native release/dist, approved collection/privacy configuration; no debug/test controls |

Environment/release/SDK-version/protocol timestamp and mandatory per-envelope
random transport IDs are SDK metadata, not feature attributes. No stable user,
participant, installation, device ID, document ID or request correlation key is
allowed. Verify whether generated trace/session/context fields can be removed;
a required SDK field that identifies a person/installation is a privacy blocker,
not an automatic exception. Do not use setUser or a shared mutable scope to carry
study participation.

Use SDK native package/version/build detection consistently; inspect actual
wire release/dist and record source SHA/APK SHA/build/model in the study manifest.
Do not guess release field strings or change them independently of source-map
configuration. [Release documentation](https://docs.sentry.io/platforms/react-native/configuration/releases/)
explains release/dist association; PR-18 validates the actual representation.

An evaluation-configured APK and final production APK can have the same source
but different hashes/environment. Record that distinction, never relabel candidate
data as exact final-binary evidence. PR-21 still verifies the final binary/config
on API34/API33 and separates its synthetic smoke window from production reports.

## 8. Metrics, formulas and interpretation

All metrics use the **same project + environment + exact release + fixed
UTC event-time window [start,end)**, excluding monitoring-verification/development/
CI/Fake traffic. Inspect actual SDK attribute mapping (often sentry.environment/
sentry.release) and UI aliases in PR-18. OCR metrics additionally filter
engine=mlkit_latin. Wait for ingestion settling and document late arrivals.
Record dist/build in the evidence manifest and filter on it when supported. Do
not invent a Logs dist column: if the native release does not distinguish builds,
isolate one build per project/environment/window or obtain a reviewed bounded
build-metadata extension before evaluation. Mixed-build aggregates are invalid.
All denominators of zero produce **N/A**, never 0%/100%. Display count denominators
beside rates; never sum percentages or average time-bucket percentiles.

Notation: S=document.saved, Fs=document.save_failed, Q=search.performed,
Q0=search.performed with result_count=0, A=ocr.started, C=ocr.completed,
F=ocr.failed, N=ocr.completed with outcome=no_text, R=ocr.retried. These are
**received log counts**, not proven exhaustive operation counts.

| Metric | Source / numerator | Denominator / formula | Unit; relevance and limitations |
| --- | --- | --- | --- |
| Document save count | S | None; count(S) | Saves newly durably created, by camera/gallery; not unique participants, taps or receipt replays |
| Search usage count | Q | None; count(Q), split scope | Accepted completed initial queries; usage, not successful human retrieval or every keystroke |
| Search no-result rate | Q0 | 100*Q0/Q | Percent of observed successful accepted queries returning an empty initial page; errors/cancelled queries excluded |
| OCR retry count | R | None; count(R) | Explicit accepted retry transitions, not repeated taps or recovery starts; dissatisfaction is not implied automatically |
| Document save success rate | S | 100*S/(S+Fs) | Observed terminal Save execution rate; retries, unresolved acknowledgements/loss and absent start event limit interpretation |
| OCR attempt count | A | None; count(A) | Actual engine calls, including recovered/retried attempts, not documents |
| OCR completion rate | C | 100*C/A | Observed completion/start ratio; includes recognized and no_text; interrupted/stale/cancelled/lost terminals may leave a gap |
| OCR failure rate | F | 100*F/A | Genuine persisted terminal failures per observed start; no-text/cancellation/deletion are not failures |
| OCR no-text rate | N | 100*N/A | Attempts ending with no_text per observed start; optionally also report N/C as separately labelled share of completions |
| OCR duration average/median/P95 | Valid duration_ms in C and F | sum(d)/n, P50(d), P95(d); n=count(valid terminal samples) | Milliseconds, engine-through-commit interval; stratify recognized/no_text/failure and report n; excludes interrupted/stale/unpersisted work |
| Search query duration | Valid duration_ms in Q | Average, P50, P95 with n | Milliseconds, initial query/mapping/acceptance, not typing/debounce/preview time |
| Application crashes | Actual unhandled JS/native crash events in Errors, separately from Logs | Count actual unhandled/crash occurrences, not issue groups or warn logs | Technical stability; native/JS duplicate reporting and delivery need verification; no crash event is not proof of zero crashes |
| Crash-free sessions | Release Health only if separately enabled and verified | 100*(received sessions - crashed sessions)/received sessions | **Not configured / N/A** under current preserved autoSessionTracking=false. Do not claim 100%; manual observed test-session counts must be labelled observational |

No-text is completion without recognized text, not an engine exception. Completion
rate is **not OCR recognition accuracy**. OCR/search duration is not user time-to-find.
No identifiers are available to join starts and terminals into reliable attempt
cohorts. Across window boundaries or delayed ingestion C+F can exceed A; do not
clamp or present that as a valid probability. Expand/settle the window or label the
ratio insufficiently comparable and explain it. Even a plausible ratio is an
observed aggregate proxy, not exactly-once or per-user reliability.

Crash-free session collection remains off to preserve minimal metadata/privacy.
Do not silently enable Release Health/session tracking. If later required, review
SDK/session identifiers, account support and privacy separately, then amend this
specification. Core Save/OCR/query metrics already satisfy technical reliability.

## 9. Privacy and transport audit

Never transmit images, OCR text, titles, search terms, subject names, local paths,
document identifiers, personal identifiers, tokens, credentials, bodies or unsafe
original causes. Copy only allowlisted fields; never spread operation inputs/results
or attach a raw exception to captureException. No logger interpolation/template
parameters with private values. No public fixture content in real evaluation logs
merely because it looks harmless: the schema still forbids it.

Test both manually constructed attributes and the **final SDK/native wire envelope**:
scope/user fields, trace linkage, device/installation identifiers, automatic
console/native/network breadcrumbs, request URLs/query strings, attachments,
stack messages/file names and source-context snippets. SDK hooks are distinct:
beforeSend does not replace beforeSendLog/native/server filtering. Logs filters
must reject every unapproved manual/automatic log; strip nonrequired metadata and
never rely on sendDefaultPii=false as the complete policy.

[Sentry data-collected documentation](https://docs.sentry.io/platforms/react-native/data-management/data-collected/)
describes automatic metadata and server IP inference. Configure and verify
project/server-side IP storage/geolocation/sensitive-field scrubbing; remove
unnecessary stable identifiers and payload fields. The network service necessarily
sees a connection source address: do not promise zero network visibility. Account
IP retention/scrubbing cannot be assumed from current JS config. If mandatory
metadata cannot meet this policy, keep remote telemetry disabled until resolved.
Keep sanitized safe crash diagnostics separate and verify native exceptions too.

Deterministic malicious/sentinel values must remain in mocked/local tests; never
send them to Sentry to test whether server scrubbing works. Real SDK inspection
uses content-free fixtures and local capture of safe envelopes. Keep consent/
recruitment records and anonymous observation sheets in approved restricted team
storage outside the repository/Sentry. No participant ID is added to telemetry.
Disclose that anonymous aggregates cannot reliably be linked back to one person
for individual deletion; use the approved retention/window deletion policy
without promising person-specific traceability.

## 10. Dashboard and query validation requirements

PR-18 configures a dashboard **or equivalent supported saved-query/report views**
in the actual account. Do not assume dashboard permissions, formulas, retention,
numeric-field typing or automatic rollups. Minimum panels/views:

1. Save count by source, Fs by error_code, and S/(S+Fs), displaying both counts.
2. Search count by scope, Q0/Q with Q0 and Q, and duration avg/P50/P95 with sample n.
3. A/C/F/N/R counts, OCR engine/outcome split, completion/failure/no-text ratios,
   and terminal duration avg/P50/P95 with n.
4. Unhandled/crash events and inspected native/JS classification; crash-free sessions
   explicitly Not configured unless a separately approved verified release-health path exists.
5. Optional Catalog commit/failure counts and imported_count totals, clearly separate
   from API-load errors and per-document Save metrics.
6. Environment/release/time window and ingestion/quota/sampling limitations visible
   in dashboard text or accompanying report.

Validate fixed-name matching, e.g. `message:"document.saved"`,
`message:"search.performed" result_count:0`, and supported numeric aggregations
`count()`, `avg(duration_ms)`, `p50(duration_ms)`, `p95(duration_ms)`.
Confirm exact-message matching versus tokenized search with actual returned rows;
use the account's supported exact/anchored filter if necessary. Verify SDK numeric
attributes are actually numbers, and environment/release filters cannot admit
verification traffic. The [Explore timeseries API](https://docs.sentry.io/api/explore/query-explore-events-in-timeseries-format/)
documents logs dataset and aggregate functions; it is supporting reference, not
permission to put a Sentry API token in the app or create another backend.
Include both info and warn levels in event metrics; an error-only default view
must not erase successful interactions. Compare received SDK timestamps with the
device/UTC study interval before trusting time-window filters. Do not substitute
an SDK generic failure_rate aggregate or issue-group count for these event formulas.

Where the account cannot express a ratio in one widget, save the two count queries
with identical filters and compute the documented ratio in a reproducible report.
If percentile queries are unavailable, use a complete, safely exported duration
sample within actual query/export limits; record sort/rank convention
(nearest-rank Pk=x[ceil(k*n/100)] for report calculations), window, n and truncation.
Never compute P95 from a capped first-page export and call it population P95.
If neither supported aggregation nor complete export works, that metric is
Blocked; obtain a reviewed same-SDK alternative before evaluation, not mock data.
Use UI where available; read-only API tokens, if needed by a maintainer, stay off
the APK/CI/repository. Record actual query/view URLs and validated numeric results
during implementation, not in this task.

## 11. Quota, sampling, retention and cost

Read the live [Sentry pricing guide](https://docs.sentry.io/pricing.md) and actual
organization Subscription/Stats settings at implementation. No paid service,
subscription change or PAYG activation is authorized by this plan. Record actual
Logs availability/remaining allowance, account access, query window, storage
retention, export limits, server sampling/rate limits and data residency/deletion
policy; these vary and are **unverified** for this account.

Estimate expected emitted volume from the planned tasks:
E=S+Fs+A+C+F+R+Q+catalog_completed+catalog_failed; measure safe bytes/event in PR-18.
This is a planning equation, not actual counts. Keep event catalog small, no
automatic logs and no repeated builds/service calls to generate “more data.”

For the small evaluation, target no intentional application sampling (100% of
eligible approved events); verify the SDK/server rules. Error sampleRate or trace
sampling settings must not be assumed to control Logs. Independent event sampling
or selective offline loss biases starts/terminals and success/failure ratios.
Report known drops, accepted/filtered counts and actual sample policy; do not
scale counts by an invented factor. Respect the account budget; pause telemetry/
evaluation and report the gap if quotas prevent sufficient evidence. No custom
persistent event queue/retry service is added.

Collect and preserve approved redacted query/aggregate evidence before the actual
query window expires. Query availability is not the same as storage retention.
No promise of indefinite access, complete offline replay, event uniqueness or
free capacity is made. Do not use dashboard screenshots without interpretation.

## 12. Deterministic and native verification

PR-07 foundation uses FakeTelemetry, Noop and mocked SDK transport. Each feature
PR adds deterministic tests at its own boundary. No automated test initializes a
real Sentry client or sends network traffic.

| Test ID | Required assertions / owner |
| --- | --- |
| MON-FOUNDATION | Exact event union/required attributes; unknown keys, invalid enum/range, unsafe objects and wrong severity rejected; no global lookup; PR-07 |
| MON-NOOP | Absent DSN/disabled/unknown mode yields Noop; inherited DSN cannot initialize SDK in automated/Fake builds; PR-07 |
| MON-ISOLATION | emit/validation/SDK throws or rejects without changing Save/OCR/query/navigation; no recursive diagnostic loop; PR-07 and each feature |
| MON-SAVE | No success before commit; one created result; no receipt-replay event; ambiguous acknowledgement not failure; valid error once; Camera/Gallery/batch source; PR-09/10/15 |
| MON-OCR | Fake engine success/empty/failure/delay; start at actual call; terminal only after applied commit; retry accepted once; stale/deleted/cancelled/DB-failed/repeated ack/recovery exclusions; monotonic fake timing; PR-11/16 |
| MON-SEARCH | One latest accepted successful initial query, correct page length/scope/duration; no raw keys, keystrokes, empty browse, cancelled/superseded/error/refresh/pagination event; PR-12 |
| MON-CATALOG | Actual created count after local import commit; replay/no-change/validation/cancel/GET failure excluded; terminal error once; PR-17 |
| MON-PRIVACY | Sentinel titles/OCR/URIs/IDs/keywords/tokens/causes/bodies remain absent from mocked final payloads; automatic metadata rejected; PR-07 and feature PRs |
| MON-SDK-QUERY | Authorized actual API34 success and failure receipt; schema/envelope inspection; numeric aggregation/filters/count reconciliation; no fake data; PR-18 |
| MON-EVALUATION | >=5 external participants, exact release/window/tasks/counts/denominators, interpretation and limitations, separated synthetic data; PR-19 |
| MON-RELEASE | Final production adapter/engine/release/privacy/test exclusion; exact artifact smoke does not contaminate evaluation; PR-21 |

Native EMU-024 in plan.md exercises actual SDK success/failure and accepted/dedup
exclusions on the existing API34 emulator. Recheck device/API/boot and install only
in future authorized verification sessions. Controlled expected sequence and actual
received counts must be recorded separately; “expected” is not a dashboard result.
Show persistence/query success with absent DSN, SDK transport failure/offline mode,
and restored connectivity without promising resend. Record actual crash/error
classification separately. No artificial crash/failure in participant traffic.

## 13. Actual participant evaluation — PR-19

**Not Run.** The following is an executable study procedure, not evidence of results.

1. Recruit at least five **non-team** participants (target 5–10), obtain informed
   consent for observation and limited anonymous operation telemetry, and provide
   a no-telemetry option without breaking app functionality. Count actual eligible
   participants and disclosure/consent exclusions manually, not using SDK IDs.
   A declined telemetry session may supply consented observation data, but cannot
   be presented as remotely collected usage.
2. Freeze a production-engine candidate with explicit version/dist/source SHA/
   APK SHA and environment=evaluation. Record study start/end/timezone, device/API,
   task script/fixtures, consent mode and network/offline intervals. Preflight
   PR-18 must have passed in monitoring-verification, not this environment.
3. Use controlled nonprivate study images/tasks. Each participant exercises
   Gallery and Camera where hardware permits, review/subject/save, real OCR,
   title/OCR search, subject/date browse, Preview and relevant retry/recovery;
   include online Catalog and offline core tasks. Do not manufacture failures
   to make a reliability chart interesting. Keep the OCR accuracy benchmark separate.
4. Record anonymous observation/task sheets: participant count, task count,
   completion/failure, time-to-find, Search vs Browse, usability feedback and
   actual issues. No names, participant IDs or content go into Sentry. Keep
   any consent/recruitment linkage restricted outside Git.
5. At a controlled end checkpoint, inspect ingestion settling, optional bounded
   flush and server-received evaluation logs. Export permitted aggregates/query
   definitions before expiry. Record **actual** S/Fs/Q/Q0/A/C/F/N/R and optional
   Catalog counts, all denominators, sample n, loss/sampling/retention limitations.
   Do not replace missing samples with observation-sheet estimates in SDK counts.
6. Compare received behavior with task observations, explain why each metric
   matters and what the actual values suggest. A no-result rate can mean OCR
   omission, vocabulary mismatch or missing documents; investigate, do not infer
   participant intent or accuracy automatically. Separate crash-free observed
   30-minute sessions from unconfigured Sentry crash-free-session metrics.
7. Produce evidence-based recommendations: finding -> actual evidence/query ->
   plausible explanation/limitations -> prioritized change -> regression/acceptance
   check. If there are no actionable findings, report that without inventing a fix.
8. Schedule focused fixes as commits within still-scoped PRs or small follow-up
   PRs against owning modules after human review. The **baseline 21-PR inventory
   is unchanged**; do not predeclare unknown defect PRs or put broad feature work
   into PR-19. Meaningful fixes trigger relevant local/CI/device re-verification;
   re-evaluate changed behavior where needed and use a new release/window.
9. PR-21 reviews the final evaluation report and verifies the exact production
   artifact's monitoring configuration separately. No unexecuted study or staged
   synthetic data may be called Assignment 3 completion.

### Evaluation report template (empty until real execution)

| Required record | Current value |
| --- | --- |
| Release/dist/source SHA/APK SHA; project/environment/window | Not recorded |
| Actual eligible external participants / actual tasks / consent modes | Not recorded |
| Actual received event counts and metric numerators/denominators | Not recorded |
| Duration sample n, average/P50/P95, per-engine/outcome/scope filters | Not recorded |
| Crash occurrences / crash-free sessions support | Not recorded; SDK session tracking currently disabled |
| Query URLs/definitions/exports, account/sampling/quota/ingestion settings | Not recorded |
| Observations/usability/independent OCR benchmark results | Not recorded |
| Findings, limitations, proposed improvements and unresolved issues | Not recorded |
| Follow-up fixes/retest results and human review | Not recorded |

## 14. Acceptance and remaining blockers

- [ ] PR-01 resolved SDK and PR-07 typed logger/options/filter behavior verified.
- [ ] Account Logs/query permissions, numeric fields/count/average/percentile or complete-export alternative proven.
- [ ] Environment/release isolation, final JS/native/envelope privacy and IP/identifier policy verified.
- [ ] Feature emissions occur at authoritative applied/committed boundaries with deterministic FakeTelemetry tests.
- [ ] Actual SDK success/failure delivery and dashboard/query reconciliation verified on API34.
- [ ] At least five real external participants tested; actual metrics interpreted with denominators/limitations and evidence-based recommendations.
- [ ] Final production configuration/engine/release/test isolation and evaluation evidence reviewed.

Current blockers are **technical/account/evaluation verification**, not missing
authorization for success events. There is no unresolved H-MONITOR scope decision.
Other plan decisions (H-SCOPE, H-DATA, H-TEST, H-NATIVE, H-CATALOG, H-RELEASE),
API33 availability and normal build/signing prerequisites remain unchanged.
No implementation or verification box above is completed by this documentation.

