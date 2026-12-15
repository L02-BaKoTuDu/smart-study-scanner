# Start here — mobile handoff

M1 is complete. The M2/E-OCR baseline `83ee44d` merged to `main` in PR #17.
The `mobile/m3-management-preview` branch starts at that baseline and contains
the M2 follow-up, OCR scoring correction and M3 work. The latest verification
status is at the end of PROGRESS.md.
This file is a short entry point. Live status remains in tmp/plans/PROGRESS.md.

## Read only what is needed

1. AGENTS.md.
2. tmp/plans/README.md.
3. tmp/plans/PROGRESS.md.
4. tmp/plans/WORKFLOW.md.
5. tmp/plans/phase-02-ocr-search.md for M2 details, or phase-03-management-preview.md for M3.
6. Relevant specification/verification/skill sections only; never load the archive routinely.

## Verified checkpoint

- Baseline `83ee44d` contains the previously verified M2/E-OCR snapshot.
- M2: OCR lifecycle worker, atomic OCR+FTS commit, restart recovery, retry, offline
  Search (global and subject-scoped) and single-emission search.performed.
- 278 tests/31 suites, TypeScript, lint, architecture 97 files and production guard
  Passed. API34 native probe: OCR+Search 8/8, restart 3/3; query latency cold
  19.5 ms, p50 14.3 ms, p95 18.9 ms on a synthetic 300-document corpus.
- E-OCR: createMlKitOcrModule factory plus the real bundled ML Kit Latin 16.0.1
  engine. Offline first-recognition probe 8/8; 110-image KAN-7 benchmark CER 0.444,
  WER 0.601, keyword recall 0.593, median 1490 ms.
- Historical M1 checkpoint: source f11a5e59, no-ff integration 34d1bb1d.
- Evidence and artifact hashes: docs/capture-verification.md and PROGRESS.md.
  No APK, database, dependencies, credentials or signing key is included in Git.

## Next work / boundaries

Review M3 (original PR-13/14: metadata editor, delete/GC and Preview zoom/copy)
against the latest checkpoint. The rebuilt API 34 verification APK passed
native Copy, two-pointer zoom and 200% font checks. M4 follows local M3
integration. The real engine factory is delivered. Main-app binding and
real-OCR end-to-end acceptance belong to M7. See tmp/plans/README.md for the
remaining dependencies.

Normal OCR is PlaceholderOcrEngine and explicitly returns Unavailable. Keep Fake
in isolated deterministic tests. The real engine, models/native OCR adapters and
accuracy benchmark are described in tmp/plans/ocr-handoff.md and
Information/KE_HOACH_TICH_HOP_ML_KIT_E_OCR.md. Preserve the historical native spike
without activating it in normal bootstrap. Physical optics/flash, API33/final APK,
signing, real Sentry privacy/delivery and human review remain pending.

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

Existing local implementation checkout: this workspace (E:/HK261/Mobile/BTL/mobile).
Expo58.1.3/RN0.88.2/React19.3; exact dependencies/scripts are in package/lock.
Reuse installed dependencies, API34 Medium_Phone and compatible native artifacts.
Current verification native fingerprint:
7398aecd945aaf725aab1458f1c57f2cd5a91211553ac00a7e78352353feed5a
(verification APK SHA256 FF09723C96B249A05557F60E8BCFA48668FC231D7868F942889D9DED61F0F594).
Metro is running for the verification app; font1.0, Wi-Fi/data1 and hard-keyboard
IME1 restored after the offline probes. Emulator
contains clearly named synthetic QA fixtures; preserve existing data. Follow
VERIFICATION.md for B1/B2 and the Windows short-CMake staging helper. A fresh
machine needs its own toolchain/environment; never copy secrets or machine caches.
