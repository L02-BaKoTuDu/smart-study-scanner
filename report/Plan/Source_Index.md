# Current resource supplement ? 2026-12-25

See [updated Plan](Plan.md). Original v10 index below is historical where superseded.

| Resource | Local reference | Status |
|---|---|---|
| Completed Vietnamese report/PDF | [Snapshot](Evidence/Latest_Report/L02_BaKoTuDu_report.pdf) | cached origin/main ad94dd0; existing report files preserved |
| Current mobile architecture | [Architecture](Evidence/Current_Mobile/architecture.md) | original source snapshot |
| OCR benchmark runner | [Runner](Evidence/Current_Mobile/runOcrBenchmark.ts) | real-engine benchmark implementation; results already in progress history |
| OCR scoring tests | [Tests](Evidence/Current_Mobile/ocr-benchmark.test.ts) | test source, not a freshly executed run |
| Monitoring evidence | [Analysis](Documents/Monitoring/sentry-live-evidence-2026-12-24.md) |223 received logs; screenshots/CSV indexed below |
| Current resource hashes | [Manifest](Evidence/current-resource-index.json) | exact Git provenance |
| Qualitative feedback | [Survey](<Usability Survey/survey.md>) | four records; requested separate Usability_Survey folder not located |

---

# Report source index

**Live monitoring addendum, 2026-12-24:** use
[SRC-MON-04](Documents/Monitoring/sentry-live-evidence-2026-12-24.md) and the
new source table at the end of this index for the observed 223-row export,
v12 receipt, current diagnostics policy and figures. The original preparation
snapshot/Git refs below remain historical; they were not silently replaced.

Preparation checks: [validation and restricted-reader simulation](Evidence/validation.md), [original-input hashes](Evidence/preserved-inputs.json), [concurrent input change](Evidence/concurrent-input-changes.json). Optional maintenance tools: [collector](Evidence/prepare_workspace.py), [validator](Evidence/validate_workspace.py). Writers do not need to read or rerun the collector; it would replace generated drafts with the frozen snapshot.

Primary discovery point. Read [Plan.md](Plan.md) and [repository snapshot](Documents/Project_Management/repository-state.md), then only the selected sources. All Local Path values below resolve relative to report/Plan/. Exact original snapshots preserve legacy repository-relative links; use this index for portable discovery. A source's existence never proves its assertions were independently verified.

Working checkout `cfac5fcf4d9d3e9328936540ab66a3226c1e043a` on report; primary current implementation snapshot cached origin/main `7f0fdf2cf5a5e8f1cb890d206ed821d98ab069ac`; inspected2026-12-24. Source extraction was local/read-only with respect to application code. No remote refresh/test/build/study was run. See [manifest](Evidence/source-manifest.json) for exact hashes/categories and [code ledger](Evidence/inspected-code.json) for original symbol paths.

| Source ID | Document | Original Source | Local Path | Report Section | Source Type | Verification Status |
|---|---|---|---|---|---|---|
| SRC-PROD-01 | current-readme.md | `README.md @ 7f0fdf2cf5a5` | [Documents/Product/current-readme.md](Documents/Product/current-readme.md) | 1; 5.8–5.9 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-PROD-02 | assignment1-direction.md | `docs/01-project-direction.md @ 7f0fdf2cf5a5` | [Documents/Product/assignment1-direction.md](Documents/Product/assignment1-direction.md) | 1.1–1.4; 1.6 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-PROD-03 | assignment1-research.md | `docs/02-research-evidence.md @ 7f0fdf2cf5a5` | [Documents/Product/assignment1-research.md](Documents/Product/assignment1-research.md) | 1.2–1.4; 6.1 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-PROD-04 | mvp-specification.md | `mobile/docs/specifications/mvp-scope.md @ 7f0fdf2cf5a5` | [Documents/Product/mvp-specification.md](Documents/Product/mvp-specification.md) | 1.5; 2; 7 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-ARCH-01 | architecture-specification.md | `mobile/docs/architecture.md @ 7f0fdf2cf5a5` | [Documents/Architecture/architecture-specification.md](Documents/Architecture/architecture-specification.md) | 2 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-ARCH-02 | implementation-decisions.md | `mobile/docs/implementation-decisions.md @ 7f0fdf2cf5a5` | [Documents/Architecture/implementation-decisions.md](Documents/Architecture/implementation-decisions.md) | 2.10; 4.5 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-MOB-01 | current-readme.md | `mobile/README.md @ 7f0fdf2cf5a5` | [Documents/Mobile/current-readme.md](Documents/Mobile/current-readme.md) | 2; 5.8 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-BE-01 | backend-readme.md | `backend/README.md @ 7f0fdf2cf5a5` | [Documents/Backend/backend-readme.md](Documents/Backend/backend-readme.md) | 2.4; 5.7 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-BE-02 | api-documentation.md | `docs/05-api-documentation.md @ 7f0fdf2cf5a5` | [Documents/Backend/api-documentation.md](Documents/Backend/api-documentation.md) | 2.4; Appendix B | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-TEST-01 | api-testing-guide.md | `docs/06-api-testing-guide.md @ 7f0fdf2cf5a5` | [Documents/Testing/api-testing-guide.md](Documents/Testing/api-testing-guide.md) | 5.1–5.3; Appendix C | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-TEST-02 | test-foundation.md | `mobile/docs/test-foundation.md @ 7f0fdf2cf5a5` | [Documents/Testing/test-foundation.md](Documents/Testing/test-foundation.md) | 5.1–5.2 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-TEST-03 | m5-verification.md | `mobile/docs/m5-catalog-monitoring-verification.md @ 7f0fdf2cf5a5` | [Documents/Testing/m5-verification.md](Documents/Testing/m5-verification.md) | 2.4; 5.3; 6.4–6.5 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-TEST-04 | m6-verification.md | `mobile/docs/m6-verification.md @ 7f0fdf2cf5a5` | [Documents/Testing/m6-verification.md](Documents/Testing/m6-verification.md) | 5.3–5.5 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-REL-01 | v10-validation.md | `mobile/docs/v10-apk-validation.md @ 7f0fdf2cf5a5` | [Documents/Release/v10-validation.md](Documents/Release/v10-validation.md) | 5.4; 5.8; 7.4 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-REL-02 | m7-integration.md | `mobile/docs/m7-integration.md @ 7f0fdf2cf5a5` | [Documents/Release/m7-integration.md](Documents/Release/m7-integration.md) | 2.7; 5.8 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-MON-01 | monitoring-specification.md | `mobile/docs/monitoring.md @ 7f0fdf2cf5a5` | [Documents/Monitoring/monitoring-specification.md](Documents/Monitoring/monitoring-specification.md) | 2.9; 6.4 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-MON-02 | m7-monitoring-release.md | `mobile/docs/m7-monitoring-release.md @ 7f0fdf2cf5a5` | [Documents/Monitoring/m7-monitoring-release.md](Documents/Monitoring/m7-monitoring-release.md) | 5.5; 6.4–6.5; 7.3–7.4 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-UX-02 | participant-protocol.md | `mobile/docs/m7-participant-protocol.md @ 7f0fdf2cf5a5` | [Usability Survey/participant-protocol.md](<Usability Survey/participant-protocol.md>) | 6.1–6.3; Appendix D | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-UX-03 | post-m7-improvements.md | `mobile/docs/post-m7-feedback.md @ 7f0fdf2cf5a5` | [Usability Survey/post-m7-improvements.md](<Usability Survey/post-m7-improvements.md>) | 3.5; 4.2; 7 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-UX-04 | redmi-checklist.md | `mobile/docs/redmi-self-test.md @ 7f0fdf2cf5a5` | [Documents/Testing/redmi-checklist.md](Documents/Testing/redmi-checklist.md) | 5.3–5.4; Appendix C | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-PM-01 | development-workflow.md | `mobile/tmp/plans/WORKFLOW.md @ 7f0fdf2cf5a5` | [Documents/Project_Management/development-workflow.md](Documents/Project_Management/development-workflow.md) | 4.1–4.3 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-PM-02 | progress-history.md | `mobile/tmp/plans/PROGRESS.md @ 7f0fdf2cf5a5` | [Documents/Project_Management/progress-history.md](Documents/Project_Management/progress-history.md) | 4; 5; 7 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-PM-03 | mobile-handoff.md | `mobile/HANDOFF.md @ 7f0fdf2cf5a5` | [Documents/Project_Management/mobile-handoff.md](Documents/Project_Management/mobile-handoff.md) | 4; 5; 7 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-AI-01 | root-statement.md | `AI_ASSISTANCE.md @ 7f0fdf2cf5a5` | [Documents/AI_Assistance/root-statement.md](Documents/AI_Assistance/root-statement.md) | 8 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-AI-02 | mobile-contribution-history.md | `mobile/AI_ASSISTANCE.md @ cfac5fcf4d9d (historical; replaced by root statement on main)` | [Documents/AI_Assistance/mobile-contribution-history.md](Documents/AI_Assistance/mobile-contribution-history.md) | 8; Appendix H | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-AI-03 | logo-provenance.md | `mobile/assets/brand/README.md @ 7f0fdf2cf5a5` | [Documents/AI_Assistance/logo-provenance.md](Documents/AI_Assistance/logo-provenance.md) | 3.1; 8.1; 8.5 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-TEST-05 | verification-policy.md | `mobile/tmp/plans/VERIFICATION.md @ 7f0fdf2cf5a5` | [Documents/Testing/verification-policy.md](Documents/Testing/verification-policy.md) | 5.1; 5.4; 5.8 | Original documentation | Snapshot; historical assertions require reconciliation |
| SRC-UX-01 | survey.md | `Existing untracked report/Plan/Usability Survey/survey.md` | [Usability Survey/survey.md](<Usability Survey/survey.md>) | 6.3; 7.1–7.2 | User feedback | Four feedback records; participant count unknown |
| SRC-PLAN-01 | Sections.md | `Existing report/Plan/Sections.md` | [Sections.md](Sections.md) | All | Original documentation | Owner-supplied outline; preserved |
| SRC-TASK-01 | Task.md | `Existing report/Plan/Task.md` | [Task.md](Task.md) | Preparation scope | Original documentation | Owner instructions; preserved |
| CFG-01 | mobile__package.json | `mobile/package.json @ 7f0fdf2cf5a5` | [Evidence/Configuration/mobile__package.json](Evidence/Configuration/mobile__package.json) | 2.2; 5.1; 5.6–5.8 | Configuration evidence | Exact Git blob; not execution evidence |
| CFG-02 | backend__package.json | `backend/package.json @ 7f0fdf2cf5a5` | [Evidence/Configuration/backend__package.json](Evidence/Configuration/backend__package.json) | 2.2; 5.1; 5.6–5.8 | Configuration evidence | Exact Git blob; not execution evidence |
| CFG-03 | mobile__app.config.js | `mobile/app.config.js @ 7f0fdf2cf5a5` | [Evidence/Configuration/mobile__app.config.js](Evidence/Configuration/mobile__app.config.js) | 2.2; 5.1; 5.6–5.8 | Configuration evidence | Exact Git blob; not execution evidence |
| CFG-04 | mobile__eas.json | `mobile/eas.json @ 7f0fdf2cf5a5` | [Evidence/Configuration/mobile__eas.json](Evidence/Configuration/mobile__eas.json) | 2.2; 5.1; 5.6–5.8 | Configuration evidence | Exact Git blob; not execution evidence |
| CFG-05 | .github__workflows__android-ci.yml | `.github/workflows/android-ci.yml @ 7f0fdf2cf5a5` | [Evidence/Configuration/.github__workflows__android-ci.yml](Evidence/Configuration/.github__workflows__android-ci.yml) | 2.2; 5.1; 5.6–5.8 | Configuration evidence | Exact Git blob; not execution evidence |
| CFG-06 | .github__workflows__backend.yml | `.github/workflows/backend.yml @ 7f0fdf2cf5a5` | [Evidence/Configuration/.github__workflows__backend.yml](Evidence/Configuration/.github__workflows__backend.yml) | 2.2; 5.1; 5.6–5.8 | Configuration evidence | Exact Git blob; not execution evidence |
| CFG-07 | backend__render.yaml | `backend/render.yaml @ 7f0fdf2cf5a5` | [Evidence/Configuration/backend__render.yaml](Evidence/Configuration/backend__render.yaml) | 2.2; 5.1; 5.6–5.8 | Configuration evidence | Exact Git blob; not execution evidence |
| CFG-08 | mobile__jest.config.js | `mobile/jest.config.js @ 7f0fdf2cf5a5` | [Evidence/Configuration/mobile__jest.config.js](Evidence/Configuration/mobile__jest.config.js) | 2.2; 5.1; 5.6–5.8 | Configuration evidence | Exact Git blob; not execution evidence |
| CFG-09 | backend__jest.config.js | `backend/jest.config.js @ 7f0fdf2cf5a5` | [Evidence/Configuration/backend__jest.config.js](Evidence/Configuration/backend__jest.config.js) | 2.2; 5.1; 5.6–5.8 | Configuration evidence | Exact Git blob; not execution evidence |
| EVD-CODE-01 | inspected-code.json | `Git blobs @ 7f0fdf2cf5a5e8f1cb890d206ed821d98ab069ac` | [Evidence/inspected-code.json](Evidence/inspected-code.json) | 2; 3; 5; 6 | Configuration evidence | Hashed source/symbol ledger; summaries below supply portable content |
| EVD-GIT-01 | git-history.txt | `Local cached origin/main history` | [Evidence/git-history.txt](Evidence/git-history.txt) | 4.2–4.4 | Configuration evidence | Local history only; no live GitHub query |
| SRC-STATE-01 | repository-state.md | `Local Git refs/history; current checkout; current source blobs` | [Documents/Project_Management/repository-state.md](Documents/Project_Management/repository-state.md) | All | Implementation-derived documentation | Static inspection; no fresh app execution |
| SRC-ARCH-03 | implemented-system.md | `Implementation inspected at 7f0fdf2cf5a5` | [Documents/Architecture/implemented-system.md](Documents/Architecture/implemented-system.md) | 2.1–2.3; 2.10 | Implementation-derived documentation | Static inspection; no fresh app execution |
| SRC-MOB-02 | storage-state-and-search.md | `Implementation inspected at 7f0fdf2cf5a5` | [Documents/Mobile/storage-state-and-search.md](Documents/Mobile/storage-state-and-search.md) | 2.5–2.6; 2.9; 3.4 | Implementation-derived documentation | Static inspection; no fresh app execution |
| SRC-MOB-03 | ocr-integration.md | `Implementation inspected at 7f0fdf2cf5a5` | [Documents/Mobile/ocr-integration.md](Documents/Mobile/ocr-integration.md) | 2.7; 5.5; 6.6 | Implementation-derived documentation | Static inspection; no fresh app execution |
| SRC-MOB-04 | flows-and-ui.md | `Implementation inspected at 7f0fdf2cf5a5` | [Documents/Mobile/flows-and-ui.md](Documents/Mobile/flows-and-ui.md) | 3; 7 | Implementation-derived documentation | Static inspection; no fresh app execution |
| SRC-BE-03 | implemented-api-and-catalog.md | `Implementation inspected at 7f0fdf2cf5a5` | [Documents/Backend/implemented-api-and-catalog.md](Documents/Backend/implemented-api-and-catalog.md) | 2.4; 2.9; 5.7 | Implementation-derived documentation | Static inspection; no fresh app execution |
| SRC-MON-03 | implemented-monitoring-and-results.md | `Implementation inspected at 7f0fdf2cf5a5` | [Documents/Monitoring/implemented-monitoring-and-results.md](Documents/Monitoring/implemented-monitoring-and-results.md) | 2.9; 6.4–6.5 | Implementation-derived documentation | Static inspection; no fresh app execution |
| SRC-TEST-06 | evidence-summary.md | `Implementation inspected at 7f0fdf2cf5a5` | [Documents/Testing/evidence-summary.md](Documents/Testing/evidence-summary.md) | 5; 6.7; 7.4 | Implementation-derived documentation | Static inspection; no fresh app execution |
| SRC-CI-01 | implemented-pipelines.md | `Implementation inspected at 7f0fdf2cf5a5` | [Documents/CI_CD/implemented-pipelines.md](Documents/CI_CD/implemented-pipelines.md) | 5.6 | Implementation-derived documentation | Static inspection; no fresh app execution |
| SRC-REL-03 | artifact-and-distribution.md | `Implementation inspected at 7f0fdf2cf5a5` | [Documents/Release/artifact-and-distribution.md](Documents/Release/artifact-and-distribution.md) | 5.8–5.10; Appendix A | Implementation-derived documentation | Static inspection; no fresh app execution |
| SRC-UX-05 | feedback-traceability.md | `Preserved survey; current Settings/Search/Capture code; post-m7-feedback and v10 validation` | [Usability Survey/feedback-traceability.md](<Usability Survey/feedback-traceability.md>) | 6.2–6.7; 7 | User feedback | Qualitative source mapped to code; no participant study |
| SRC-PM-04 | contributions-and-process.md | `Implementation inspected at 7f0fdf2cf5a5` | [Documents/Project_Management/contributions-and-process.md](Documents/Project_Management/contributions-and-process.md) | 4; 8.3 | Implementation-derived documentation | Static inspection; no fresh app execution |
| SRC-AI-04 | report-preparation-disclosure.md | `Actual work in this preparation session` | [Documents/AI_Assistance/report-preparation-disclosure.md](Documents/AI_Assistance/report-preparation-disclosure.md) | 8; Appendix H | Original documentation | AI-generated preparation; human review pending |
| SRC-ASG-01 | requirements-and-gaps.md | `Repository source search; owner Task.md; secondary mobile documentation` | [Assignment/requirements-and-gaps.md](Assignment/requirements-and-gaps.md) | All | Original documentation | Official primary source missing; provisional checklist |
| IMG-01 | m1-camera-ready.png | `mobile/docs/evidence/m1-camera-ready.png @ 7f0fdf2cf5a5` | [Images/Testing/m1-camera-ready.png](Images/Testing/m1-camera-ready.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-02 | m1-large-library.png | `mobile/docs/evidence/m1-large-library.png @ 7f0fdf2cf5a5` | [Images/Testing/m1-large-library.png](Images/Testing/m1-large-library.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-03 | m1-large-save-keyboard.png | `mobile/docs/evidence/m1-large-save-keyboard.png @ 7f0fdf2cf5a5` | [Images/Testing/m1-large-save-keyboard.png](Images/Testing/m1-large-save-keyboard.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-04 | m1-normal-camera-preview.png | `mobile/docs/evidence/m1-normal-camera-preview.png @ 7f0fdf2cf5a5` | [Images/Application/m1-normal-camera-preview.png](Images/Application/m1-normal-camera-preview.png) | 3.3; 5.3 | Visual evidence | Historical M1 normal app; Placeholder |
| IMG-05 | m1-normal-gallery-preview.png | `mobile/docs/evidence/m1-normal-gallery-preview.png @ 7f0fdf2cf5a5` | [Images/Application/m1-normal-gallery-preview.png](Images/Application/m1-normal-gallery-preview.png) | 3.3; 5.3 | Visual evidence | Historical M1 normal app; Placeholder |
| IMG-06 | m1-offline-restart-subject.png | `mobile/docs/evidence/m1-offline-restart-subject.png @ 7f0fdf2cf5a5` | [Images/Testing/m1-offline-restart-subject.png](Images/Testing/m1-offline-restart-subject.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-07 | m1-retained-sqlite-failure.png | `mobile/docs/evidence/m1-retained-sqlite-failure.png @ 7f0fdf2cf5a5` | [Images/Testing/m1-retained-sqlite-failure.png](Images/Testing/m1-retained-sqlite-failure.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-08 | m1-retry-events.png | `mobile/docs/evidence/m1-retry-events.png @ 7f0fdf2cf5a5` | [Images/Testing/m1-retry-events.png](Images/Testing/m1-retry-events.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-09 | m1-transformed-preview.png | `mobile/docs/evidence/m1-transformed-preview.png @ 7f0fdf2cf5a5` | [Images/Testing/m1-transformed-preview.png](Images/Testing/m1-transformed-preview.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-10 | pr01-api34-startup.png | `mobile/docs/evidence/pr01-api34-startup.png @ 7f0fdf2cf5a5` | [Images/Testing/pr01-api34-startup.png](Images/Testing/pr01-api34-startup.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-11 | pr03-api34-offline-pass.png | `mobile/docs/evidence/pr03-api34-offline-pass.png @ 7f0fdf2cf5a5` | [Images/Testing/pr03-api34-offline-pass.png](Images/Testing/pr03-api34-offline-pass.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-12 | pr04-api34-offline-ocr.png | `mobile/docs/evidence/pr04-api34-offline-ocr.png @ 7f0fdf2cf5a5` | [Images/Testing/pr04-api34-offline-ocr.png](Images/Testing/pr04-api34-offline-ocr.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-13 | pr04-api34-release-startup.png | `mobile/docs/evidence/pr04-api34-release-startup.png @ 7f0fdf2cf5a5` | [Images/Testing/pr04-api34-release-startup.png](Images/Testing/pr04-api34-release-startup.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-14 | pr05-api34-restart.png | `mobile/docs/evidence/pr05-api34-restart.png @ 7f0fdf2cf5a5` | [Images/Testing/pr05-api34-restart.png](Images/Testing/pr05-api34-restart.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-15 | pr05-api34-storage.png | `mobile/docs/evidence/pr05-api34-storage.png @ 7f0fdf2cf5a5` | [Images/Testing/pr05-api34-storage.png](Images/Testing/pr05-api34-storage.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-16 | pr06-api34-public-save.png | `mobile/docs/evidence/pr06-api34-public-save.png @ 7f0fdf2cf5a5` | [Images/Testing/pr06-api34-public-save.png](Images/Testing/pr06-api34-public-save.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-17 | pr06-api34-save-restart.png | `mobile/docs/evidence/pr06-api34-save-restart.png @ 7f0fdf2cf5a5` | [Images/Testing/pr06-api34-save-restart.png](Images/Testing/pr06-api34-save-restart.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-18 | pr07-large-text.png | `mobile/docs/evidence/pr07-large-text.png @ 7f0fdf2cf5a5` | [Images/Testing/pr07-large-text.png](Images/Testing/pr07-large-text.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-19 | pr07-library.png | `mobile/docs/evidence/pr07-library.png @ 7f0fdf2cf5a5` | [Images/Testing/pr07-library.png](Images/Testing/pr07-library.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-20 | pr07-subjects.png | `mobile/docs/evidence/pr07-subjects.png @ 7f0fdf2cf5a5` | [Images/Testing/pr07-subjects.png](Images/Testing/pr07-subjects.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-21 | pr08-delete-confirmation.png | `mobile/docs/evidence/pr08-delete-confirmation.png @ 7f0fdf2cf5a5` | [Images/Testing/pr08-delete-confirmation.png](Images/Testing/pr08-delete-confirmation.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-22 | pr08-duplicate.png | `mobile/docs/evidence/pr08-duplicate.png @ 7f0fdf2cf5a5` | [Images/Testing/pr08-duplicate.png](Images/Testing/pr08-duplicate.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-23 | pr08-editor-keyboard.png | `mobile/docs/evidence/pr08-editor-keyboard.png @ 7f0fdf2cf5a5` | [Images/Testing/pr08-editor-keyboard.png](Images/Testing/pr08-editor-keyboard.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-24 | pr08-large-editor.png | `mobile/docs/evidence/pr08-large-editor.png @ 7f0fdf2cf5a5` | [Images/Testing/pr08-large-editor.png](Images/Testing/pr08-large-editor.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-25 | pr08-large-subjects.png | `mobile/docs/evidence/pr08-large-subjects.png @ 7f0fdf2cf5a5` | [Images/Testing/pr08-large-subjects.png](Images/Testing/pr08-large-subjects.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-26 | pr08-native-restart.png | `mobile/docs/evidence/pr08-native-restart.png @ 7f0fdf2cf5a5` | [Images/Testing/pr08-native-restart.png](Images/Testing/pr08-native-restart.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-27 | pr08-native-subjects.png | `mobile/docs/evidence/pr08-native-subjects.png @ 7f0fdf2cf5a5` | [Images/Testing/pr08-native-subjects.png](Images/Testing/pr08-native-subjects.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-28 | pr08-subject-documents.png | `mobile/docs/evidence/pr08-subject-documents.png @ 7f0fdf2cf5a5` | [Images/Testing/pr08-subject-documents.png](Images/Testing/pr08-subject-documents.png) | 3.3; 5.3 | Visual evidence | Historical verification screenshot; identify host/engine from checkpoint |
| IMG-29 | app-logo-v10.png | `mobile/assets/brand/app-logo.png @ 7f0fdf2cf5a5` | [Images/Product_Showcase/app-logo-v10.png](Images/Product_Showcase/app-logo-v10.png) | 3.1; 7.3; 8.1 | Visual evidence | Current brand asset; AI-generated; not app screenshot |
| IMG-30 | m4-local-library.png | `.cache/m4-running.png (local build session)` | [Images/Application/m4-local-library.png](Images/Application/m4-local-library.png) | 3.3; 5.3 | Visual evidence | Historical M4 normal Placeholder; shows preserved synthetic M1 docs |
| EVD-BUILD-01 | m4-build-summary.md | `.cache/m4-build-emulator.log` | [Evidence/m4-build-summary.md](Evidence/m4-build-summary.md) | 5.8 | Testing evidence | Existing log excerpt; no new build |
| SRC-IMG-01 | Inventory.md | `Collected repository assets and historical local screenshot` | [Images/Inventory.md](Images/Inventory.md) | 3; 5; 6 | Visual evidence | Inventory; version/engine limitations explicit |
| SRC-REF-01 | links-and-reference-policy.md | `Root/product/API documents` | [Documents/Project_Management/links-and-reference-policy.md](Documents/Project_Management/links-and-reference-policy.md) | References; Appendix A | External reference | Recorded URLs; not accessed or validated live |
| EVD-GAPS-01 | missing-evidence.json | `Cross-source gap analysis` | [Evidence/missing-evidence.json](Evidence/missing-evidence.json) | All | Original documentation | Explicit outstanding evidence; no fabricated completions |

## Missing primary sources

See Plan.md consolidated gaps and Evidence/missing-evidence.json. In particular: official assignment, actual participant study, safe monitoring aggregates/figures, latest v10 app screenshots/raw QA, prior submitted design reports, final promotion assets, contribution confirmations and live release/CI/deploy verification. Missing evidence is never indexed as present. Historical tracked images do not replace absent current screenshots.

## Live monitoring update — 2026-12-24 (takes precedence for current receipt/policy)

Fetched the requested report branch at `388d077`; no commit/push or app execution
was performed. Existing copied primary sources remain historical snapshots.
The absence of monitoring exports/figures noted above is superseded by this
received-log evidence; external-user attribution and delivery denominators remain
missing. Do not rerun the historical collector over later report edits.

| Source ID | Local Path (relative to report/Plan) | Original Source | Verification Status |
| --- | --- | --- | --- |
| SRC-MON-04 | [Documents/Monitoring/sentry-live-evidence-2026-12-24.md](Documents/Monitoring/sentry-live-evidence-2026-12-24.md) | Live Sentry UI/export observation, 2026-12-24 | Observed receipt, interpreted with explicit limitations |
| SRC-MON-05 | [Documents/Monitoring/v11-diagnostics-release.md](Documents/Monitoring/v11-diagnostics-release.md) | mobile/docs/v11-diagnostics-release.md @ 388d07798e33044a756ff2893532d1694d6bae98 | Exact Git snapshot; current policy reference, historical QA narrative |
| EVD-MON-01 | [Evidence/Monitoring/received-log-summary.json](Evidence/Monitoring/received-log-summary.json) | Projected live 223-row export | Counts/statistics recalculated; unknown metrics null |
| EVD-MON-02 | [Evidence/Monitoring/received-events.sanitized.csv](Evidence/Monitoring/received-events.sanitized.csv) | Strict field projection of privately held live export | 223 rows, no ID/trace/content columns |
| EVD-MON-03 | [Evidence/Monitoring/counts-by-release.csv](Evidence/Monitoring/counts-by-release.csv) | Recalculated from projected CSV | Six releases, nine event counters |
| EVD-MON-04 | [Evidence/Monitoring/recorded-durations.csv](Evidence/Monitoring/recorded-durations.csv) | Recalculated from projected CSV | n/median/nearest-rank p95; descriptive only |
| EVD-MON-05 | [Evidence/Monitoring/projection-provenance.json](Evidence/Monitoring/projection-provenance.json) | Raw hash and deterministic field-projection metadata | No raw export copied |
| EVD-MON-06 | [Evidence/Monitoring/summarize_sentry_export.py](Evidence/Monitoring/summarize_sentry_export.py) | Local deterministic analysis script | No network/app operations; private input required only to rerun |
| EVD-MON-07 | [Evidence/Monitoring/README.md](Evidence/Monitoring/README.md) | Self-contained live evidence guide | Writer-facing guide and query/privacy boundary |
| EVD-MON-08 | [Evidence/Monitoring/validate_monitoring_evidence.py](Evidence/Monitoring/validate_monitoring_evidence.py) | Focused document/data validator for live update | Recalculates hashes/counters/durations and checks links |
| IMG-MON-01 | [Images/Monitoring/sentry-7d-overview.png](Images/Monitoring/sentry-7d-overview.png) | Sentry UI capture, 2026-12-24 | Fresh unmodified screenshot; 223 mixed received logs |
| IMG-MON-02 | [Images/Monitoring/sentry-v12-received-ocr.png](Images/Monitoring/sentry-v12-received-ocr.png) | Sentry UI capture, 2026-12-24 | Fresh unmodified screenshot; v12 filter and real OCR attributes |

Use [the focused validator](Evidence/Monitoring/validate_monitoring_evidence.py) for this live update. The original validator hard-codes its old HEAD/origin-main/clean-tree invariants and overwrites its historical narrative; those are not acceptance conditions for the authorized live fetch and preserved private dirty files.

## Synthetic usability template (not evaluation evidence)

| Source ID | Document | Original Source | Local Path | Report Section | Source Type | Verification Status |
|---|---|---|---|---|---|---|
| SRC-UX-SYN-01 | Synthetic participant profiles | Owner-supplied illustrative table,2026-12-25 | [participant-profiles.synthetic.md](<Usability Survey/participant-profiles.synthetic.md>) | Methodology example only; excluded from results | Synthetic template | Affiliations/builds/participation unverified; no mapping to existing feedback |

## Owner clarification sources ? 2026-12-25

- [Recruitment method](<Usability Survey/recruitment-method.md>): owner-provided convenience-sampling approach; not participant-level results.
- [Detailed Wiki allocation](Documents/Project_Management/wiki-04-MVP-Scope-and-Implementation-Plan.md): section Ph?n c?ng5th?nh vi?n; historical planned roles.
- [Wiki Home](Documents/Project_Management/wiki-Home.md): original roster; role discrepancy with detailed allocation explicitly noted in Plan.

Release identities and CI configuration are already available; backend and submission links are owner-deferred.

- [SRC-PM-ALLOCATION-01 ? Team allocation](Documents/Project_Management/team-allocation.md): detailed Wiki roles selected by owner; User survey added as a shared task of all five members. Use for4.4/6.2.

## Course AI policy supplied by owner

[SRC-ASG-AI-01: Section5 AI/authorship/contribution policy](Documents/AI_Assistance/course-policy-excerpt.md), copied unchanged from tmp.md. This is a policy excerpt, not a new individual contribution record or the complete assignment rubric.
