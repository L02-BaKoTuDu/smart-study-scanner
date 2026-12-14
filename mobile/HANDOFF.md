# Start here — mobile/dev handoff

M1 is complete. Continue from the current `mobile/dev` HEAD; do not restart PR-01–10.
This file is a short entry point. Live status remains in tmp/plans/PROGRESS.md.

## Read only what is needed

1. AGENTS.md.
2. tmp/plans/README.md.
3. tmp/plans/PROGRESS.md.
4. tmp/plans/WORKFLOW.md.
5. tmp/plans/phase-02-ocr-search.md when M2 is authorized.
6. Relevant specification/verification/skill sections only; never load the archive routinely.

## Verified checkpoint

- Original PR-01–08 already implemented; M1 completes original PR-09/10.
- M1 source f11a5e59f75f29c7275c6d2e0cdc50fd66c3933f; no-ff integration
  34d1bb1d7dd5108305b3b8a5de725091797f0108; prior handoff83fdd23.
- 221 tests/27 suites, TypeScript, lint, architecture79 files, production guard
  Passed. Expo Doctor20/20. Native debug/release builds Passed.
- API34 Gallery/Camera, permission/fallback/retake, crop/rotate/EXIF, retained
  Save/retry, subjects/Preview, offline cold restart and font200% verified.
- Evidence and artifact hashes: docs/capture-verification.md. No APK, database,
  dependencies, credentials or signing key is included in Git.

## Next work / boundaries

Next is M2: original PR-11/12, OCR lifecycle and Search. It is not implemented or
authorized by this packaging request. Reconcile H-SEARCH against the approved
specifications before Search acceptance; independent lifecycle work need not wait
for a real engine. Remaining phases/dependencies are indexed in tmp/plans/README.md.

Normal OCR is PlaceholderOcrEngine and explicitly returns Unavailable. Keep Fake
in isolated deterministic tests. Another team member owns the real engine,
models/native OCR adapters and accuracy benchmark: tmp/plans/ocr-handoff.md.
Preserve the historical native spike without activating it. Physical optics/flash,
API33/final APK, signing, real Sentry privacy/delivery and human review remain pending.

Use local workflow and one feature branch per milestone from mobile/dev; merge
--no-ff only after mandatory checks pass. Never alter main, rewrite history or
assume existing remote PRs are merged. The owner authorized publishing this one
mobile/dev checkpoint; future pushes/remote operations still require authorization.
Do not poll remote CI or use GitHub CLI. Remote CI/human review remain Pending.

## Portable specifications and environment

- docs/architecture.md and docs/monitoring.md are the approved normative copies.
- docs/specifications/features.txt is the product Features.txt snapshot.
- docs/specifications/mvp-scope.md is the MVP scope/implementation snapshot.
- tmp/plans/archive/original-plan.md is unchanged audit material, not active instructions.
- On another machine, use these tracked files; the ignored tmp input files and
  Windows cache paths mentioned in older evidence are not prerequisites.

Existing local implementation checkout: D:/BTL2-Mobile/.worktrees/mobile-implementation.
Expo58.1.3/RN0.88.2/React19.3; exact dependencies/scripts are in package/lock.
Reuse installed dependencies, API34 Medium_Phone and compatible native artifacts.
Current debug native fingerprint:
0491d0c0a9aff75e112efc8f3032473b05ef7db99c2b19043f55e0e0c1f651fa.
Metro is stopped; font1.0, Wi-Fi/data1 and hard-keyboard IME1 restored. Emulator
contains clearly named synthetic QA fixtures; preserve existing data. Follow
VERIFICATION.md for B1/B2 and the Windows short-CMake staging helper. A fresh
machine needs its own toolchain/environment; never copy secrets or machine caches.
