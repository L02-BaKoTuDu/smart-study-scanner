# Original requirement and acceptance coverage

Original PR IDs identify scope, not new GitHub delivery work. All dependencies and
75 original AC bodies are retained; completed M0 is not scheduled again. AC bodies
appear once in phase registers or OCR handoff, directly available without archive.

| Original ID | Current milestone / owner | Original dependencies | Original requirements | Explicit AC IDs |
| --- | --- | --- | --- | --- |
| PR-01 | M0 (completed) | None beyond approved base and decisions. | Foundation, A§2/19/20; Android standalone prerequisite; existing SDK/Sentry/CI verification. | AC-01.1, AC-01.2, AC-01.3 |
| PR-02 | M0 (completed) | PR-01. | Testing foundation; A§19; regression protection for existing Sentry/privacy defaults. | AC-02.1, AC-02.2, AC-02.3 |
| PR-03 | M0 (completed) | PR-02. | F2.1/F2.2 testability, A§11/19; Gate D prerequisite. | AC-03.1, AC-03.2, AC-03.3 |
| PR-04 | M0 (completed) | PR-03, PR-05. | F2/US-03, R1/R6, S-NATIVE-OCR; early native proof, not complete OCR workflow. | AC-04.1, AC-04.2, AC-04.3 |
| PR-05 | M0 (completed) | PR-02, PR-03. | F1/F2/F4 persistence foundation; S-LOCAL-DATA, A§10. | AC-05.1, AC-05.2, AC-05.3 |
| PR-06 | M0 (completed) | PR-05. | F1.5, F2 pending persistence, F4/F5 read foundation; T-SAVE-01/T-LIB-01. | AC-06.1, AC-06.2, AC-06.3 |
| PR-07 | M0 (completed) | PR-06. | F4.1/S01/S06/S08 foundation; Assignment 3 §4.3 MON-FOUNDATION/NOOP/ISOLATION/PRIVACY; H-MONITOR scope approved. | AC-07.1, AC-07.2, AC-07.3, AC-07.4 |
| PR-08 | M0 (completed) | PR-07. | F4.2/F4.3, US-05; S06/S07/M02; H-DATA. | AC-08.1, AC-08.2, AC-08.3 |
| PR-09 | M1 | PR-08. | F1.1/F1.5, baseline F1.3, F4.1/F4.2, baseline F5.1; US-01/05/06; FLOW-02/04. | AC-09.1, AC-09.2, AC-09.3, AC-09.4 |
| PR-10 | M1 | PR-09. | F1.2/F1.3, US-02; FLOW-01 and Camera branch of FLOW-04. | AC-10.1, AC-10.2, AC-10.3, AC-10.4 |
| PR-11 | M2 | PR-09. | F2.1/F2.2, US-03; FLOW-09; A§11 lifecycle/recovery. | AC-11.1, AC-11.2, AC-11.3, AC-11.4 |
| PR-12 | M2 | PR-11. | F3.1/F3.2/F3.3, US-04; FLOW-05/06 and Gate D completion. | AC-12.1, AC-12.2, AC-12.3, AC-12.4 |
| PR-13 | M3 | PR-11. | F4.4/F4.5, FLOW-07/08; T-META-01/T-DEL-01. | AC-13.1, AC-13.2, AC-13.3 |
| PR-14 | M3 | PR-12. | F5.1/F2.2, US-06; FLOW-05/06/07/09; S09/Zoom/OCRSection. | AC-14.1, AC-14.2, AC-14.3 |
| PR-15 | M4 | PR-13, PR-14. | F1.4/F1.5, FLOW-03; batch Preview/Zoom reuse; H-SCOPE. | AC-15.1, AC-15.2, AC-15.3, AC-15.4 |
| PR-16 | E-OCR (external); M7 integration | PR-04, PR-14. | F2/US-03 and F3/US-04; R1/R6; Gate E. | AC-16.1, AC-16.2, AC-16.3, AC-16.4 |
| PR-17 | M5 | PR-08. | Assignment 3 backend integration; F4 subject import addition approved by H-CATALOG. | AC-17.1, AC-17.2, AC-17.3, AC-17.4 |
| PR-18 | M5; M7 real-engine evidence | PR-15, PR-16, PR-17. | Assignment 3 §4.3 approved interaction/reliability evaluation; monitoring.md MON-SDK-QUERY/PRIVACY; H-MONITOR scope resolved; actual SDK/account evidence still required. | AC-18.1, AC-18.2, AC-18.3, AC-18.4 |
| PR-19 | M6 preparation; M7 final | PR-10, PR-18. | F1-F5/FLOW-01-FLOW-09, Assignment 3 §4.2 >=5 non-team participants and §4.3 actual interaction/reliability analysis; monitoring.md MON-EVALUATION; Gate F. | AC-19.1, AC-19.2, AC-19.3, AC-19.4, AC-19.5 |
| PR-20 | M6 candidate; M7 exact production | PR-19. | Android13/API33 runtime, A§19.4/24, storage/OCR recovery and physical capture gaps. | AC-20.1, AC-20.2, AC-20.3 |
| PR-21 | M6 pre-integration APK; M7 accepted production | PR-20. | Complete approved MVP, required backend/monitoring, production OCR, standalone/API33 assignment acceptance; Gate G. | AC-21.1, AC-21.2, AC-21.3, AC-21.4 |

## Dependency disposition

- PR-01–08: implemented dependencies, including frozen historical PR-04.
- PR-09 →08 and PR-10 →09: M0→M1 and Gallery-before-Camera task order.
- PR-11 →09 and PR-12 →11: M1→M2; lifecycle before Search.
- PR-13 →11 and PR-14 →12: M2→M3. PR-15 →13/14: M3→M4.
- PR-17 →08: independently developable Catalog inside M5.
- PR-16 →04/14: external E-OCR + M3 interfaces; no new native spike here.
- PR-18 →15/16/17: M4 + M5 Catalog for independent telemetry; E-OCR/M7 for actual
  real-OCR delivery/metric proof. No removed edge or fabricated fulfilled prerequisite.
- PR-19 →10/18, PR-20 →19, PR-21 →20: final order retained in M7; M6 only
  prepares candidate/subset evidence and cannot close production acceptance.
- Local DAG M0→M1→M2→M3→M4→M5→M6; M7 requires M6 + E-OCR + actual account/
  privacy/evaluation/device/signing inputs. Real engine never blocks M1–M6 coding.

## Original requirement matrix / FLOW mapping (retained)

Original PR/test/AC/gate columns resolve to current owners above. Native quality
rows are external/joint E-OCR/M7, not agent benchmarking. Historical GitHub/CI/
human-approval workflow is superseded by local WORKFLOW; product gates remain.

| Requirement | User story | Feature | Module | PR(s) | Unit / component tests | Integration tests | Emulator cases | Acceptance criteria | Release gate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Reuse/verify scaffold, real lockfile/build | Foundation | Infrastructure | Shell/bootstrap | 01/02/07 | DSN/privacy/startup/checker U | Install/config/module composition | 001/007 | AC-01.1-3, AC-02.1-3, AC-07.1-3 | A0/A/G |
| Gallery import/cancel without Camera permission | US-01 | F1.1 | Capture -> Library | 09 | T-CAP-01; state/cancel P | Native acquisition/private draft/Save | 009/010 | AC-09.1-3 | C/F/G |
| Camera permission/capture/retake/fallback | US-02 | F1.2 | Capture | 10 | T-CAP-02; permission UI P | Acquisition/shared Save | 011/028 | AC-10.1-3 | C/E/F/G |
| Review/change/crop/rotate/orientation | US-01/02 | F1.3 | Capture | 09/10 | T-CAP-03; review P | Immutable draft transform/master | 009/012 | AC-09.1-2, AC-10.2-3 | C/F/G |
| Ordered per-image batch/removal/partial retry | US-01 extension | F1.4 | Capture -> Library | 15 | T-BATCH-01; progress P | Manifest/receipt/restart/worker | 020 | AC-15.1-3; H-SCOPE | C/D/F/G |
| Metadata/subject selection/create/durable Save | US-01/02/05 | F1.5 | Capture, Library | 05/06/08/09 | T-SAVE-01; form validation P | File+DB+title index+receipt | 005/006/010 | AC-06.1-3, AC-09.1-3 | B/C/F/G |
| Offline OCR state/persist/index; image survives fail | US-03 | F2.1 | OCR -> Library | 03/04/11/16 | T-OCR-01/02; Fake contract | Real work store/guarded index; native adapter | 003/013/014/021 | AC-03.1-3, AC-11.1-3, AC-16.1-3 | D/E/F/G |
| Retry/no-text/copy/expand | US-03/06 | F2.2 | OCR, Library UI | 11/14/16 | Retry/empty/deferred U; text/copy P | Attempt/index/clipboard boundaries | 013/014/019/021 | AC-11.2-3, AC-14.1-3 | D/E/F/G |
| Title+OCR global retrieval/unique hits/empty/error | US-04 | F3.1 | Search -> Library | 12 | T-SEARCH-01/03; query/result P | Native FTS/current projection | 015/016/026 | AC-12.1-3 | D/E/F/G |
| Subject-scoped query/clear/back | US-04/06 | F3.2 | Search, shell | 12/14 | T-SEARCH-02; reducer/route P | Scope/current-ID read/context | 015/019 | AC-12.2, AC-14.1 | D/F/G |
| Subject/date/keyword Apply/Cancel and independent clears | US-04/05 | F3.3 | Search | 12 | Dates/DST/clear semantics U/P | Bound metadata/FTS criteria | 015 | AC-12.2-3; H-SEARCH | D/F/G |
| Library thumbnails/title/date/status/navigation | US-05/06 | F4.1 | Library, shell | 07/09/11 | T-LIB-01; list states P | Real DB read/invalidation | 007/009/013 | AC-07.2, AC-09.3, AC-11.1 | A/C/F/G |
| Subject Documents/count/name-created sort/add/search origin | US-05 | F4.2 | Library, Capture, Search | 08/09/12/14 | Count/sort/null scope U/P | Derived SQL counts and origin | 008/009/015/019 | AC-08.1-3, AC-14.1 | C/F/G |
| Subject create/rename/delete/duplicates/Uncategorized | US-05 | F4.3 | Library | 08 | T-SUB-01; editor/menu P | Atomic unassignment without image/OCR loss | 008 | AC-08.1-3; H-DATA | C/F/G |
| Metadata Save/Cancel/conflict; no OCR rerun | US-05/06 | F4.4 | Library | 13 | T-META-01; editor P | Record/title index/count transaction | 017 | AC-13.1 | C/D/F/G |
| Confirm/cancel/delete/GC/stale recognition | US-05 management | F4.5 | Library, OCR guard | 13 | T-DEL-01; target confirmation P | Receipt/index/file lease/race | 018 | AC-13.2-3 | B/D/F/G |
| Readable original/zoom/Back to same query/filter/scroll | US-06 | F5.1 | Library, shell | 09/14 | T-UI-01; missing image/context P | Same-ID image/read/navigation | 009/019 | AC-09.3, AC-14.1-3 | C/F/G |
| Required meaningful backend workflow | Assignment 3, H-CATALOG | Online addition | Remote Catalog -> Library | 17 | T-CAT-01/02 DTO/error/P | Live GET + selected local transaction; failure doubles | 022/023 | AC-17.1-3 | F/G |
| Actual interaction and reliability metrics with relevance/interpretation/limits | Assignment 3 §4.3, H-MONITOR resolved | Product evaluation | Application wrappers/bootstrap | 07/09/10/11/12/15/16/17/18/19/21 | MON-FOUNDATION/SAVE/OCR/SEARCH/CATALOG/NOOP/ISOLATION/PRIVACY with FakeTelemetry | Post-commit/CAS/query timing + real SDK success/failure/numeric query reconciliation | 007/009-016/020-024/029/032 | AC-07.4, AC-09.4, AC-11.4, AC-12.4, AC-18.1-4, AC-19.5, AC-21.4 | A foundation/F/G |
| Save count/success rate and batch/source dedup | §4.3 user interaction + reliability | F1.5, F1.4 | Library application Save wrapper | 09/10/15/18 | MON-SAVE receipt/cancel/unknown-ack tests | One boundary, terminal received S/Fs denominators | 009/010/011/020/024 | AC-09.4, AC-10.4, AC-15.4, AC-18.3 | C/F/G |
| OCR attempts/completion/failure/no_text/retry/duration | §4.3 reliability + retry interaction | F2.1/F2.2 | OCR application observer | 11/16/18 | MON-OCR fake engine/deferred/monotonic/CAS tests | Real accepted transitions/native engine and actual numeric samples | 013/014/021/024 | AC-11.4, AC-16.4, AC-18.3 | D/E/F/G |
| Search usage/no-result rate/duration without keywords | §4.3 user interaction + latency | F3 | Search acceptance boundary | 12/18 | MON-SEARCH intent/count/scope/privacy tests | Received Q/Q0 and query duration n/percentiles | 015/016/024 | AC-12.4, AC-18.3 | D/F/G |
| At least five actual application-test participants outside development team | Assignment 3 §4.2 | Complete MVP | Actual product evaluation, not a new feature module | 19/21 | Automated tests do not satisfy participation | Consented real tasks + actual logs/counts/denominators/observations/interpretation | 025/026 provide runtime only; separate human study mandatory | AC-19.4-5, AC-21.4 | F/G |
| Pure Domain/manual DI/public APIs/OCR replacement | Architecture | All | All five/bootstrap | 02/03/06/07/11 | T-ARCH-01/T-EXT-01/03 | Replacement/failing subscriber/startup | 002/014 | AC-02.2, AC-03.1-3, AC-07.1 | All/G |
| Migration/file/receipt/index/restart resilience | US-01/03/05 | F1/F2/F4 | Library/Data/OCR | 05/06/11/13/15 | Fault/boundary U | T-SAVE/OCR/DEL/BATCH integration | 004/006/014/018/020/026 | AC-05.1-3, AC-06.1-3, AC-13.2-3 | B/D/F/G |
| Actual ordinary-text OCR benchmark >=30 images; R1/R6 | US-03 | F2 | OCR native | 04/16/19 | Contract tests not accuracy proof | Declared real model/corpus evaluation | 003/021/028 | AC-16.2-3; approved metric/target disposition | E/F/G |
| Query <1s target vs actual user finding benefit; R2/R3 | US-04/05 | F3/F4 | Search/Library | 12/19 | Normalization/criteria U | Native timing and separate usability tasks | 015/026 | AC-12.3, AC-19.3; target decision | D/F/G |
| 5–10 participants, retrieval >=80%, median time-to-find reduction >=50% without reduced success, SUS >=70 | Wiki success targets, US-04/05/06 | F3/F4/F5 | Search/Library UI | 19/21 | Test fixtures do not prove human outcomes | Consented paired usability protocol/results with denominators; explicit target disposition | 025/026 only cover device behavior, not a human study | AC-19.3, AC-21.3; H-SCOPE target decision | F/G evidence review |
| Android13 / native compatibility / standalone | Build requirement | All | Native/shell | 01/04/20/21 | Release guard U | Native build/metadata/signature, not runtime substitute | 027/029/030/031/032 | AC-20.1-3, AC-21.1-3 | G |
| Auth/Sync/Backup/multi-device | US-07, X3/X6 | Deferred | Future modules | None | Future plan only | Preserve A§15-17 seams | None planned | Not current MVP AC | Deferred |
FLOW-01 -> PR-10/09/11/14; FLOW-02 -> PR-09/11/14; FLOW-03 -> PR-15;
FLOW-04 -> PR-08/09/10/14; FLOW-05 -> PR-12/14; FLOW-06 -> PR-12/14;
FLOW-07 -> PR-13; FLOW-08 -> PR-08/13; FLOW-09 -> PR-11/12/14/16.

Scope: F1.1–1.5, F2.1–2.2, F3.1–3.3, F4.1–4.5, F5.1; US-01–06;
FLOW-01–09; approved Catalog/monitoring/evaluation. US-07/Auth/Cloud Sync stay
deferred. Research targets require actual measurements and declared disposition.
