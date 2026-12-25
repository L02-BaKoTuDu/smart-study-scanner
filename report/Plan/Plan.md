# Completion update — 2026-12-25

Integrated owner-supplied AI policy excerpt from tmp.md. Filled obsolete TODOs with evidence-scoped narrative; retained submission links placeholder. Wiki allocation remains the member-responsibility source; no new individual contribution table was present in tmp.md. Retain accurate L3 disclosure and do not treat illustrative participants or policy examples as actual results.

# Report writing checkpoint — 2026-12-25

Completed Vietnamese report sources in report/main.tex and section/, reusing the collected latest report. Integrated Sentry223-log snapshot/two real screenshots, owner-selected Wiki allocation and shared User survey/convenience recruitment. Illustrative participant profiles are excluded from actual results. Submission/backend links remain deferred for owner completion; other unavailable measurements remain explicitly qualified. PDF built with pdflatex; no application code changed.

# Confirmed allocation policy ? 2026-12-25

Owner selects the detailed Wiki allocation as the report authority. Use [team-allocation.md](Documents/Project_Management/team-allocation.md) for section4.4 and cross-reference it in6.2. **User survey is a shared task of all five members**, with direct friend recruitment/feedback collection and team consolidation. Do not assign the survey exclusively to one member or invent individual respondent counts.

This resolves the earlier Home-versus-detailed-Wiki role ambiguity: ??ng Th?nh Duy ?an handles Search UX/Landing Page; Tr?n Tr?ng Ngh?a handles Backend/Analytics/Docs. Older requests below to choose between those role tables are superseded. Completed contribution claims remain separate from responsibility allocation.

---

# Owner clarification and revised priorities ? 2026-12-25

This checkpoint supersedes older blanket statements that recruitment approach, responsibility allocation, release identity or CI configuration are missing.

- Recruitment: team members directly invited friends and each member handled this work. Use [recruitment-method.md](<Usability Survey/recruitment-method.md>) in6.2; describe convenience sampling and its limits. Existing feedback is available. Specific profiles/consent/session/task outcomes still require actual records; illustrative affiliations/builds remain unverified.
- Responsibilities: use [Wiki scope/allocation](Documents/Project_Management/wiki-04-MVP-Scope-and-Implementation-Plan.md), section ?Ph?n c?ng 5 th?nh vi?n?. [Wiki Home](Documents/Project_Management/wiki-Home.md) has conflicting role assignments for ?an/Ngh?a; do not silently merge them. The detailed allocation lists ?an=Search UX/Landing, Ngh?a=Backend/Analytics/Docs. It is planned allocation, distinct from actual implemented contributions/AI disclosure; reconcile when writing4.4.
- APK/SHA: already recorded in GitHub release sources and local release documentation. Reuse those identities; do not classify them as absent or require a new APK. Live tag/source/asset reconciliation is a separate optional verification step, not evidence that hashes are missing.
- CI: existing YAML and copied configuration are available for5.6. Describe configured checks directly; claim an individual run passed only with its result. No need to recreate CI or repeat builds for report preparation.
- Backend deployment/current links and submission/promotion links: explicitly deferred by the owner; keep named TODO placeholders for later. Do not block supported technical drafting on them.

Next: update the relevant methodology/contribution/release/CI sections from these sources, then obtain the deferred links. Preserve current report files until report editing is requested. Do not fabricate participant identities, measurements or review outcomes.

---

# Usability evidence clarification ? 2026-12-25

Existing feedback sources are already available in `Usability Survey/`: survey.md, feedback-traceability.md, post-m7-improvements.md and participant-protocol.md. No separate Usability_Survey folder is required. Statements below asking the owner to locate that folder are superseded.

The owner supplied [synthetic participant profiles](<Usability Survey/participant-profiles.synthetic.md>) for P01?P05 (HCMUT/UEH/UEL/USSH; illustrative builds9?12). **These are synthetic examples, not verified participants.** Do not count them toward the external-participant requirement, assign existing feedback to these IDs, or present their affiliations/builds as actual results.

For sections6.2?6.3/6.6 and AppendicesD/E, use existing qualitative feedback with its limitations. Real recruitment/consent/session/build/task records remain to be verified; do not replace them with illustrative metadata. Sections7.1?7.4 may use the existing feedback?implementation mapping without claiming a new participant study. A final report may omit the synthetic table entirely; if included as a form example, label it explicitly and exclude it from results.

---

# Updated execution checkpoint ? 2026-12-25

This checkpoint supersedes older missing-evidence/readiness statements below. Do not rerun prepare_workspace.py: it freezes an obsolete v10 snapshot.

- Current report source/PDF is preserved separately in Evidence/Latest_Report/, from cached origin/main ad94dd0. Existing report/section and main.tex were not overwritten. The completed Vietnamese report is available for comparison, not a blank chapter scaffold.
- Monitoring resources from fcdd30f (origin/report) are now present: Documents/Monitoring/sentry-live-evidence-2026-12-24.md, Evidence/Monitoring/ CSV/JSON and Images/Monitoring/ screenshots. 223 received logs, including32 v12 logs, are technical evidence; they are not participant counts.
- Architecture, benchmark runner/test and v11/v12 QA notes are copied into Evidence/Current_Mobile/. Benchmark results are already in Documents/Project_Management/progress-history.md:110 processed,109 scored,CER0.448,WER0.607,keyword recall0.593. Raw labels/corpus are separate from these available results.
- The requested report/Usability_Survey directory was not found in the current checkout or cached origin/main/origin/report trees. Existing qualitative feedback is at Usability Survey/survey.md (four records). Preserve it; do not assume four participants or declare the external study complete. When the user supplies the intended folder, index its actual records before reassessing evaluation gaps.

## Revised next work

1. Compare Latest_Report chapters with current resources; integrate Sentry figures/tables into the actual report only during report-editing work. Avoid rewriting already completed architecture/testing chapters.
2. Review v11 automatic diagnostics and v12 UI behavior; replace obsolete blanket claims that all current releases are session-opt-in or v10-only.
3. Reconcile user feedback from the intended Usability_Survey folder once located. Use existing qualitative feedback immediately; participant methodology/denominators remain unresolved until actual files are inspected.
4. Confirm official assignment, contributions, release/CI/deployment links and promotion deliverables against the latest report; do not repeat the old missing checklist as current fact.
5. Rebuild/validate PDF after actual report changes, not for this resource-only update.

Reference manifest: Evidence/current-resource-index.json. All copied assets are original Git blobs; no app edits, builds, branch merges or remote fetch were performed.

---

# Master report writing plan

Preparation only,2026-12-24. **Do not interpret this plan as the final report.** Start with [Source_Index.md](Source_Index.md), [repository state](Documents/Project_Management/repository-state.md) and the selected work package. Subsequent writers operate entirely inside report/; original code paths in references are provenance, not required reading. Local material is sufficient for supported technical writing except explicit gaps below.

## Baseline and source precedence

Report checkout `cfac5fcf4d9d` is M4-based; primary implementation snapshot is cached origin/main `7f0fdf2cf5a5e8f1cb890d206ed821d98ab069ac` (M5–M7/v10). No live remote refresh was performed. Prior Placeholder/Noop/M4 screenshots are historical; current source binds ML Kit, public Catalog and consented manual monitoring. v10 source merge supersedes old pending-push statements, but does not independently verify the release tag/asset relationship.

Sources in Documents are exact snapshots or labelled implementation-derived notes. Use current-code notes → latest artifact/QA checkpoints → historical narrative → normative specification. Never silently convert plans, source inspection, team declarations, internal audit or Fake tests into freshly verified production/user-study results. Official assignment primary source remains missing; [provisional checklist](Assignment/requirements-and-gaps.md) is not a rubric.

## Practical execution order and ownership

No parallel agents were launched for this task. These work packages allow later writers/team members to work independently with disjoint output files; this is a plan, not authorization to outsource assessed student work. Use official course policy once supplied.

| Package | Scope / output relative to report/ | Main inputs (resolve via index) | Dependencies / review |
|---|---|---|---|
| WP0 evidence unblock | Official brief, study, contributor confirmations, private-safe exports; update Plan sources only | Assignment checklist; consolidated gaps; survey/protocol | Owner obtains human/external evidence. Does not block bounded technical drafting. Privacy/source review required. |
| WP1 product | Chapter1 → section/1_overview.tex | SRC-PROD-01–04; SRC-STATE-01; SRC-UX-05 | After scope reconciliation; technical owner checks implemented/partial/future classification. |
| WP2 implementation | Chapter2 → section/2_architecture.tex | SRC-ARCH-03; SRC-MOB-02–04; SRC-BE-03; SRC-MON-03; configs | Can parallel WP1/3/4. Own technical mechanisms; no repeated test-results narrative. Architecture reviewer checks all boundaries. |
| WP3 experience | Chapter3 → section/3_UX.tex | SRC-MOB-04; SRC-IMG-01; SRC-UX-03/05; current screens TODO | After UI baseline/screens; owns flow/screens, not subjective evaluation. UX/technical review. |
| WP4 process and disclosure | Chapters4/8 → section/4_development.tex, section/8_AI_usage.tex | SRC-PM-04; EVD-GIT-01; SRC-AI-01–04 | Human contributions/policy gaps must remain TODO. Member confirmation required; no inferred effort. |
| WP5 verification/release | Chapter5 + Appendices A/B/C inputs → section/5_testing_deploy.tex | SRC-TEST-06; SRC-CI-01; SRC-REL-01–03; SRC-BE-03 | WP2 identifiers; owns tests/build/device/deploy, not monitoring interpretation. Artifact/QA review. |
| WP6 evaluation/improvement | Chapters6/7 + Appendices D/E/F/G inputs → section/6_evaluation.tex, section/7_problems.tex | SRC-UX-01–05; SRC-MON-02/03; SRC-TEST-06 | Quantitative claims blocked by study/metrics gaps; qualitative/engineering account may proceed. Methods/privacy review. |
| WP7 assembly | main.tex/front matter/conclusion/references; section/9_appendix.tex | All reviewed packages; source index; SRC-REF-01 | Last. Single editor owns shared files, labels/references/terminology/PDF assembly. Do not overwrite existing template without writing authorization. |

Each package acceptance: complete owned subsections, indexed traceable sources, explicit unresolved TODOs, qualified evidence/version/engine, no duplicated chapter responsibility, no fabricated values. Review technical facts and privacy before assembly. Final report/PDF creation and app changes are outside this preparation task.

## Common writing and evidence rules

- Formal academic English and consistent technical terminology. Existing Vietnamese source text is evidence; translate faithfully, distinguish paraphrase from verbatim feedback. Avoid generic textbook filler or repeating Assignments1/2.
- Use exact subsection numbering below and existing report/section output filenames. Paths in the plan are relative to report/Plan unless an output explicitly says relative to report/. Do not copy final prose from this plan without student review/disclosure.
- Code/config facts cite indexed sources and the snapshot. Checkpoint results cite version/device/engine/method and whether owner-reported. No claim of fresh393 tests, received participant metrics or independent human review.
- Keep raw detailed records in appendices; no private participant contacts, credentials, keys, DSNs, raw telemetry envelopes or unredacted dashboard exports. Public APK/certificate hashes are identity evidence.
- Explicit markers: TODO(GAP-ID: owner/action). Never turn an unavailable requirement/source into a completed deliverable. READY means enough evidence to write the bounded subsection, not that product/course acceptance passed. PARTIAL means accurate restricted drafting possible; BLOCKED means required primary result cannot be responsibly supplied.
- Figure captions include provenance/date/version/engine and historical/design/actual status. Logo is an asset, not an app screenshot. Use only images in inventory or newly supplied consented evidence; do not fabricate missing visuals/results.
- Chapter2 owns mechanics;3 owns interfaces/flows;4 owns process/roles;5 owns validation and deployment;6 owns evaluation/monitoring analysis;7 owns evidence→priority→change→retest;8 owns AI disclosure. Cross-reference rather than repeat.
- Every subsection must meet its row's acceptance rule: required content present; every factual claim traceable to listed source; figures/tables captioned; missing items remain explicit; dependencies consistent. Completion of a plan row must not certify unrelated acceptance gates.
- Subsection related-section references are editorial cross-references, not hard scheduling prerequisites. Hard writing dependencies are the local source bundle and any explicit missing primary data; WP7 assembly waits for reviewed package outputs. This avoids circular scheduling between mutually explaining architecture, product and results sections.

## Front matter writing plan

### FM-01. Cover Page

- **Status:** PARTIAL.
- **Writing objective:** Present cover page accurately within the evidence boundary.
- **Required content:** Use actual product/course/group/title/submission date; confirm all identifiers.
- **Sources and local references:** [SRC-PROD-01](Documents/Product/current-readme.md); [SRC-PM-04](Documents/Project_Management/contributions-and-process.md); [SRC-ASG-01](Assignment/requirements-and-gaps.md).
- **Required figures/tables:** Cover/logo; existing report/hcmut.png remains template asset.
- **Available evidence:** Current cover skeleton and brand asset.
- **Missing information/evidence:** Official brief and verified student IDs.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** WP0; WP1.
- **Expected output (relative to report/):** `main.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### FM-02. Team Members

- **Status:** PARTIAL.
- **Writing objective:** Present team members accurately within the evidence boundary.
- **Required content:** List confirmed names/IDs and group; do not repeat placeholder duplicate IDs.
- **Sources and local references:** [SRC-PM-04](Documents/Project_Management/contributions-and-process.md); [SRC-AI-01](Documents/AI_Assistance/root-statement.md).
- **Required figures/tables:** Team table.
- **Available evidence:** Roster/declarations.
- **Missing information/evidence:** Member-confirmed IDs and individual role review.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** WP4.
- **Expected output (relative to report/):** `main.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### FM-03. Executive Summary

- **Status:** PARTIAL.
- **Writing objective:** Present executive summary accurately within the evidence boundary.
- **Required content:** Summarize delivered scope, methods, qualified findings and remaining evidence; write last.
- **Sources and local references:** [SRC-STATE-01](Documents/Project_Management/repository-state.md); [SRC-TEST-06](Documents/Testing/evidence-summary.md); [SRC-UX-05](<Usability Survey/feedback-traceability.md>); [SRC-MON-03](Documents/Monitoring/implemented-monitoring-and-results.md).
- **Required figures/tables:** No additional figure.
- **Available evidence:** Code and limited findings.
- **Missing information/evidence:** Final study/metrics if claimed.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** WP1–6.
- **Expected output (relative to report/):** `main.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### FM-04. Table of Contents

- **Status:** READY.
- **Writing objective:** Present table of contents accurately within the evidence boundary.
- **Required content:** Generate from final reviewed section hierarchy; retain8chapters/appendices.
- **Sources and local references:** [SRC-PLAN-01](Sections.md).
- **Required figures/tables:** Generated ToC.
- **Available evidence:** Provided outline and existing LaTeX structure.
- **Missing information/evidence:** None; final writing dependency only.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** WP7.
- **Expected output (relative to report/):** `main.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### FM-05. List of Figures

- **Status:** READY.
- **Writing objective:** Present list of figures accurately within the evidence boundary.
- **Required content:** Generate from actually included captioned figures; exclude missing placeholders.
- **Sources and local references:** [SRC-IMG-01](Images/Inventory.md).
- **Required figures/tables:** Generated list.
- **Available evidence:** Historical inventory/current logo.
- **Missing information/evidence:** Current UI figures TODO.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** WP2/3/5/6.
- **Expected output (relative to report/):** `main.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### FM-06. List of Tables

- **Status:** READY.
- **Writing objective:** Present list of tables accurately within the evidence boundary.
- **Required content:** Generate from final numbered tables; keep result vs configuration distinction.
- **Sources and local references:** [SRC-PLAN-01](Sections.md); [SRC-TEST-06](Documents/Testing/evidence-summary.md).
- **Required figures/tables:** Generated list.
- **Available evidence:** Planned table inventory.
- **Missing information/evidence:** Final tables not written yet.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** WP1–6.
- **Expected output (relative to report/):** `main.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

## CHAPTER 1. PRODUCT OVERVIEW

### 1.1. Product Introduction

- **Status:** READY.
- **Writing objective:** Present product introduction accurately within the evidence boundary.
- **Required content:** Introduce the Android study-photo organizer, searchable OCR notes and local-first value.
- **Sources and local references:** [SRC-PROD-01](Documents/Product/current-readme.md); [SRC-MOB-04](Documents/Mobile/flows-and-ui.md).
- **Required figures/tables:** Product flow figure; no current screen available.
- **Available evidence:** Latest product description/code summary.
- **Missing information/evidence:** None for a bounded introduction.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.1.
- **Expected output (relative to report/):** `section/1_overview.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 1.2. Problem Statement

- **Status:** READY.
- **Writing objective:** Present problem statement accurately within the evidence boundary.
- **Required content:** Explain retrieval and lecture-photo organization problems; separate hypotheses from current evaluation.
- **Sources and local references:** [SRC-PROD-02](Documents/Product/assignment1-direction.md); [SRC-PROD-03](Documents/Product/assignment1-research.md); [SRC-UX-01](<Usability Survey/survey.md>).
- **Required figures/tables:** Problem/evidence table.
- **Available evidence:** Historical discovery and four qualitative records.
- **Missing information/evidence:** No representative prevalence or time-saving measurements.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 1.1.
- **Expected output (relative to report/):** `section/1_overview.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 1.3. Target Users

- **Status:** READY.
- **Writing objective:** Present target users accurately within the evidence boundary.
- **Required content:** Describe student target group and study context; avoid treating feedback records as recruited participants.
- **Sources and local references:** [SRC-PROD-02](Documents/Product/assignment1-direction.md); [SRC-PROD-03](Documents/Product/assignment1-research.md).
- **Required figures/tables:** Target-context table.
- **Available evidence:** Assignment1 discovery materials.
- **Missing information/evidence:** Demographic study evidence unavailable.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 1.2.
- **Expected output (relative to report/):** `section/1_overview.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 1.4. Value Proposition

- **Status:** READY.
- **Writing objective:** Present value proposition accurately within the evidence boundary.
- **Required content:** Link offline capture, subject organization and text retrieval to supported needs; qualify OCR quality.
- **Sources and local references:** [SRC-PROD-01](Documents/Product/current-readme.md); [SRC-PROD-03](Documents/Product/assignment1-research.md); [SRC-MOB-03](Documents/Mobile/ocr-integration.md).
- **Required figures/tables:** Value/feature/evidence table.
- **Available evidence:** Implemented flows plus qualitative positive themes.
- **Missing information/evidence:** No validated market or satisfaction uplift.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 1.2; 1.5.
- **Expected output (relative to report/):** `section/1_overview.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 1.5. Final MVP Scope

- **Status:** READY.
- **Writing objective:** Present final mvp scope accurately within the evidence boundary.
- **Required content:** Classify implemented M0–M7/v10 features, known partial gates and future auth/sync/export; switches stay Off.
- **Sources and local references:** [SRC-PROD-04](Documents/Product/mvp-specification.md); [SRC-STATE-01](Documents/Project_Management/repository-state.md); [SRC-MOB-04](Documents/Mobile/flows-and-ui.md); [SRC-REL-01](Documents/Release/v10-validation.md).
- **Required figures/tables:** Implemented/partial/future matrix.
- **Available evidence:** Current implementation and recorded v10 validation.
- **Missing information/evidence:** Official final acceptance/rubric needs ASG-PRIMARY.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2; 5.10.
- **Expected output (relative to report/):** `section/1_overview.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 1.6. Changes from Assignment 1

- **Status:** PARTIAL.
- **Writing objective:** Present changes from assignment 1 accurately within the evidence boundary.
- **Required content:** Compare discovery/planned stack to current Expo/SQLite/manual-DI/Catalog scope; do not invent original submission contents.
- **Sources and local references:** [SRC-PROD-02](Documents/Product/assignment1-direction.md); [SRC-PROD-04](Documents/Product/mvp-specification.md); [SRC-ARCH-03](Documents/Architecture/implemented-system.md).
- **Required figures/tables:** Before/current/source comparison.
- **Available evidence:** Historical discovery and scope specification.
- **Missing information/evidence:** Submitted Assignment1 report/baseline not available.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 1.5; 2.2.
- **Expected output (relative to report/):** `section/1_overview.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

## CHAPTER 2. SYSTEM ARCHITECTURE AND IMPLEMENTATION

### 2.1. System Architecture Overview

- **Status:** READY.
- **Writing objective:** Present system architecture overview accurately within the evidence boundary.
- **Required content:** Describe Android local core, optional Catalog backend and consented Sentry boundaries.
- **Sources and local references:** [SRC-ARCH-03](Documents/Architecture/implemented-system.md); [SRC-BE-03](Documents/Backend/implemented-api-and-catalog.md); [SRC-MON-03](Documents/Monitoring/implemented-monitoring-and-results.md).
- **Required figures/tables:** Code-derived system diagram (to render); boundary table.
- **Available evidence:** Inspected graph/source hashes.
- **Missing information/evidence:** Architecture diagram image missing; generate later from cited facts.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 1.5.
- **Expected output (relative to report/):** `section/2_architecture.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 2.2. Technology Stack

- **Status:** READY.
- **Writing objective:** Present technology stack accurately within the evidence boundary.
- **Required content:** List manifest-compatible versions and actual components; exclude planned Room/Zustand/Firebase/Detox.
- **Sources and local references:** [SRC-ARCH-03](Documents/Architecture/implemented-system.md); [CFG-01](Evidence/Configuration/mobile__package.json); [CFG-02](Evidence/Configuration/backend__package.json).
- **Required figures/tables:** Stack/version/purpose table.
- **Available evidence:** Exact package/config copies.
- **Missing information/evidence:** Installed patch versions beyond declared ranges not independently captured.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.1.
- **Expected output (relative to report/):** `section/2_architecture.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 2.3. Mobile Application Architecture

- **Status:** READY.
- **Writing objective:** Present mobile application architecture accurately within the evidence boundary.
- **Required content:** Explain Presentation/Domain/Data, public contracts, factories/manual DI and disposal direction.
- **Sources and local references:** [SRC-ARCH-03](Documents/Architecture/implemented-system.md); [SRC-ARCH-02](Documents/Architecture/implementation-decisions.md); [EVD-CODE-01](Evidence/inspected-code.json).
- **Required figures/tables:** Module/layer diagram (to render).
- **Available evidence:** Current graph and symbol/hash ledger.
- **Missing information/evidence:** No original approved architecture diagram export.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.1–2.2.
- **Expected output (relative to report/):** `section/2_architecture.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 2.4. Backend Architecture and Web Services

- **Status:** READY.
- **Writing objective:** Present backend architecture and web services accurately within the evidence boundary.
- **Required content:** Explain Express/Mongoose/routes/models, public read/optional key write, Catalog-only app integration.
- **Sources and local references:** [SRC-BE-01](Documents/Backend/backend-readme.md); [SRC-BE-02](Documents/Backend/api-documentation.md); [SRC-BE-03](Documents/Backend/implemented-api-and-catalog.md).
- **Required figures/tables:** 16-operation API and model table.
- **Available evidence:** Code-derived API, original contract and deploy config.
- **Missing information/evidence:** Do not claim live availability or full document sync.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.1; Appendix B.
- **Expected output (relative to report/):** `section/2_architecture.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 2.5. Data Flow and State Management

- **Status:** READY.
- **Writing objective:** Present data flow and state management accurately within the evidence boundary.
- **Required content:** Trace capture draft→receipt Save→OCR/CAS→FTS→Search→Preview; hooks/subscriptions vs applied search criteria.
- **Sources and local references:** [SRC-MOB-02](Documents/Mobile/storage-state-and-search.md); [SRC-MOB-03](Documents/Mobile/ocr-integration.md); [SRC-MOB-04](Documents/Mobile/flows-and-ui.md).
- **Required figures/tables:** Flow/state transition table.
- **Available evidence:** SQLite/schema/runner/model inspection.
- **Missing information/evidence:** No universal latency or correctness proof from static inspection.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.3; 2.6–2.7.
- **Expected output (relative to report/):** `section/2_architecture.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 2.6. Local Storage and Offline-first Strategy

- **Status:** READY.
- **Writing objective:** Present local storage and offline-first strategy accurately within the evidence boundary.
- **Required content:** Explain FTS5 schema, v2 batch migration, image leases, write coordination, receipts/GC and optional network.
- **Sources and local references:** [SRC-MOB-02](Documents/Mobile/storage-state-and-search.md); [SRC-BE-03](Documents/Backend/implemented-api-and-catalog.md).
- **Required figures/tables:** Schema and transaction-boundary diagram (to render).
- **Available evidence:** Inspected migrations/storage; recorded restart tests.
- **Missing information/evidence:** No cloud backup/sync; local data preservation is limited by uninstall/device loss.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.5.
- **Expected output (relative to report/):** `section/2_architecture.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 2.7. OCR Engine Design and Integration

- **Status:** READY.
- **Writing objective:** Present ocr engine design and integration accurately within the evidence boundary.
- **Required content:** Describe actual ML Kit factory binding/contract/native lease limits and worker; distinguish Fake/Placeholder history.
- **Sources and local references:** [SRC-MOB-03](Documents/Mobile/ocr-integration.md); [SRC-REL-02](Documents/Release/m7-integration.md); [SRC-TEST-06](Documents/Testing/evidence-summary.md).
- **Required figures/tables:** Engine/lifecycle state table.
- **Available evidence:** Current code plus corrected benchmark narrative.
- **Missing information/evidence:** Quality target unassessed; raw benchmark absent; explicitly report limitations.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.3; 2.6.
- **Expected output (relative to report/):** `section/2_architecture.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 2.8. Mobile-Specific Considerations

- **Status:** READY.
- **Writing objective:** Present mobile-specific considerations accurately within the evidence boundary.
- **Required content:** Explain permissions, background pause/recovery, private files, <=16M camera sizes, font/ABI/API33/34 scope.
- **Sources and local references:** [SRC-MOB-04](Documents/Mobile/flows-and-ui.md); [SRC-MOB-03](Documents/Mobile/ocr-integration.md); [SRC-REL-01](Documents/Release/v10-validation.md); [SRC-MON-02](Documents/Monitoring/m7-monitoring-release.md).
- **Required figures/tables:** Device/permission/resource handling table.
- **Available evidence:** Code and version-specific emulator/owner physical records.
- **Missing information/evidence:** No iOS or broad hardware generalization; latest raw screen records missing.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.5–2.7; 5.4.
- **Expected output (relative to report/):** `section/2_architecture.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 2.9. Security and Privacy

- **Status:** READY.
- **Writing objective:** Present security and privacy accurately within the evidence boundary.
- **Required content:** Describe private storage/backup policy, bounded input, no content telemetry, historical v9/v10 session consent versus v11/v12 automatic diagnostics, public Catalog and backend API-key limits.
- **Sources and local references:** [SRC-MOB-02](Documents/Mobile/storage-state-and-search.md); [SRC-BE-03](Documents/Backend/implemented-api-and-catalog.md); [SRC-MON-04](Documents/Monitoring/sentry-live-evidence-2026-12-24.md); [SRC-MON-05](Documents/Monitoring/v11-diagnostics-release.md); [CFG-03](Evidence/Configuration/mobile__app.config.js).
- **Required figures/tables:** Data/permission/remote-payload table.
- **Available evidence:** Config/code; small recorded final-wire audit.
- **Missing information/evidence:** Avoid claiming penetration/security certification or no logging anywhere.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.4; 6.4.
- **Expected output (relative to report/):** `section/2_architecture.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 2.10. Technical Decisions and Architectural Trade-offs

- **Status:** READY.
- **Writing objective:** Present technical decisions and architectural trade-offs accurately within the evidence boundary.
- **Required content:** Justify explicit ports/manual DI/offline source-of-truth, receipts/GC, FTS/foreground worker and bounded telemetry using decisions/evidence.
- **Sources and local references:** [SRC-ARCH-02](Documents/Architecture/implementation-decisions.md); [SRC-ARCH-03](Documents/Architecture/implemented-system.md); [SRC-MOB-02](Documents/Mobile/storage-state-and-search.md); [SRC-MON-03](Documents/Monitoring/implemented-monitoring-and-results.md).
- **Required figures/tables:** Decision/trade-off/limitation table.
- **Available evidence:** Decision records and actual structures.
- **Missing information/evidence:** Do not invent team rationale beyond existing records.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.3–2.9.
- **Expected output (relative to report/):** `section/2_architecture.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

## CHAPTER 3. USER EXPERIENCE

### 3.1. UI/UX Design Overview

- **Status:** PARTIAL.
- **Writing objective:** Present ui/ux design overview accurately within the evidence boundary.
- **Required content:** Describe implemented tokens/four tabs/brand/help; attribute AI logo generation.
- **Sources and local references:** [SRC-MOB-04](Documents/Mobile/flows-and-ui.md); [SRC-AI-03](Documents/AI_Assistance/logo-provenance.md); [SRC-REL-01](Documents/Release/v10-validation.md); [SRC-IMG-01](Images/Inventory.md).
- **Required figures/tables:** Current logo; UI principles table.
- **Available evidence:** Actual brand asset and inspected screen structure.
- **Missing information/evidence:** Assignment2 Figma/design exports and latest UI screenshots missing.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 1.3; 3.3.
- **Expected output (relative to report/):** `section/3_UX.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 3.2. Main User Flows

- **Status:** READY.
- **Writing objective:** Present main user flows accurately within the evidence boundary.
- **Required content:** Walk Capture/Gallery/Review/Save, Batch, Subject, Search, Preview, Catalog, Settings/Privacy with failures.
- **Sources and local references:** [SRC-MOB-04](Documents/Mobile/flows-and-ui.md); [SRC-MOB-02](Documents/Mobile/storage-state-and-search.md); [SRC-BE-03](Documents/Backend/implemented-api-and-catalog.md).
- **Required figures/tables:** Flow diagram (to render); scenario table.
- **Available evidence:** Inspected screen and route behavior.
- **Missing information/evidence:** Figures can be generated from code; do not label historical UI as v10.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.5.
- **Expected output (relative to report/):** `section/3_UX.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 3.3. Implemented User Interfaces

- **Status:** PARTIAL.
- **Writing objective:** Present implemented user interfaces accurately within the evidence boundary.
- **Required content:** Plan version-labelled captures of all current principal screens; separate historical screenshots and current brand asset.
- **Sources and local references:** [SRC-MOB-04](Documents/Mobile/flows-and-ui.md); [SRC-IMG-01](Images/Inventory.md); [SRC-REL-01](Documents/Release/v10-validation.md).
- **Required figures/tables:** Current v10 screen plate required.
- **Available evidence:** Historical M1/PR screenshots, no v10 screen plate.
- **Missing information/evidence:** Fresh or owner-supplied v10 screenshots required.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 3.1–3.2.
- **Expected output (relative to report/):** `section/3_UX.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 3.4. Interaction and UI State Handling

- **Status:** READY.
- **Writing objective:** Present interaction and ui state handling accurately within the evidence boundary.
- **Required content:** Describe loading/empty/error/retry/cancel, stale query suppression, persistent batch and retained Search context.
- **Sources and local references:** [SRC-MOB-02](Documents/Mobile/storage-state-and-search.md); [SRC-MOB-04](Documents/Mobile/flows-and-ui.md); [SRC-TEST-06](Documents/Testing/evidence-summary.md).
- **Required figures/tables:** State/recovery table.
- **Available evidence:** Code-derived interaction contracts and tests narratives.
- **Missing information/evidence:** No claim all devices/accessibility standards are fully validated.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.5; 3.2.
- **Expected output (relative to report/):** `section/3_UX.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 3.5. Changes from Assignment 2

- **Status:** PARTIAL.
- **Writing objective:** Present changes from assignment 2 accurately within the evidence boundary.
- **Required content:** Compare only supplied design baseline; separate post-M7 logo/Settings/help changes and unimplemented sync switches.
- **Sources and local references:** [SRC-UX-03](<Usability Survey/post-m7-improvements.md>); [SRC-UX-05](<Usability Survey/feedback-traceability.md>); [SRC-MOB-04](Documents/Mobile/flows-and-ui.md).
- **Required figures/tables:** Design→implemented→feedback change table.
- **Available evidence:** Post-M7 change record/current code.
- **Missing information/evidence:** Actual Assignment2 prototype/report/exports unavailable.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 3.1; 7.3.
- **Expected output (relative to report/):** `section/3_UX.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

## CHAPTER 4. DEVELOPMENT PROCESS AND TEAM CONTRIBUTIONS

### 4.1. Development Methodology

- **Status:** READY.
- **Writing objective:** Present development methodology accurately within the evidence boundary.
- **Required content:** Describe actual staged feature workflow, local verification and later authorized Git delivery, without inventing sprint ceremonies.
- **Sources and local references:** [SRC-PM-01](Documents/Project_Management/development-workflow.md); [SRC-PM-02](Documents/Project_Management/progress-history.md); [SRC-PM-04](Documents/Project_Management/contributions-and-process.md).
- **Required figures/tables:** Workflow and milestone table.
- **Available evidence:** Workflow records/local merge ancestry.
- **Missing information/evidence:** No validated sprint velocity or meeting records.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 4.2.
- **Expected output (relative to report/):** `section/4_development.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 4.2. Project Management

- **Status:** PARTIAL.
- **Writing objective:** Present project management accurately within the evidence boundary.
- **Required content:** Map M0–M7 original PR scope IDs and actual merges; attribute17-card board record as historical.
- **Sources and local references:** [SRC-PM-02](Documents/Project_Management/progress-history.md); [SRC-PM-04](Documents/Project_Management/contributions-and-process.md); [EVD-GIT-01](Evidence/git-history.txt); [SRC-STATE-01](Documents/Project_Management/repository-state.md).
- **Required figures/tables:** Milestone/dependency/status table.
- **Available evidence:** Recorded board narrative and local Git history.
- **Missing information/evidence:** Current board snapshot, assignment ownership and exact live status missing.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 1.5; 4.3.
- **Expected output (relative to report/):** `section/4_development.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 4.3. GitHub Collaboration and Development Workflow

- **Status:** PARTIAL.
- **Writing objective:** Present github collaboration and development workflow accurately within the evidence boundary.
- **Required content:** Describe feature branches/merge commits and configured CI; do not equate merge titles with successful CI or approval records.
- **Sources and local references:** [EVD-GIT-01](Evidence/git-history.txt); [SRC-CI-01](Documents/CI_CD/implemented-pipelines.md); [SRC-PM-04](Documents/Project_Management/contributions-and-process.md).
- **Required figures/tables:** Feature commit→merge→original scope mapping.
- **Available evidence:** Local cached ancestry and YAML.
- **Missing information/evidence:** Live PR discussions/approval/run evidence not collected.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 4.1; 5.6.
- **Expected output (relative to report/):** `section/4_development.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 4.4. Team Responsibilities and Individual Contributions

- **Status:** PARTIAL.
- **Writing objective:** Present team responsibilities and individual contributions accurately within the evidence boundary.
- **Required content:** Use team declaration for named contributions, request confirmation for remaining roles/IDs; separate AI and Git identities.
- **Sources and local references:** [SRC-PM-04](Documents/Project_Management/contributions-and-process.md); [SRC-AI-01](Documents/AI_Assistance/root-statement.md); [EVD-GIT-01](Evidence/git-history.txt).
- **Required figures/tables:** Member/scope/evidence/confirmation matrix.
- **Available evidence:** Team AI disclosure and commit authors.
- **Missing information/evidence:** Confirmed individual work, IDs and review attestations missing.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 8.3; front matter.
- **Expected output (relative to report/):** `section/4_development.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 4.5. Development Challenges and Solutions

- **Status:** READY.
- **Writing objective:** Present development challenges and solutions accurately within the evidence boundary.
- **Required content:** Explain path-length/clipboard/work notifications/blank reference scoring and >16M camera fixes with evidence and limits.
- **Sources and local references:** [SRC-TEST-06](Documents/Testing/evidence-summary.md); [SRC-MOB-03](Documents/Mobile/ocr-integration.md); [SRC-MON-02](Documents/Monitoring/m7-monitoring-release.md); [SRC-ARCH-02](Documents/Architecture/implementation-decisions.md).
- **Required figures/tables:** Defect→cause→fix→check table.
- **Available evidence:** Recorded failure/fix histories.
- **Missing information/evidence:** Avoid unsupported claims of independent discovery or universal fixes.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.10; 7.3–7.4.
- **Expected output (relative to report/):** `section/4_development.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

## CHAPTER 5. TESTING, DEPLOYMENT AND RELEASE

### 5.1. Testing Strategy

- **Status:** READY.
- **Writing objective:** Present testing strategy accurately within the evidence boundary.
- **Required content:** Explain layered/static/host/native/physical/privacy/build verification and which boundaries are mocked.
- **Sources and local references:** [SRC-TEST-02](Documents/Testing/test-foundation.md); [SRC-TEST-05](Documents/Testing/verification-policy.md); [SRC-TEST-06](Documents/Testing/evidence-summary.md).
- **Required figures/tables:** Layer/environment/test matrix.
- **Available evidence:** Policies/config/tests and checkpoint notes.
- **Missing information/evidence:** A policy checklist is not a pass record.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.3; 2.9.
- **Expected output (relative to report/):** `section/5_testing_deploy.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 5.2. Automated Testing

- **Status:** READY.
- **Writing objective:** Present automated testing accurately within the evidence boundary.
- **Required content:** Describe Jest/RNTL/SQLite host/backend Supertest/Mongo and build/privacy guards; report393/52 as recorded v10.
- **Sources and local references:** [SRC-TEST-06](Documents/Testing/evidence-summary.md); [CFG-08](Evidence/Configuration/mobile__jest.config.js); [CFG-09](Evidence/Configuration/backend__jest.config.js); [SRC-REL-01](Documents/Release/v10-validation.md).
- **Required figures/tables:** Suite type→scope→double table.
- **Available evidence:** Recorded source gate; exact test configs.
- **Missing information/evidence:** Raw v10 Jest and current backend coverage absent; thresholds are not achieved coverage.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 5.1.
- **Expected output (relative to report/):** `section/5_testing_deploy.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 5.3. Manual and End-to-End Testing

- **Status:** PARTIAL.
- **Writing objective:** Present manual and end-to-end testing accurately within the evidence boundary.
- **Required content:** Describe actual picker/consent/Save/OCR/Search/Preview/restart flows; distinguish Fake host, real engine and owner self-test.
- **Sources and local references:** [SRC-TEST-06](Documents/Testing/evidence-summary.md); [SRC-REL-01](Documents/Release/v10-validation.md); [SRC-UX-04](Documents/Testing/redmi-checklist.md); [SRC-MON-02](Documents/Monitoring/m7-monitoring-release.md).
- **Required figures/tables:** Scenario/result/artifact/method table.
- **Available evidence:** Recorded device checkpoints and checklist.
- **Missing information/evidence:** Latest raw JSON/XML/screenshots; precise timing-sensitive delete record missing.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 5.1; Appendix C.
- **Expected output (relative to report/):** `section/5_testing_deploy.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 5.4. Mobile Compatibility Testing

- **Status:** PARTIAL.
- **Writing objective:** Present mobile compatibility testing accurately within the evidence boundary.
- **Required content:** Present API33/34 clean and upgrade same v10 SHA, ARM64/x86_64 and Redmi owner-reported checks with qualifiers.
- **Sources and local references:** [SRC-REL-01](Documents/Release/v10-validation.md); [SRC-TEST-06](Documents/Testing/evidence-summary.md).
- **Required figures/tables:** Four-case emulator + physical matrix.
- **Available evidence:** Version-specific v10 QA narrative.
- **Missing information/evidence:** Raw install records unavailable; no wider Android/iOS claim.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 5.3; 5.8.
- **Expected output (relative to report/):** `section/5_testing_deploy.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 5.5. Testing Results and Identified Defects

- **Status:** READY.
- **Writing objective:** Present testing results and identified defects accurately within the evidence boundary.
- **Required content:** Report version-specific gates, real diacritic errors, camera fix and residual timing/quality/study limitations.
- **Sources and local references:** [SRC-TEST-06](Documents/Testing/evidence-summary.md); [SRC-MOB-03](Documents/Mobile/ocr-integration.md); [SRC-MON-02](Documents/Monitoring/m7-monitoring-release.md); [SRC-REL-01](Documents/Release/v10-validation.md).
- **Required figures/tables:** Defect/result/evidence table.
- **Available evidence:** Historical documented counts and known defects.
- **Missing information/evidence:** No fresh tests in prep; no fabricated coverage/quality target passes.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 5.2–5.4; 7.1.
- **Expected output (relative to report/):** `section/5_testing_deploy.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 5.6. CI/CD and Build Automation

- **Status:** PARTIAL.
- **Writing objective:** Present ci/cd and build automation accurately within the evidence boundary.
- **Required content:** Explain configured Android verification vs backend test/deploy/keepalive, secret guards and docs filters.
- **Sources and local references:** [SRC-CI-01](Documents/CI_CD/implemented-pipelines.md); [CFG-05](Evidence/Configuration/.github__workflows__android-ci.yml); [CFG-06](Evidence/Configuration/.github__workflows__backend.yml).
- **Required figures/tables:** Pipeline diagram (to render).
- **Available evidence:** Exact YAML copies.
- **Missing information/evidence:** Remote run statuses/logs not collected.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 5.1; 4.3.
- **Expected output (relative to report/):** `section/5_testing_deploy.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 5.7. Backend Deployment

- **Status:** PARTIAL.
- **Writing objective:** Present backend deployment accurately within the evidence boundary.
- **Required content:** Describe Render manifest/runtime/start/build/health and historical public API GET; do not assert current uptime.
- **Sources and local references:** [SRC-BE-01](Documents/Backend/backend-readme.md); [SRC-BE-03](Documents/Backend/implemented-api-and-catalog.md); [CFG-07](Evidence/Configuration/backend__render.yaml).
- **Required figures/tables:** Deployment/config table.
- **Available evidence:** Render config and M5 GET record.
- **Missing information/evidence:** Current deployed revision/health/dashboard proof missing.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.4; 5.6.
- **Expected output (relative to report/):** `section/5_testing_deploy.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 5.8. Android Application Build and Release

- **Status:** PARTIAL.
- **Writing objective:** Present android application build and release accurately within the evidence boundary.
- **Required content:** Document native integrated build, provenance/signing safeguards and exact v10 identity/QA vs old M4 placeholder.
- **Sources and local references:** [SRC-REL-01](Documents/Release/v10-validation.md); [SRC-REL-02](Documents/Release/m7-integration.md); [SRC-REL-03](Documents/Release/artifact-and-distribution.md); [CFG-03](Evidence/Configuration/mobile__app.config.js); [CFG-04](Evidence/Configuration/mobile__eas.json).
- **Required figures/tables:** APK metadata/SHA/cert table.
- **Available evidence:** Checkpoint-reported release checks and URL.
- **Missing information/evidence:** Live asset/tag/source provenance needs confirmation; no signing secrets.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 5.4; 5.6.
- **Expected output (relative to report/):** `section/5_testing_deploy.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 5.9. Product Distribution and Promotion

- **Status:** PARTIAL.
- **Writing objective:** Present product distribution and promotion accurately within the evidence boundary.
- **Required content:** List documented release/APK/setup links; require actual landing/feedback access and A0 poster.
- **Sources and local references:** [SRC-REL-03](Documents/Release/artifact-and-distribution.md); [SRC-REF-01](Documents/Project_Management/links-and-reference-policy.md); [SRC-PROD-01](Documents/Product/current-readme.md).
- **Required figures/tables:** Deliverable/link/access-state table.
- **Available evidence:** Recorded GitHub APK URLs, current product README.
- **Missing information/evidence:** Landing/poster/Behance/Figma and live distribution check missing.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** Appendix A; 3.3.
- **Expected output (relative to report/):** `section/5_testing_deploy.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 5.10. Known Limitations

- **Status:** READY.
- **Writing objective:** Present known limitations accurately within the evidence boundary.
- **Required content:** Summarize local-only data, deferred exports/continuous capture/Search UX, OCR quality and missing evidence without contradicting current ML Kit integration.
- **Sources and local references:** [SRC-MOB-03](Documents/Mobile/ocr-integration.md); [SRC-UX-05](<Usability Survey/feedback-traceability.md>); [SRC-TEST-06](Documents/Testing/evidence-summary.md); [SRC-REL-03](Documents/Release/artifact-and-distribution.md).
- **Required figures/tables:** Limitation/impact/next-action table.
- **Available evidence:** Code and explicit checkpoint caveats.
- **Missing information/evidence:** Owner should confirm final acceptance status.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 1.5; 6.7; 7.5.
- **Expected output (relative to report/):** `section/5_testing_deploy.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

## CHAPTER 6. PRODUCT EVALUATION

### 6.1. Evaluation Objectives

- **Status:** READY.
- **Writing objective:** Present evaluation objectives accurately within the evidence boundary.
- **Required content:** Define usefulness/retrieval/usability/reliability objectives; separate planned metrics from collected evidence.
- **Sources and local references:** [SRC-UX-02](<Usability Survey/participant-protocol.md>); [SRC-UX-05](<Usability Survey/feedback-traceability.md>); [SRC-MON-03](Documents/Monitoring/implemented-monitoring-and-results.md).
- **Required figures/tables:** Objective→metric→available-source table.
- **Available evidence:** Protocol, feedback and technical audit.
- **Missing information/evidence:** Official rubric requires primary confirmation.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 1.4; 6.7.
- **Expected output (relative to report/):** `section/6_evaluation.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 6.2. Usability Testing Methodology

- **Status:** PARTIAL.
- **Writing objective:** Present usability testing methodology accurately within the evidence boundary.
- **Required content:** State protocol as prepared, not executed; require recruitment>=5 non-team, consent, artifact/devices, tasks/assistance and measurement rules.
- **Sources and local references:** [SRC-UX-02](<Usability Survey/participant-protocol.md>); [SRC-UX-01](<Usability Survey/survey.md>); [SRC-ASG-01](Assignment/requirements-and-gaps.md).
- **Required figures/tables:** Recruitment/task/measurement table.
- **Available evidence:** Blank protocol and four qualitative summaries.
- **Missing information/evidence:** Actual participants/consent/dates/tasks/methodology records missing.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 6.1; Appendix D.
- **Expected output (relative to report/):** `section/6_evaluation.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 6.3. Usability Testing Results

- **Status:** PARTIAL.
- **Writing objective:** Present usability testing results accurately within the evidence boundary.
- **Required content:** Report four qualitative records/positive themes only; numeric completion/time/SUS/satisfaction remain explicitly unavailable.
- **Sources and local references:** [SRC-UX-01](<Usability Survey/survey.md>); [SRC-UX-05](<Usability Survey/feedback-traceability.md>).
- **Required figures/tables:** Feedback theme table; quantitative results TODO.
- **Available evidence:** Four record summaries, not participant count.
- **Missing information/evidence:** >=5 external participant raw outcomes and questionnaire responses missing.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 6.2; Appendix E.
- **Expected output (relative to report/):** `section/6_evaluation.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 6.4. Application Monitoring

- **Status:** READY.
- **Writing objective:** Present application monitoring accurately within the evidence boundary.
- **Required content:** Describe the nine-event allowlist and bounded technical fields, final-wire minimization, historical v9/v10 consent and automatic diagnostics from v11/v12; do not claim a general analytics/crash SDK.
- **Sources and local references:** [SRC-MON-04](Documents/Monitoring/sentry-live-evidence-2026-12-24.md); [SRC-MON-05](Documents/Monitoring/v11-diagnostics-release.md); [SRC-MON-03](Documents/Monitoring/implemented-monitoring-and-results.md).
- **Required figures/tables:** Event meanings/denominator table; [IMG-MON-02](Images/Monitoring/sentry-v12-received-ocr.png).
- **Available evidence:** Code-derived transport, historical controlled audits and live dashboard/export observation: 223 total logs, 32 matching v12/evaluation.
- **Missing information/evidence:** No complete client attempted/sent/dropped denominator or confirmed external-participant cohort; do not infer engagement rates.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.9; 6.5.
- **Expected output (relative to report/):** `section/6_evaluation.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 6.5. Monitoring Results and Analysis

- **Status:** PARTIAL.
- **Writing objective:** Present monitoring results and analysis accurately within the evidence boundary.
- **Required content:** Analyze the 223-row received-log snapshot by six releases, separating 28 known audit-host logs from 195 unattributed release logs. Present v12 32-row breakdown and descriptive duration statistics with n and nearest-rank p95; keep user-level reliability/accuracy claims out.
- **Sources and local references:** [SRC-MON-04](Documents/Monitoring/sentry-live-evidence-2026-12-24.md); [EVD-MON-01](Evidence/Monitoring/received-log-summary.json); [EVD-MON-03](Evidence/Monitoring/counts-by-release.csv); [EVD-MON-04](Evidence/Monitoring/recorded-durations.csv).
- **Required figures/tables:** Per-release/event counts, v11/v12 observed duration table, live v12 dashboard screenshot; retain small-sample and mixed-cohort caveats.
- **Available evidence:** Full 223/223 UI export reconciliation, 32/223 v12 UI filter match, projected technical CSV, reproducible analysis and live figures.
- **Missing information/evidence:** Confirmed >=5 external-user cohort/time windows and client attempt/drop counts remain unavailable. This snapshot is not a participant study, crash-free rate or OCR accuracy benchmark.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 6.4; Appendix F.
- **Expected output (relative to report/):** `section/6_evaluation.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 6.6. Overall Product Effectiveness

- **Status:** PARTIAL.
- **Writing objective:** Present overall product effectiveness accurately within the evidence boundary.
- **Required content:** Synthesize supported qualitative benefits/technical capability and limits; no satisfaction or time-saving percentages.
- **Sources and local references:** [SRC-UX-05](<Usability Survey/feedback-traceability.md>); [SRC-TEST-06](Documents/Testing/evidence-summary.md); [SRC-MOB-03](Documents/Mobile/ocr-integration.md); [SRC-MON-03](Documents/Monitoring/implemented-monitoring-and-results.md).
- **Required figures/tables:** Evidence strength/claim matrix.
- **Available evidence:** Qualitative feedback, recorded QA, benchmark caveats.
- **Missing information/evidence:** Representative usability and normal-text80% quality evidence missing.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 6.3; 6.5.
- **Expected output (relative to report/):** `section/6_evaluation.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 6.7. Evaluation Limitations

- **Status:** READY.
- **Writing objective:** Present evaluation limitations accurately within the evidence boundary.
- **Required content:** Explicitly discuss unknown sample, bias, absent denominators, device scope, audited internal traffic vs users and unavailable raw evidence.
- **Sources and local references:** [SRC-UX-05](<Usability Survey/feedback-traceability.md>); [SRC-TEST-06](Documents/Testing/evidence-summary.md); [SRC-MON-03](Documents/Monitoring/implemented-monitoring-and-results.md).
- **Required figures/tables:** Limitation/implication table.
- **Available evidence:** Known source gaps.
- **Missing information/evidence:** None to write an honest limitations section.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 6.2–6.6.
- **Expected output (relative to report/):** `section/6_evaluation.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

## CHAPTER 7. PRODUCT IMPROVEMENT AND FUTURE DEVELOPMENT

### 7.1. Identified Problems and Supporting Evidence

- **Status:** READY.
- **Writing objective:** Present identified problems and supporting evidence accurately within the evidence boundary.
- **Required content:** Trace UF01–04 and camera unsupported-image failure; retain IDs and distinguish feedback vs engineering finding.
- **Sources and local references:** [SRC-UX-01](<Usability Survey/survey.md>); [SRC-UX-05](<Usability Survey/feedback-traceability.md>); [SRC-MON-02](Documents/Monitoring/m7-monitoring-release.md).
- **Required figures/tables:** Problem→source→impact table.
- **Available evidence:** Qualitative records plus recorded technical incident.
- **Missing information/evidence:** No invented frequency/severity counts.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 6.3; 5.5.
- **Expected output (relative to report/):** `section/7_problems.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 7.2. Improvement Prioritization

- **Status:** PARTIAL.
- **Writing objective:** Present improvement prioritization accurately within the evidence boundary.
- **Required content:** Use proposed high/medium/low backlog with rationale; require team approval before labeling ranking accepted.
- **Sources and local references:** [SRC-UX-05](<Usability Survey/feedback-traceability.md>); [SRC-UX-01](<Usability Survey/survey.md>).
- **Required figures/tables:** Priority/evidence/cost/decision table.
- **Available evidence:** Source-proposed priorities.
- **Missing information/evidence:** Team-confirmed priority/cost/ownership not supplied.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 7.1.
- **Expected output (relative to report/):** `section/7_problems.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 7.3. Implemented Improvements

- **Status:** READY.
- **Writing objective:** Present implemented improvements accurately within the evidence boundary.
- **Required content:** Describe logo/Settings/Instructions and camera-size fix, with source/version mapping; cloud exports stay deferred.
- **Sources and local references:** [SRC-UX-03](<Usability Survey/post-m7-improvements.md>); [SRC-UX-05](<Usability Survey/feedback-traceability.md>); [SRC-MOB-03](Documents/Mobile/ocr-integration.md); [SRC-AI-03](Documents/AI_Assistance/logo-provenance.md).
- **Required figures/tables:** Feedback→commit/version→change table.
- **Available evidence:** Current code/post-M7 record and brand asset.
- **Missing information/evidence:** Do not attribute unimplemented UF01/02 fixes.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 7.1; 3.5.
- **Expected output (relative to report/):** `section/7_problems.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 7.4. Improvement Verification

- **Status:** PARTIAL.
- **Writing objective:** Present improvement verification accurately within the evidence boundary.
- **Required content:** Use automatic tests, recorded v10 emulator and owner Redmi plus v8 camera retest; separate external-user impact still missing.
- **Sources and local references:** [SRC-REL-01](Documents/Release/v10-validation.md); [SRC-TEST-06](Documents/Testing/evidence-summary.md); [SRC-MON-02](Documents/Monitoring/m7-monitoring-release.md); [SRC-UX-05](<Usability Survey/feedback-traceability.md>).
- **Required figures/tables:** Before/after behavior→check→evidence level table.
- **Available evidence:** Recorded technical retest, not user-study uplift.
- **Missing information/evidence:** Raw v10 screens/case results and external-user retest missing.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 7.3; 5.3–5.4.
- **Expected output (relative to report/):** `section/7_problems.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 7.5. Remaining Issues

- **Status:** READY.
- **Writing objective:** Present remaining issues accurately within the evidence boundary.
- **Required content:** Record continuous capture, Search affordances, export/sync, OCR diacritics and exact remaining evidence gates.
- **Sources and local references:** [SRC-UX-05](<Usability Survey/feedback-traceability.md>); [SRC-MOB-03](Documents/Mobile/ocr-integration.md); [SRC-TEST-06](Documents/Testing/evidence-summary.md).
- **Required figures/tables:** Open issue/status/risk table.
- **Available evidence:** Code-backed gaps.
- **Missing information/evidence:** Final owner disposition on timing-sensitive physical case.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 5.10; 6.7.
- **Expected output (relative to report/):** `section/7_problems.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 7.6. Future Development Roadmap

- **Status:** READY.
- **Writing objective:** Present future development roadmap accurately within the evidence boundary.
- **Required content:** Prioritize open workflows and optional future sync/export/auth with scope/privacy dependencies; do not present roadmap as delivered.
- **Sources and local references:** [SRC-UX-05](<Usability Survey/feedback-traceability.md>); [SRC-PROD-04](Documents/Product/mvp-specification.md); [SRC-PM-04](Documents/Project_Management/contributions-and-process.md).
- **Required figures/tables:** Near/future/dependency table.
- **Available evidence:** Feedback backlog and MVP boundaries.
- **Missing information/evidence:** No committed dates/assignees unless supplied.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 7.2; 7.5.
- **Expected output (relative to report/):** `section/7_problems.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 7.7. Maintenance Considerations

- **Status:** READY.
- **Writing objective:** Present maintenance considerations accurately within the evidence boundary.
- **Required content:** Cover SQLite migrations/receipt compatibility, API contract/SDK updates, key custody, regression/privacy and local data preservation.
- **Sources and local references:** [SRC-MOB-02](Documents/Mobile/storage-state-and-search.md); [SRC-BE-03](Documents/Backend/implemented-api-and-catalog.md); [SRC-MON-03](Documents/Monitoring/implemented-monitoring-and-results.md); [SRC-REL-03](Documents/Release/artifact-and-distribution.md).
- **Required figures/tables:** Risk/maintenance/control table.
- **Available evidence:** Current boundaries and recorded safeguards.
- **Missing information/evidence:** Operational owners/retention confirmation remain TODO.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.6; 2.9; 5.8.
- **Expected output (relative to report/):** `section/7_problems.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

## CHAPTER 8. AI USAGE AND CONTRIBUTION STATEMENT

### 8.1. AI Tools and Usage Scope

- **Status:** READY.
- **Writing objective:** Present ai tools and usage scope accurately within the evidence boundary.
- **Required content:** Use root Codex/Claude/ChatGPT/image-generation disclosure; include this preparation session.
- **Sources and local references:** [SRC-AI-01](Documents/AI_Assistance/root-statement.md); [SRC-AI-02](Documents/AI_Assistance/mobile-contribution-history.md); [SRC-AI-03](Documents/AI_Assistance/logo-provenance.md); [SRC-AI-04](Documents/AI_Assistance/report-preparation-disclosure.md).
- **Required figures/tables:** Tool/activity/scope table.
- **Available evidence:** Root declaration/history/logo provenance.
- **Missing information/evidence:** No invented prompts or tool use by members.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 4.4.
- **Expected output (relative to report/):** `section/8_AI_usage.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### 8.2. AI Contribution Classification

- **Status:** PARTIAL.
- **Writing objective:** Present ai contribution classification accurately within the evidence boundary.
- **Required content:** Report per-item L0–L3 declarations, especially mobile L3/backend L2; do not convert to percentages.
- **Sources and local references:** [SRC-AI-01](Documents/AI_Assistance/root-statement.md); [SRC-AI-02](Documents/AI_Assistance/mobile-contribution-history.md); [SRC-AI-04](Documents/AI_Assistance/report-preparation-disclosure.md); [SRC-ASG-01](Assignment/requirements-and-gaps.md).
- **Required figures/tables:** Activity/classification/evidence table.
- **Available evidence:** Existing team disclosure.
- **Missing information/evidence:** Official AI policy definition/acceptance needs primary brief.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 8.1.
- **Expected output (relative to report/):** `section/8_AI_usage.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 8.3. AI Usage and Student Contribution Records

- **Status:** PARTIAL.
- **Writing objective:** Present ai usage and student contribution records accurately within the evidence boundary.
- **Required content:** Attribute declared student MVP/contracts/backend/review/custodian/Redmi work separately from AI drafts.
- **Sources and local references:** [SRC-AI-01](Documents/AI_Assistance/root-statement.md); [SRC-PM-04](Documents/Project_Management/contributions-and-process.md); [EVD-GIT-01](Evidence/git-history.txt).
- **Required figures/tables:** Member/activity/AI/human evidence table.
- **Available evidence:** Declaration and limited commit attribution.
- **Missing information/evidence:** Member attestations and independent review evidence missing.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 4.4; 8.2.
- **Expected output (relative to report/):** `section/8_AI_usage.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 8.4. Verification of AI-Assisted Work

- **Status:** PARTIAL.
- **Writing objective:** Present verification of ai-assisted work accurately within the evidence boundary.
- **Required content:** Explain test/build/device checks, owner-reported vs directly observed boundaries and human responsibility.
- **Sources and local references:** [SRC-TEST-06](Documents/Testing/evidence-summary.md); [SRC-AI-01](Documents/AI_Assistance/root-statement.md); [SRC-AI-04](Documents/AI_Assistance/report-preparation-disclosure.md); [SRC-REL-01](Documents/Release/v10-validation.md).
- **Required figures/tables:** AI artifact→verification→review-status table.
- **Available evidence:** Recorded393/52/QA and declared reviews.
- **Missing information/evidence:** Independent human review and raw artifacts not independently verified.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 5.2–5.4; 8.3.
- **Expected output (relative to report/):** `section/8_AI_usage.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### 8.5. Source Code AI Disclosure

- **Status:** READY.
- **Writing objective:** Present source code ai disclosure accurately within the evidence boundary.
- **Required content:** Point to root statement and historical mobile disclosure, retain L3 attribution for preparation and AI logo.
- **Sources and local references:** [SRC-AI-01](Documents/AI_Assistance/root-statement.md); [SRC-AI-02](Documents/AI_Assistance/mobile-contribution-history.md); [SRC-AI-03](Documents/AI_Assistance/logo-provenance.md); [SRC-AI-04](Documents/AI_Assistance/report-preparation-disclosure.md).
- **Required figures/tables:** Disclosure location/scope table.
- **Available evidence:** Exact copied statements; current root supersedes historic path.
- **Missing information/evidence:** Final student signoff and official submission policy still required.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 8.1–8.4; Appendix H.
- **Expected output (relative to report/):** `section/8_AI_usage.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

## Conclusion and References

### END-01. Conclusion

- **Status:** PARTIAL.
- **Writing objective:** Present conclusion accurately within the evidence boundary.
- **Required content:** Synthesize supported achievements and qualified findings, no new claims or invented study results.
- **Sources and local references:** [SRC-STATE-01](Documents/Project_Management/repository-state.md); [SRC-TEST-06](Documents/Testing/evidence-summary.md); [SRC-UX-05](<Usability Survey/feedback-traceability.md>); [SRC-MON-03](Documents/Monitoring/implemented-monitoring-and-results.md).
- **Required figures/tables:** No new figure.
- **Available evidence:** Technical delivery and qualitative limits.
- **Missing information/evidence:** Final evaluation findings if obtained.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** All reviewed chapters.
- **Expected output (relative to report/):** `main.tex (conclusion location to confirm during assembly)`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### END-02. References

- **Status:** PARTIAL.
- **Writing objective:** Present references accurately within the evidence boundary.
- **Required content:** Cite project snapshot evidence and verified official technical sources; avoid invented publication/access details.
- **Sources and local references:** [SRC-REF-01](Documents/Project_Management/links-and-reference-policy.md); [SRC-STATE-01](Documents/Project_Management/repository-state.md).
- **Required figures/tables:** Reference list.
- **Available evidence:** Recorded project URLs/source IDs.
- **Missing information/evidence:** Official external editions/access dates and assignment brief.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** All citation-bearing sections.
- **Expected output (relative to report/):** `main.tex or bibliography file chosen by WP7`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

## Appendices

### Appendix A. Submission Deliverable Links

- **Status:** PARTIAL.
- **Writing objective:** Present submission deliverable links accurately within the evidence boundary.
- **Required content:** Record repo/Project/release/backend and missing final poster/landing/Figma/report links with access status.
- **Sources and local references:** [SRC-REL-03](Documents/Release/artifact-and-distribution.md); [SRC-REF-01](Documents/Project_Management/links-and-reference-policy.md); [SRC-ASG-01](Assignment/requirements-and-gaps.md).
- **Required figures/tables:** Deliverable/access table.
- **Available evidence:** Documented release/API links.
- **Missing information/evidence:** Final submission assets and live access/provenance.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 5.7–5.9.
- **Expected output (relative to report/):** `section/9_appendix.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### Appendix B. API Documentation

- **Status:** READY.
- **Writing objective:** Present api documentation accurately within the evidence boundary.
- **Required content:** Summarize16operations9paths and actual Catalog subset; reference schema/validation/auth caveats.
- **Sources and local references:** [SRC-BE-02](Documents/Backend/api-documentation.md); [SRC-BE-03](Documents/Backend/implemented-api-and-catalog.md).
- **Required figures/tables:** Endpoint/request/response table.
- **Available evidence:** Portable original API reference and implementation note.
- **Missing information/evidence:** Live availability remains unverified.
- **Dependencies:** Indexed local sources above; no missing primary input for the bounded scope. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 2.4.
- **Expected output (relative to report/):** `section/9_appendix.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Limit claims to the bounded supported scope.

### Appendix C. Software Testing Records

- **Status:** PARTIAL.
- **Writing objective:** Present software testing records accurately within the evidence boundary.
- **Required content:** Index exact checkpoints/device/artifact/engine/result and available screenshots; distinguish policies from executed tests.
- **Sources and local references:** [SRC-TEST-06](Documents/Testing/evidence-summary.md); [SRC-REL-01](Documents/Release/v10-validation.md); [SRC-UX-04](Documents/Testing/redmi-checklist.md); [SRC-IMG-01](Images/Inventory.md).
- **Required figures/tables:** Test evidence matrix.
- **Available evidence:** Recorded gates and historical images.
- **Missing information/evidence:** Raw latest install/Jest/coverage/per-case device files.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 5.1–5.5.
- **Expected output (relative to report/):** `section/9_appendix.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### Appendix D. Usability Testing Scenarios and Records

- **Status:** PARTIAL.
- **Writing objective:** Present usability testing scenarios and records accurately within the evidence boundary.
- **Required content:** Include prepared protocol distinctly from actual anonymized executed sessions.
- **Sources and local references:** [SRC-UX-02](<Usability Survey/participant-protocol.md>); [SRC-UX-05](<Usability Survey/feedback-traceability.md>).
- **Required figures/tables:** Protocol/task/session table.
- **Available evidence:** Prepared protocol.
- **Missing information/evidence:** Actual>=5participant sessions/consent/task records.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 6.2.
- **Expected output (relative to report/):** `section/9_appendix.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### Appendix E. User Feedback Questionnaire and Responses

- **Status:** PARTIAL.
- **Writing objective:** Present user feedback questionnaire and responses accurately within the evidence boundary.
- **Required content:** Preserve4qualitative records; add actual questionnaire only if supplied; never invent SUS answers.
- **Sources and local references:** [SRC-UX-01](<Usability Survey/survey.md>); [SRC-UX-05](<Usability Survey/feedback-traceability.md>).
- **Required figures/tables:** UF/PF/IMP traceability table.
- **Available evidence:** Existing qualitative summaries.
- **Missing information/evidence:** Actual questionnaire/anonymous responses/participant denominators.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 6.3.
- **Expected output (relative to report/):** `section/9_appendix.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### Appendix F. Application Monitoring Evidence

- **Status:** PARTIAL.
- **Writing objective:** Present application monitoring evidence accurately within the evidence boundary.
- **Required content:** Provide live received-log sources, source hashes and projection schema, UI filter/settings, counts/durations and historical audit separation; exclude raw JSONL, IDs, DSN and browser profile data.
- **Sources and local references:** [SRC-MON-04](Documents/Monitoring/sentry-live-evidence-2026-12-24.md); [EVD-MON-07](Evidence/Monitoring/README.md); [EVD-MON-05](Evidence/Monitoring/projection-provenance.json); [IMG-MON-01](Images/Monitoring/sentry-7d-overview.png); [IMG-MON-02](Images/Monitoring/sentry-v12-received-ocr.png).
- **Required figures/tables:** Live overview/v12 receipt figures, per-release/event counters, field projection and metric limitations.
- **Available evidence:** Live UI captures, all 223 projected rows, repeatable local statistics and exact-copy v11 policy. Raw export remains private.
- **Missing information/evidence:** Participant provenance cannot be recovered from metadata alone; client attempt/drop denominator and unique-user metrics are not available.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 6.4–6.5.
- **Expected output (relative to report/):** `section/9_appendix.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### Appendix G. Product Improvement Evidence

- **Status:** PARTIAL.
- **Writing objective:** Present product improvement evidence accurately within the evidence boundary.
- **Required content:** Map feedback/finding→decision→source/version→technical check→external retest status.
- **Sources and local references:** [SRC-UX-05](<Usability Survey/feedback-traceability.md>); [SRC-UX-03](<Usability Survey/post-m7-improvements.md>); [SRC-REL-01](Documents/Release/v10-validation.md); [SRC-MON-02](Documents/Monitoring/m7-monitoring-release.md).
- **Required figures/tables:** Improvement traceability matrix.
- **Available evidence:** Implemented medium-priority feedback changes and camera fix.
- **Missing information/evidence:** Raw new UI and external-user before/after evidence.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 7.1–7.4.
- **Expected output (relative to report/):** `section/9_appendix.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

### Appendix H. Additional AI Contribution Records

- **Status:** PARTIAL.
- **Writing objective:** Present additional ai contribution records accurately within the evidence boundary.
- **Required content:** Include relevant root/history/logo/preparation disclosure with member review and actual boundaries.
- **Sources and local references:** [SRC-AI-01](Documents/AI_Assistance/root-statement.md); [SRC-AI-02](Documents/AI_Assistance/mobile-contribution-history.md); [SRC-AI-03](Documents/AI_Assistance/logo-provenance.md); [SRC-AI-04](Documents/AI_Assistance/report-preparation-disclosure.md); [SRC-PM-04](Documents/Project_Management/contributions-and-process.md).
- **Required figures/tables:** AI activity/classification/review table.
- **Available evidence:** Copied disclosure and session note.
- **Missing information/evidence:** Member confirmation/independent review and primary policy.
- **Dependencies:** Indexed local sources above; the listed missing evidence is required for finalization, but a qualified partial draft can proceed. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** 8.
- **Expected output (relative to report/):** `section/9_appendix.tex`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. Do not mark this partial section complete until its required gaps are resolved.

## Readiness and explicit blockers

All eight chapters have mapped local evidence. Chapter 2 and bounded technical parts of 1/5 can be drafted from the bundle. Chapters 3/4 need modern screens/baseline/member review; 6/7 need external-user evaluation and retest for broad effectiveness claims; 8 needs policy/member confirmation. None of these summaries certify assignment completion.

| Chapter | READY subsections | PARTIAL subsections | Chapter readiness |
|---|---|---|---|
| 1 Product | 5 | 1 | PARTIAL: original submitted Assignment1 baseline |
| 2 Architecture/implementation | 10 | 0 | READY for bounded technical writing, with explicit product/evidence limitations |
| 3 UX | 2 | 3 | PARTIAL: current screenshots and Assignment2 baseline |
| 4 Process/contributions | 2 | 3 | PARTIAL: confirmed member work and review/board records |
| 5 Testing/release | 4 | 6 | PARTIAL: current raw QA, CI/deployment and publication provenance |
| 6 Evaluation | 3 | 4 | PARTIAL; quantitative external-user results BLOCKED |
| 7 Improvements | 5 | 2 | PARTIAL: team priority confirmation and external-user retest |
| 8 AI statement | 2 | 3 | PARTIAL: primary policy and human attestations |

**BLOCKED deliverable components:** official rubric/AI-policy verification; actual>=5external-participant study results; quantitative user completion/time/satisfaction results; representative real-user monitoring/performance conclusions; actual absent poster/landing deliverables. Technical audit and owner self-test cannot fill these cells. Keep them TODO if evidence is not supplied.

| Gap ID | Priority | Missing source / why needed | Dependent sections | Recommended action |
|---|---|---|---|---|
| ASG-PRIMARY | P0 | Official Assignment3 brief/rubric/AI rules and deadline | All; front matter; 8 | Obtain primary assignment sheet; confirm deliverables/weights; do not infer marks from handoff. |
| UX-STUDY | P0 | >=5 non-team participant/consent/task/questionnaire records | 6.2–6.3,6.6; Appendices D/E | Team runs or supplies actual anonymized study; keep identities/contacts private. Four feedback records do not meet participant requirement. |
| EVAL-METRICS | P0 | Real-user interaction/reliability/performance aggregates and meaningful retest | 6.5–6.6; 7.4; F/G | Obtain privacy-reviewed aggregate with version/time/denominators and actual retest; distinguish internal audit traffic. |
| CONTRIBUTIONS | P0 | Confirmed roster/student IDs/member contributions and review | Front matter; 4.4; 8.3–8.4 | Resolve duplicated IDs in main.tex; members confirm work/review without invented effort percentages. |
| LATEST-SCREENS | P1 | Actual v10 UI/QA images/install logs | 3.3; 5.3–5.4; 7.4 | Supply screenshots of real v10/engine/device; preserve privacy; older screenshots only with historical captions. |
| ASSIGNMENT-BASELINES | P1 | Submitted Assignment1/2 reports, Figma/prototype/exports | 1.6; 3.1; 3.5 | Supply exact submitted versions; historical discovery is partial evidence only. |
| MONITORING-EXPORT | P1 | Privacy-reviewed Sentry figure/query/export and exact release receipt | 6.4–6.5; F | Owner prepares sanitized aggregate/crop; never copy private Information audit raw files or imply v10 participants generated audit7 logs. |
| RELEASE-PROVENANCE | P1 | Current asset accessibility, tag target and source↔APK confirmation | 5.8–5.9; A | Owner/read-only live check release/tag/asset SHA/build source; cached documentation is not live verification. |
| BACKEND-CI | P1 | Deployment revision/current health and actual remote CI/review links | 4.3; 5.6–5.7 | Collect read-only deploy/run evidence with tested SHA; no inferred green CI from merged PR. |
| PROMOTION | P1 | Actual landing page/feedback link/A0 poster PDF/Behance | 5.9; A | Team supplies completed public artifacts and access instructions; README scaffolds are not deployment evidence. |
| OCR-QUALITY | P1 | Raw corrected benchmark/labels and target-specific quality/resource evidence | 2.7; 5.5; 6.6 | Supply permitted corpus/aggregate methodology or retain unassessed target; no invented80% result. |
| PHYSICAL-TIMING | P1 | Per-case record for timing-sensitive in-flight delete on exact v10 | 5.3–5.5; 7.4 | Ask owner to identify R19 run/version/timing; distinguish later all-pass declaration from earlier unresolved timing evidence. |
| DIAGRAMS | P2 | Current architecture/dataflow diagram figures | 2.1,2.3,2.5–2.6 | Later writer renders code-derived diagram from collected references; label as derived, not design export. |
| BIBLIOGRAPHY | P2 | Exact official external reference editions/access dates | References | Verify version-specific official docs when writing; no fabricated source quotes or citation details. |

## Final writing review and handoff

1. Read selected row/package and its local indexed references; do not explore app folders again by default. All original paths/commits are provided for audit, not a requirement for writing.
2. Write only the authorized package output, with explicit TODO(GAP-ID) for absent mandatory evidence. Use available qualitative evidence responsibly while quantitative results remain blocked.
3. Review each technical statement against current snapshot notes; every test/result must identify checkpoint/artifact/engine and evidence strength. Do not combine393tests with M4APK or audit7monitoring with v10participant data.
4. Assign chapter/editor ownership to avoid shared-file conflicts. Get member confirmation for contributions/IDs, student verification of AI output and official policy review.
5. Before final PDF: ensure all8chapters/front matter/conclusion/references/AppendicesA–H are assembled; caption real images; verify links and submission rubric; check privacy and unresolved TODOs. Compile LaTeX only during separately authorized final writing/assembly, not this preparation task.
6. Keep Source_Index/provenance/missing evidence accurate when new consented artifacts arrive. Retain originals; never manufacture metrics, approvals, participants or source provenance.

Preparation validation and restricted-report reader simulation are recorded in Evidence/validation.md. The final report, APK, new study and live publication checks are deliberately not executed by this preparation plan.
