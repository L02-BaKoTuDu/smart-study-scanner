# Phase 6 — verification and APK preparation

Shared execution/DoD: [WORKFLOW](WORKFLOW.md). Shared checks: [VERIFICATION](VERIFICATION.md).
Status and authorization: [PROGRESS](PROGRESS.md). Do not reload unrelated phases.

## Original requirements and dependency edges

| Original ID | Requirements | Original prerequisites (retained) | Spec sections |
| --- | --- | --- | --- |
| PR-19 | F1-F5/FLOW-01-FLOW-09, Assignment 3 §4.2 >=5 non-team participants and §4.3 actual interaction/reliability analysis; monitoring.md MON-EVALUATION; Gate F. | PR-10, PR-18. | A§12/18-20/22-25. |
| PR-20 | Android13/API33 runtime, A§19.4/24, storage/OCR recovery and physical capture gaps. | PR-19. | A§11.5/19.4/20/24. |
| PR-21 | Complete approved MVP, required backend/monitoring, production OCR, standalone/API33 assignment acceptance; Gate G. | PR-20. | A§11/19/20/22-25. |

## M6 — pre-integration verification and APK

Depends on M1–M5 local integration. Future branch: mobile/m6-preintegration-apk.
It does not require E-OCR. This is preparation against original PR-19/20/21,
NOT completion of their production-engine/evaluation acceptance criteria.

1. Run complete applicable API34 offline/online/permission/storage/recovery/context/
   batch regressions with normal Placeholder and separately controlled Fake.
   Measure query latency and UI/resource stability with declared dataset/device;
   a 30-minute app session is not an OCR accuracy benchmark. Fix/retest actual
   app defects, preserving deterministic negative/privacy/architecture tests.
2. Obtain actual API33 access and execute the same candidate's applicable flows;
   retain separate API34/API33/metadata/physical camera/ABI evidence. No lower
   target/compile SDK workaround or API33 claim inferred from minSdk/API34.
3. Prepare release guards, version/ABI/build identity, approved custodian signing
   procedure and local incremental standalone build. Existing build:apk invokes
   EAS/cloud and is not used under the local-only workflow. A local release helper,
   if needed, is an explicit implementation task, not an assumed existing script.
4. Package only normal Placeholder composition with bundled JS/assets and no
   Fake/test interface. Verify SDK/ABI/signature/alignment/SHA/install/restart and
   same-certificate upgrade preservation, using owned fixture data and Metro off.
   Label artifact, manifest and user-visible build identity PRE-INTEGRATION / OCR
   UNAVAILABLE. It is never a fully accepted production MVP or final submission.
5. Prepare consent/task protocol and recruit through the responsible human for
   >=5 non-team participants; placeholder pilots, if any, are separate exploratory
   evidence and cannot satisfy real-engine study/production metric requirements.
   Record external/account/API33/physical/signing gaps precisely for M7.

Local M6 DoD: all applicable candidate gates pass; every production-only original
AC still Pending with M7/E-OCR owner. Do not mark F/G or PR-19–21 fully complete.

## M7 — final integration, evaluation and exact production APK

Depends on M6 AND E-OCR acceptance packet, actual Sentry privacy/query/account
gates, live backend evidence, API33/physical access, participants and signing.
Future branch: mobile/m7-final-acceptance. If engine is absent, stop this milestone
as Blocked while preserving the pre-integration build; do not simulate completion.

1. Review/consume the externally supplied engine/factory/commit through manual DI
   per ocr-handoff. Application team integrates and verifies contracts/lifecycle,
   not ML Kit installation, native adapter code, model choice or accuracy benchmarks.
   Reuse the same app pipeline/tests; normal final composition cannot contain
   Placeholder/Fake. Native fingerprint changes require an appropriate B1 build.
2. Jointly execute real first-offline Save → OCR → current persisted text/index →
   Search → same image Preview, empty/failure/Retry/restart/physical-capture flows.
   Obtain external real-engine quality/resource/corpus report for PR-16; functional
   integration testing by this team is not an accuracy benchmark or a model decision.
3. Finish PR-18/EMU-024 real-OCR telemetry and final-wire proof; keep success/no_text
   reliability separate from accuracy and placeholder/Fake/control environments.
4. Execute production API34 end-to-end/hard-case gates; at least five actual
   non-team participants with consented tasks/counts/observations. Interpret actual
   interaction/reliability counts and identical denominators/filters, relevance,
   losses/sampling/retention, and improvement/retest evidence. Targets (5–10
   participants, retrieval>=80%, time reduction>=50% without lower success,
   SUS>=70, query<1s and external >=30-image quality target disposition) require
   declared metrics/results; never fabricate a target success or substitute mocks.
5. Verify actual API33 production candidate, resolve recovery/physical/ABI defects.
   Then build/freeze the final custodian-signed standalone APK and test the exact
   same SHA on API34 AND API33, clean fixture install and same-signature upgrade,
   Metro/Expo Go off, offline core plus actual Catalog/monitoring behavior.
6. Record version/commit/lock/native/engine/SHA/certificate/SDK/ABI/privacy manifest,
   candidate-versus-final results, limitations, AI disclosure and authorized handoff.
   No committed APK/keys or publication without distribution authorization.

## Skills / shared scenario ownership

Read A§11/12/18–20/22–25, relevant Features/FLOWs, monitoring §§8–14 and the
OCR handoff. Layered-testing; RNTL/Figma/presentation only for actual defects;
performance guidance for measured app behavior; Expo overview only build/native
issues. Human owns recruitment/consent and signing inputs; external OCR team owns
engine implementation and quality benchmark. No whole skill-catalog reload.

M6 runs applicable non-production portions of EMU-025/026/027/028/029–032 on a
clearly identified candidate. They do NOT pass original production cases. M7
executes complete EMU-021/024–032 plus affected EMU-009–020/022/023. Use the shared
full gate; carry all mandatory failures as blockers. Current remote CI/independent
human review remain Pending; local merges use WORKFLOW, not a GitHub approval gate.

After successful M7 local review/merge, prepare the exact artifact for the
authorized human handoff. Production acceptance cannot be declared with Placeholder.

## Acceptance register

The following original criterion text is retained. Checkboxes are not fresh test
results; PROGRESS records actual outcomes. External/production-only criteria stay
pending until their named owner supplies evidence. Workflow/engine ownership
exceptions are explicit in WORKFLOW and ocr-handoff, never inferred as passes.

### PR-19 acceptance criteria

- [ ] AC-19.1: All approved F/US/FLOW requirements map to executed passing tests or an explicitly nonmandatory documented limitation.
- [ ] AC-19.2: Production offline and backend-unavailable journeys preserve saved documents and correct retrieval/context.
- [ ] AC-19.3: Evidence distinguishes Fake results, real model evaluation, API34 runtime, CI and unmeasured research targets.
- [ ] AC-19.4: At least five participants outside the development team actually test the application, with consented task counts and observation evidence.
- [ ] AC-19.5: Actual interaction and reliability metrics are interpreted with relevance, denominators, offline/sampling/retention limitations and evidence-based recommendations; synthetic data is excluded.

### PR-20 acceptance criteria

- [ ] AC-20.1: The production candidate actually installs and executes required offline/native flows on API33.
- [ ] AC-20.2: Metadata, API34 runtime and API33 runtime evidence are separate and tied to known builds.
- [ ] AC-20.3: Mandatory recovery/physical compatibility defects are resolved and affected regressions rerun.

### PR-21 acceptance criteria

- [ ] AC-21.1: The exact final signed APK contains approved MVP/native modules and only production OCR, with JS/assets bundled.
- [ ] AC-21.2: It installs/cold-starts and runs required offline/persistent workflows on API34 and API33 with Metro stopped.
- [ ] AC-21.3: Signing/version/SHA/metadata/privacy/evidence and authorized distribution instructions are complete; no APK/secret is committed.
- [ ] AC-21.4: Final production monitoring/privacy/release/test isolation and actual external-participant metric analysis are verified, with candidate-vs-final artifact evidence clearly separated.
