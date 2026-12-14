# Mobile MVP roadmap

Authority: current task-owner instructions supersede archived GitHub delivery and
native-engine ownership rules. Architecture, privacy and product scope remain.
Implementation of M1 is authorized by the task owner on 2026-12-13. Use the local-only workflow; PROGRESS records current execution.

## Read narrowly

Load AGENTS.md → this index → [PROGRESS](PROGRESS.md) →
[WORKFLOW](WORKFLOW.md) → the current phase → relevant spec/skill/verification
sections only. Do not load every phase, the full emulator catalog or archive.
PROGRESS is the only live status/handoff register. Plans describe work, not results.

## Roadmap

| Milestone | Original plan IDs | Local dependency | Phase / deliverable |
| --- | --- | --- | --- |
| M0 completed: foundation, shell, Subjects | PR-01–08 | Existing verified commits | [Completed register](phase-00-completed.md); no implementation work |
| M1 Capture and image review | PR-09/10 | M0; approved H-DATA/H-TEST | [Capture](phase-01-capture.md): Gallery/Camera/review/Save/basic Preview |
| M2 OCR lifecycle and Search | PR-11/12 | M1; H-SEARCH before Search acceptance | [Lifecycle/Search](phase-02-ocr-search.md): placeholder normal, Fake tests |
| M3 Document management and Preview | PR-13/14 | M2 | [Management/Preview](phase-03-management-preview.md) |
| M4 Batch Import | PR-15 | M3 | [Batch](phase-04-batch.md) |
| M5 Backend Catalog and Sentry Monitoring | PR-17/18 | M4 for all feature observers; Catalog itself only needs M0 | [Services](phase-05-services-monitoring.md) |
| M6 Pre-integration verification and APK | Preparation portions of PR-19/20/21 | M1–M5 local gates | [Verification/release](phase-06-verification-release.md), clearly labelled placeholder candidate |
| M7 Final integrated acceptance and APK | Remaining PR-19/20/21; consume PR-16 | M6 + E-OCR + real account/device/participant/signing gates | Same final phase; accepted production only after all gates |

E-OCR = external team's real engine / PR-16 obligations; see
[OCR handoff](ocr-handoff.md). It is not an implementation milestone for this
agent. No local feature M1–M6 waits for a real engine. The original PR-18 → PR-16
edge is retained for real-OCR monitoring evidence in M7, not for independent
Save/Search/Catalog monitoring in M5. Original PR dependencies, requirements and
all 75 ACs are indexed in [TRACEABILITY](TRACEABILITY.md).

The default local sequence is M1 → M2 → M3 → M4 → M5 → M6; M7 waits for external
prerequisites. Complete independent work when a genuine blocker affects only a
subscope; never call a blocked mandatory milestone gate passed or merge it.

## Shared references

- [WORKFLOW](WORKFLOW.md): local branch/review/merge rules and DoD.
- [VERIFICATION](VERIFICATION.md): test/build/device policy, gate ownership.
- [Emulator cases](verification-cases.md): load only required EMU sections.
- [TRACEABILITY](TRACEABILITY.md): original PR metadata and requirement mappings.
- [PROGRESS](PROGRESS.md): actual implementation, evidence, decisions, next action.
- [ocr-handoff](ocr-handoff.md): frozen engine contract and external acceptance.
- [Original plan](archive/original-plan.md): byte-preserved audit only, not active instructions.

Specification sections: architecture A§6–13/18–20, monitoring §§3–14,
Features.txt/FLOW definitions, and the MVP scope document. Resolve their actual
checkouts using PROGRESS's source map; these files have not been rewritten here.
Deferred Auth, Sync/Backup, AI classification and unapproved cloud OCR stay out.

Portable product inputs: ../../docs/specifications/features.txt (Features.txt) and
../../docs/specifications/mvp-scope.md (MVP scope document). Approved architecture
and monitoring are in ../../docs/. See ../../HANDOFF.md for a short new-owner entry.
