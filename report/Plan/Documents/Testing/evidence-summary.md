# Testing evidence register — reported vs newly executed

No application test suite, native build, install, device study or remote CI was executed during this documentation task. This bundle preserves existing records; historical pass counts describe their checkpoints, not a fresh test at the report branch.

| Checkpoint | Recorded evidence | Limit |
|---|---|---|
| M4,2026-12-18 | 296/35 suites; typecheck/lint/architecture107/production; API34 actual picker4→remove1→save1→StorageFull→restart→retry2 | .test host, real SQLite/files, Fake OCR; historical. |
| M5 | Catalog GET200/four subjects, import/offline/retry and bounded telemetry/wire audit records | Distinguish .test/fake from real Sentry audit profile; later consent supersedes initial Noop. |
| M6 | Candidate Placeholder/Noop API33/API34, Redmi capture and Search/resource checks | Candidate is pre-integration; cannot establish real OCR acceptance. |
| M7 audit7/v8/v9 | Real engine;3 Sentry logs reconciled, offline drop; >16M camera fix; API33/API34 clean+upgrade of same v9 SHA | Audit versions differ from final v10; original exports not bundled. |
| v9 final source gate | 387 tests/51 suites | Superseded count; historical. |
| v10 source gate | 393 tests/52 suites, typecheck/lint/production, architecture131 | Checkpoint-reported. 391 in feedback note precedes2 build guard tests. |
| v10 emulator | Same APK SHA; clean and v9→v10 upgrade on API33 and API34; offline OCR/Search/Preview/Back/force-stop/Settings | Raw install JSON/screenshots in .verification/v10 are not present in this bundle. |
| v10 Redmi | Owner Công reports entire checklist passed on Redmi Note11T Pro+, Android14, including icon/Settings/font | Owner-reported, not independent study or agent-observed raw run. Earlier timing-sensitive in-flight delete remained open at v9; request explicit case record before strong claims. |

Test implementation: mobile Jest/jest-expo + RNTL unit, presentation, integration suites. SQLite host tests use NodeSqlDatabase; filesystem/engine/HTTP doubles are explicitly isolated from native evidence. Guard suites test architecture, production Fake isolation, privacy and native build ownership/provenance. Backend Jest/ts-jest + Supertest + mongodb-memory-server includes unit text, API and Swagger contract suites; serial worker setup isolates collections. Backend configured coverage thresholds: branches50/functions60/lines70/statements70 percent. Thresholds are configuration, not actual achieved coverage; no current coverage report is bundled.

Testing policies/scenarios are SRC-TEST-02/05 and SRC-UX-04; records are SRC-PM-02, SRC-TEST-03/04, SRC-MON-02 and SRC-REL-01. No automated Detox E2E or broad device matrix is evidenced. Hardware flash, actual timing races, quality targets and >=5 non-team participants require their own records. Historical failure→fix examples: Windows CMake path254 staging, native clipboard absent in old APK, Search idle-worker notification and page refresh, benchmark blank-reference scoring, >16M camera output.
