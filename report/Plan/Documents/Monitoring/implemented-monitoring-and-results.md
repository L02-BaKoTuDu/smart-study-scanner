# Monitoring implementation, recorded observations and limits

**Live update — 2026-12-24:** [Sentry observation and interpretation](sentry-live-evidence-2026-12-24.md)
now supplies a complete 223-row received-log projection, per-release counters,
duration summaries and two live dashboard figures. The v12/evaluation UI filter
matched 32 exported rows. These are mixed QA/pilot/unattributed operations, not
participant/user counts. [v11 policy](v11-diagnostics-release.md) supersedes the
old default-off description: v11/v12 start diagnostics automatically; Settings
is read-only privacy information. The audit7 consent checks below are historical.

**Historical preparation baseline below:** statements that exports/figures are
absent describe the original preparation, not the live evidence package above.

Historical v9/v10 integrated app uses `ConsentMonitoring`, `integratedMonitoringTarget`, `createEntryMonitoring`, `monitoring.ts`, `privateLogTransport`, validateTelemetryEvent and feature observers. Explicit session consent is default Off each process; allow/refuse/withdraw is in Privacy, reached from Settings in v10. Withdrawal gates new delivery and aborts requests. Fake/automated contexts cannot initialize real collection. Target/release/environment gates are checked in addition to DSN; a configured SDK does not imply unconditional monitoring.

Approved9 event names: document.saved, document.save_failed, ocr.started, ocr.completed, ocr.failed, ocr.retried, search.performed, catalog.import_completed, catalog.import_failed. Attributes are bounded enums/numeric duration/count/source/scope/engine/error fields. Save emits after commit, Search only accepted user intent rather than rerender/browse/stale refresh, Catalog completion only counts newly created local subjects. Application observers isolate telemetry failure from product outcomes.

JS-only manual log transport rebuilds final envelopes after SDK enrichment. It excludes raw images, recognized text, titles, queries, user/document IDs, private URIs, arbitrary exceptions and device/user context; permits bounded technical metadata, environment/release/SDK and an uncorrelated fixed trace sentinel; infer_ip/user_agent never. Native crash/replay/profiling/sessions/automatic console and persistent offline queues are not accepted by this usage transport. Application backend may independently log request URLs through Morgan; do not extend the app telemetry privacy claim to all server logging.

Recorded physical audit7 (2026-12-22, separate signed integrated build, real ML Kit): default-off attempted0; opt-in yielded2 online envelopes containing3 logs (ocr.started, ocr.failed, search.performed), HTTP200 and exact message/timestamp reconciliation with dashboard export. One offline attempted log dropped; withdrawal prevented further sends. flush=true alone is not a received count. This is a small technical diagnostic audit, not user engagement or product-wide reliability rates.

The checkpoint says private raw JSONL/dashboard exports are in Information/m7-audit and must not enter Git. They were not copied. The report bundle contains the checkpoint narrative, not those raw exports or dashboard screenshots. Request a privacy-reviewed aggregate/screenshot if a report figure is needed. M5 audit and early fail-closed Noop statements are historical; later integrated consent/audit supersedes them. V10 document explicitly says it has no evidence of logs received from participants who downloaded v9. Do not extrapolate audit7 receipt to v10 participants.

Metric denominators: attempted vs server-received vs dropped must be separate; offline/consent-off operations are absent from server counts. A benchmark corpus, internal synthetic flows, owner checklist and external participant activity must not be pooled. No crash-free rate, DAU, conversion, success percentage or latency distribution for real users is supported. Missing: anonymized study metrics, deployment-specific aggregate query export, retention/account revalidation where required and exact v10 monitoring receipt if claiming it.

Primary original records: SRC-MON-02, SRC-TEST-03, SRC-REL-01. Original paths are listed in EVD-CODE-01; no secret/DSN values reproduced here.
