# M0 — completed foundation, application shell and Subjects

Shared execution/DoD: [WORKFLOW](WORKFLOW.md). Shared checks: [VERIFICATION](VERIFICATION.md).
Status and authorization: [PROGRESS](PROGRESS.md). Do not reload unrelated phases.

## Original requirements and dependency edges

| Original ID | Requirements | Original prerequisites (retained) | Spec sections |
| --- | --- | --- | --- |
| PR-01 | Foundation, A§2/19/20; Android standalone prerequisite; existing SDK/Sentry/CI verification. | None beyond approved base and decisions. | A§2.2, 8.2, 19.4, 20. |
| PR-02 | Testing foundation; A§19; regression protection for existing Sentry/privacy defaults. | PR-01. | A§6, 19, 20. |
| PR-03 | F2.1/F2.2 testability, A§11/19; Gate D prerequisite. | PR-02. | A§6-9, 11.1/11.4, 19. |
| PR-04 | F2/US-03, R1/R6, S-NATIVE-OCR; early native proof, not complete OCR workflow. | PR-03, PR-05. | A§11.2/11.3/11.5, 19.4. |
| PR-05 | F1/F2/F4 persistence foundation; S-LOCAL-DATA, A§10. | PR-02, PR-03. | A§8-10, 19.2/19.4, 20.1. |
| PR-06 | F1.5, F2 pending persistence, F4/F5 read foundation; T-SAVE-01/T-LIB-01. | PR-05. | A§6, 8-10, 12.1/12.2. |
| PR-07 | F4.1/S01/S06/S08 foundation; Assignment 3 §4.3 MON-FOUNDATION/NOOP/ISOLATION/PRIVACY; H-MONITOR scope approved. | PR-06. | A§6-8, 13, 18, 20. |
| PR-08 | F4.2/F4.3, US-05; S06/S07/M02; H-DATA. | PR-07. | A§6/9/10/12/18. |

## Completed, not a remaining milestone

PR-01–08 are already implemented at the commits/evidence recorded in PROGRESS.
Do not rebuild baseline, reinstall infrastructure, recreate Subject CRUD, rewrite
Save/OCR contracts or repeat native spikes. Inspect this register only for an
affected regression or audit; normal context starts at M1.

PR-04 is historical component work, frozen under the new external OCR ownership.
Its old native implementation/quality obligations are not new app-team tasks.
It never established PR-16/full production acceptance. Git history and evidence
remain intact; no cleanup/removal of native source is authorized by this refactor.

Gates A0/A/B and Subject portion of C have recorded evidence; D is contract/test
setup only, E is an old component probe only. Current remote CI and independent
human review are Pending, even where historical records mention earlier results.

Skills: none to replay completed work. Use only an affected layer/test skill if a
new implementation change creates a genuine regression obligation.

## Acceptance register

The following original criterion text is retained. Checkboxes are not fresh test
results; PROGRESS records actual outcomes. External/production-only criteria stay
pending until their named owner supplies evidence. Workflow/engine ownership
exceptions are explicit in WORKFLOW and ocr-handoff, never inferred as passes.

### PR-01 acceptance criteria

- [x] AC-01.1: A real lockfile is committed and clean npm ci succeeds. Committed a0e6c62 in merged PR#5; clean install Passed locally (579 packages) and in the hosted run.
- [x] AC-01.2: Existing TS/lint/Doctor/config and baseline standalone build checks have actual results and required ones pass. Doctor20/20, JDK17 native release build exit0 (11m29s); see baseline-verification.md.
- [x] AC-01.3: The empty-DSN scaffold installs/launches on API34; evidence does not claim feature or API33 verification. EMU-001 Passed; exact APK SHA and screenshot recorded.

### PR-02 acceptance criteria

- [ ] AC-02.1: test:ci executes substantive tests and fails on real assertion failures.
- [ ] AC-02.2: Import/cycle checks enforce A§6 without importing native modules into Domain.
- [ ] AC-02.3: No production Sentry event or runtime testing claim is produced by mocks.

### PR-03 acceptance criteria

- [ ] AC-03.1: The Fake runs without native initialization, Internet, Google services or credentials.
- [ ] AC-03.2: Outcomes/timing are explicitly controlled and reproducible; no arbitrary sleep-based tests.
- [ ] AC-03.3: The verification build is distinct and production cannot choose/import Fake through a public runtime flag.

### PR-04 acceptance criteria

- [ ] AC-04.1: A locked bundled Latin adapter compiles with the selected SDK/New Architecture and honors OcrEngine semantics.
- [ ] AC-04.2: Fresh offline recognition succeeds on API34 without model download; errors/empty/disposal are verified.
- [ ] AC-04.3: Compatibility report clearly leaves API33 and full >=30-image evaluation pending.

### PR-05 acceptance criteria

- [ ] AC-05.1: SQLite migrations initialize/upgrade without silently dropping the library and enforce expected constraints.
- [ ] AC-05.2: Persistent images survive restart and cleanup is scoped to known unreferenced app-owned paths.
- [ ] AC-05.3: Native FTS5 and file behavior are verified on API34; host mocks are not labelled device proof.

### PR-06 acceptance criteria

- [ ] AC-06.1: Common save commits image, metadata, pending OCR, title index and receipt before success.
- [ ] AC-06.2: Same-ID retries are idempotent and failure recovery preserves drafts/originals.
- [ ] AC-06.3: Public queries return consistent document identities after real API34 restart.

### PR-07 acceptance criteria

- [ ] AC-07.1: The shell initializes one scoped application graph, exposes safe retry on critical startup failure and disposes subscriptions.
- [ ] AC-07.2: Three primary tabs/navigation render real available states and match approved native design adaptation.
- [ ] AC-07.3: No-DSN startup and API34 navigation pass without Fake in production; only the approved gated manual monitoring capability is added.
- [ ] AC-07.4: Typed injected Sentry/Noop/Fake telemetry and monotonic timing contracts pass privacy/failure-isolation tests; no-DSN, automated and Fake modes cannot send real events.

### PR-08 acceptance criteria

- [ ] AC-08.1: Subjects create/rename/delete persist and duplicate/blank validation matches approved rules.
- [ ] AC-08.2: Deleting a real subject atomically moves its documents to Uncategorized without deleting image/OCR.
- [ ] AC-08.3: Lists/counts/sorts and editor Save/Cancel return the right subject/caller context on API34.
