# Monitoring evidence package — 2026-12-24

Start with [the Vietnamese analysis](../../Documents/Monitoring/sentry-live-evidence-2026-12-24.md).
It distinguishes live dashboard observations, event counts, duration definitions,
historical audits and unsupported participant/product conclusions.

| File | Purpose |
| --- | --- |
| [received-events.sanitized.csv](received-events.sanitized.csv) | 223 received rows projected onto reviewed technical fields; excludes IDs/trace/enrichment |
| [counts-by-release.csv](counts-by-release.csv) | Six releases × nine approved event names; zero means no received row in this snapshot |
| [recorded-durations.csv](recorded-durations.csv) | n, min, median, nearest-rank p95 and max by release and event, milliseconds |
| [received-log-summary.json](received-log-summary.json) | Machine-readable totals, outcomes, release splits and explicit unavailable metrics |
| [projection-provenance.json](projection-provenance.json) | Raw-export hash and byte count, projection schema and sanitized CSV hash; no raw export included |
| [summarize_sentry_export.py](summarize_sentry_export.py) | Deterministic local analysis; requires the private JSONL as --input; does not access Sentry |
| [validate_monitoring_evidence.py](validate_monitoring_evidence.py) | Recheck indexed content hashes, links, counters/durations and technical data boundaries without network/app runs |
| [validation-result.json](validation-result.json) | Actual focused validation result; historical text files with only CRLF/LF checkout differences are listed explicitly |

UI export settings were 7D, All Envs, JSONL, All Columns, **223 (All)**. The live
project counter matched all 223 exported rows. The v12/evaluation query displayed
32 matches of 223, matching the projected data. Relative URLs can return different
counts later; use the frozen CSV and screenshot for this observation.

Dashboard: [Sentry project Logs](https://ho-chi-minh-university-of-t-9c.sentry.io/explore/logs/?project=4512627430522880&statsPeriod=7d).
v12 query: `release:com.smartstudyscanner.mobile@1.0.0+12 environment:evaluation`.
Data timestamps are UTC; the observed event min/max is not the query's exact
start/end. No log was generated just to inflate this collection.

The raw export stays in custodian-private ignored storage. Do not add it, AX
dumps, signing material, DSN or browser profile data to report/Git. CSV metadata
does not identify unique users or establish anonymity, complete delivery or OCR
accuracy. The fixed trace sentinel displayed in a screenshot is not a session ID.

The old workspace validator describes a frozen historical checkout and overwrites
its validation narrative; do not run the collector or use that historical Git-ref
invariant to claim this live update is invalid. A separate focused validator is
provided for this evidence update.

Validation permits Git's CRLF/LF checkout conversion when comparing text/CSV
content to stored hashes and the original policy blob. Generated export hashes
remain the hashes of the original output bytes; arbitrary text changes still
fail validation. This does not normalize or rewrite the raw Sentry export.
