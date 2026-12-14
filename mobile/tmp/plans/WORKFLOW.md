# Local execution workflow

## Authorization and precedence

M1 implementation was authorized on 2026-12-13. The task-owner scope controls
continuation; within that scope, no routine approval is needed between successful
local milestone merges. Documentation-only restrictions from the refactor are historical.
Task-owner rules override historical PR, CI and engine-selection instructions.

Design → Coding → Test → Verify → Local Review → Local Merge.
Use existing architecture/contracts and patterns. Design is a brief delta and
AC/test mapping, not a new architecture document for each milestone. Use high
reasoning for transaction/race/privacy/debugging decisions, medium for ordinary
implementation, low for routine reads/edits/commands. This describes effort;
do not claim a model setting was changed by prose.

## Local branches

1. Inspect local refs/status only. Work in the verified implementation checkout
   recorded in PROGRESS, not the old baseline checkout. Preserve dirty files.
2. If absent, create local mobile/dev from verified existing c10da46 (the locally
   cached integration merge, identical file tree to final PR-08 0d67341). If it
   already exists, inspect it; never reset/recreate it. PROGRESS records actual
   chosen full SHA before work. Do not infer live remote merge state from ref names.
3. Carry only the reviewed documentation checkpoint into mobile/dev: AGENTS and
   the new planning tree. Authoritative spec amendments remain unchanged in the
   original checkout; reconcile/copy them byte-for-byte with a reviewed diff if
   needed for a self-contained dev checkout. Never overwrite the original dirty
   architecture/monitoring/HANDOFF files. tmp is currently Git-ignored: review its
   files explicitly, and stage only the plan entry/tree by explicit allowlist if
   versioning them is needed; never force-add all tmp or secrets.
4. Create one local feature branch per milestone, e.g. mobile/m1-capture from
   mobile/dev; M2 uses mobile/m2-ocr-search, etc. If a branch exists, inspect and
   resume it instead of deleting it or inventing a duplicate milestone branch.
5. On that feature branch, implement, test and verify. Record tested SHA/dirty
   diff, lock/native fingerprint, outcomes and evidence at a meaningful checkpoint.
6. Local Review: inspect git diff, architecture/public-import guards, scope/AC
   coverage, failures, privacy/secret/asset/signing changes and AI disclosure.
   Review ignored planning files separately. No GitHub review is involved.
7. Commit reviewed work locally. With a clean integration worktree, switch to
   mobile/dev and use git merge --no-ff <milestone-branch>. Preserve the feature
   branch. Do not rebase, squash, amend old work, reset history, force-update refs
   or modify main. Stop for an unexpected conflict; resolve only a clear routine
   conflict without discarding either side, otherwise escalate the decision.
8. Record the local merge SHA and next milestone in PROGRESS. If integration is
   identical to tested content, retain its verification; rerun affected checks
   only if conflict resolution or another change altered that content. Continue
   automatically to the next ready milestone while authorization remains active.

No push, fetch, pull, GitHub PR creation, GitHub CLI/API operations or remote CI
polling. Preserve remote PRs and all existing local branches. Backend and Sentry
access for application functionality remains allowed; this is not permission to
perform Git delivery or unrelated deployment/account changes.

## Local Definition of Done

- Scoped ACs/tasks implemented with real behavior and safe loading/empty/error/
  retry/context states; no enabled dummy controls or fabricated OCR success.
- Presentation/Data depend on pure Domain; public feature APIs, manual DI,
  acyclic imports and existing ownership boundaries pass architecture checks.
- Required targeted tests and milestone full regression, typecheck/lint/production
  guards pass; required native/device/visual/fault checks have real evidence.
- Common Save/receipts, transaction boundaries, leases, cleanup and attempt/image
  revisions remain correct under failures, stale work, deletion and restart.
- Fixed telemetry semantics, timing/dedup, Noop/failure isolation and final-wire
  privacy gates hold. No Fake/native model initialization or real SDK transport
  in automated/Fake tests; no private contents/IDs/URIs in usage telemetry.
- Source, lock/config, native fingerprint, device/API, engine/fixtures, actual
  command exits and limitations identify what passed. Historical evidence is not
  a fresh execution; native metadata is not runtime proof.
- AI_ASSISTANCE reflects actual L0–L3 contribution; no invented student authorship,
  participant results or independent human review. No secrets/APKs/unrelated edits.
- Local diff review completed. Mandatory checks for this local scope are Passed;
  Failed or Blocked mandatory checks prevent local merge. Deferred external/final
  gates have an explicit later owner and remain Pending, not silently waived.

Remote CI and independent human review stay Pending under this local workflow;
they are not local merge gates. Full production acceptance/distribution still
requires M7's engine, actual monitoring/evaluation, API33/API34, privacy and signing
evidence. A locally merged milestone is not a fully accepted production MVP.

## Efficient execution and escalation

Read only current phase and relevant source sections; do not replay completed
PR-01–08. Reuse inspected decisions/skills in the same session. Target tests while
coding; run required full regression once at completion. No repeated unchanged
checks, environment probes, reinstalls, clean builds or decorative narration.
Reuse compatible APK/Metro; use incremental native builds only when required.
Update PROGRESS at design decisions, verified completion, local integration or a
genuine blocker, not after every command. Give brief outcome-focused updates.

Escalate only missing indispensable inputs/access, destructive actions, unresolved
product semantics, significant architecture/security changes or an actual mandatory
failure that cannot safely be resolved. Do independent authorized work meanwhile;
never use time elapsed as approval. Signing/publication/real participant consent
are genuine release prerequisites, not routine inter-milestone approvals.
