# Mobile agent instructions

## Context loading and authority

Default order, reading only what is needed:
1. This AGENTS.md.
2. [plans/README](tmp/plans/README.md).
3. [plans/PROGRESS](tmp/plans/PROGRESS.md): actual base, status, authorization, sources.
4. [plans/WORKFLOW](tmp/plans/WORKFLOW.md).
5. Current phase plan from the index.
6. Relevant specification, VERIFICATION/case and skill sections only.

Do not load unrelated phases, the full archived plan, every skill or stale handoff
files during normal implementation. tmp/plan.md is only an entry point. PROGRESS
is the centralized status/handoff, updated at meaningful checkpoints. Spec source
checkouts differ in this workspace; use its source map instead of stale copies.
Current task-owner instructions override archived PR/CI/native-engine policies.
Documentation-only requests do not authorize app edits, installs, builds or merges.

## Existing architecture — reuse, do not redesign

Capture, Library (Documents + Subjects), OCR, Search and Catalog retain their
approved boundaries. Presentation → pure Domain; Data → Domain. Domain has no
React/Expo/native, Data/Presentation, navigation or application telemetry/SDK import.
Screens use Domain-facing public contracts, not SQL/HTTP DTOs or concrete clients.
Cross-feature imports use public APIs; factories and thin Router files compose
explicit ports. Manual DI owns one graph/resource lifetime, no service locator,
global container or speculative state/network/UI framework. Preserve acyclic
imports, shared Save/receipt protocol, immutable app-owned images/leases, SQLite
transactions/FTS, revision guards and existing StyleSheet/Figma tokens.

PR-01–08 are implemented, not scaffold work to repeat. Installed versions/scripts
are in the implementation checkout's manifest/lock, not old README assumptions.
Keep SDK-supported compile/target/New Architecture and actual Android13/API33
requirements; minSdk metadata and API34 execution never prove API33 runtime.

## Local execution

Follow WORKFLOW: Design → Coding → Test → Verify → Local Review → Local Merge.
After implementation authorization, use local mobile/dev from verified existing
work, one feature branch per consolidated milestone, diff/architecture review and
git merge --no-ff only after all applicable mandatory local checks pass. Continue
automatically to the next ready milestone; no routine approval between milestones.
Never modify main or rewrite existing history; preserve branches, dirty files and
remote PRs. No push/fetch/pull, GitHub PR/CLI/API operation or remote CI polling.
Remote CI and independent human review remain Pending, not local merge gates.
Backend/Sentry access needed for application functionality remains permitted.

Use low reasoning for routine work, medium for standard implementation and high
for complex state/transactions/privacy/debugging. Reuse approved patterns/decisions.
Target tests during coding; full required regression at milestone completion.
Reuse unchanged results, compatible debug APK/Metro and incremental native builds.
No repeated full planning, environment probes, clean builds or reinstalls without
an actual changed prerequisite. Use concise outcome-focused progress updates.
Escalate only genuine blockers, destructive actions or significant unresolved
architecture/product/security decisions. Preserve every mandatory test/device/
privacy/acceptance gate; a failed mandatory local check prevents local merge.

## OCR ownership and release boundary

Use [ocr-handoff](tmp/plans/ocr-handoff.md). M7 binding is now explicitly authorized:
consume the delivered createMlKitOcrModule through the normal public module with
the same graph-owned image reader. Maintain OcrEngine and isolated deterministic
Fake tests. This agent owns DI/lifecycle/persistence/retry/recovery/Search/telemetry,
not new native adapters/models/accuracy research. Do not reinstall ML Kit, select
models or extend the engine algorithm. Placeholder is historical fixture-only,
reports Unavailable and must not be in the M7 normal bundle. No production Fake
import or public engine toggle. M6 evidence remains versioned history. Internal
M7 APK uses debug signing/Noop until the distinct privacy/evaluation/signing gates
are actually closed; a working real engine alone is not final acceptance.

## Load only relevant skills

Paths are relative to mobile; read the activated SKILL.md once per session and
only needed supporting references. Tell the user when first applying a skill.

| Task | Skill path(s) |
| --- | --- |
| New nontrivial design/unresolved architecture | [.agents/skills/spec-to-architecture/SKILL.md](.agents/skills/spec-to-architecture/SKILL.md) |
| Business rules/contracts | [.agents/skills/domain-layer/SKILL.md](.agents/skills/domain-layer/SKILL.md) |
| Persistence/API adapters | [.agents/skills/data-layer/SKILL.md](.agents/skills/data-layer/SKILL.md) |
| Screens/forms/hooks | [.agents/skills/presentation-layer/SKILL.md](.agents/skills/presentation-layer/SKILL.md) |
| Tests/regression | [.agents/skills/layered-testing/SKILL.md](.agents/skills/layered-testing/SKILL.md); [RNTL](.agents/skills/react-native-testing/SKILL.md) only component APIs |
| Approved design frames | [.agents/skills/figma-to-react-native/SKILL.md](.agents/skills/figma-to-react-native/SKILL.md) plus presentation; inspect exact design/interactions/assets |
| Expo-specific changes | [.agents/skills/expo-overview/SKILL.md](.agents/skills/expo-overview/SKILL.md), then only matching [Router](.agents/skills/expo-router/SKILL.md), [native UI](.agents/skills/expo-native-ui/SKILL.md), [design tokens](.agents/skills/expo-design-system/SKILL.md) or [data fetching](.agents/skills/expo-data-fetching/SKILL.md) |
| Measured RN performance issue | [.agents/skills/react-native-best-practices/SKILL.md](.agents/skills/react-native-best-practices/SKILL.md) |
| Explicit new-project/upgrade task only | [.agents/skills/expo-project-structure/SKILL.md](.agents/skills/expo-project-structure/SKILL.md), [.agents/skills/upgrading-react-native/SKILL.md](.agents/skills/upgrading-react-native/SKILL.md) |

Project boundaries qualify upstream examples: no flat-layout migration, Tailwind/
UI/state/caching library adoption, raw screen networking, platform redesign,
home-folder/global tooling/plugin setup or unrequested SDK upgrade. Existing Expo
CNG config/native changes must be preserved. Match actual RNTL/library versions;
missing upstream siblings are not installed skills. Installed Android/Sentry tools
require their relevant skill only when used. No whole-catalog loading or automatic
delegation. Skills and read access never authorize backend/service writes beyond
the user's task, deployment, signing changes or other out-of-scope operations.

## Verification, privacy and integrity

Owner-approved v11 evaluation releases start manual technical diagnostics
automatically; Settings contains read-only Privacy information, not a consent
toggle. Keep test/Fake builds disabled and all payload allowlists/exclusions.
See docs/v11-diagnostics-release.md; v7–v10 consent evidence is historical.

Use [VERIFICATION](tmp/plans/VERIFICATION.md) for exact profiles/build/device/gates;
phase plans supply scenarios. Docs changes get document checks, not app rebuilds.
Keep real vs mocked, historical vs current, candidate vs final and Placeholder vs
Fake vs real engine evidence distinct. Never invent passes, metrics, independent
review, user-study results or recognition. Record actual exits/build/fixture/engine
identity and blockers. Screenshots alone are not behavior tests.

No credentials/signing keys/APKs/personal MCP config in Git. EXPO_PUBLIC values
are public. No raw images/OCR/title/query/subject/IDs/URIs/passwords/tokens/request
bodies or SDK causes in usage telemetry. Preserve strict allowlists/Noop/failure
isolation and final-wire/account/privacy gates; Fake/automated flows cannot
initialize a real telemetry client. No automatic console/native logs, taps,
Replay/profiling/sessions, new persistent telemetry queue or unrequested provider.
Use synthetic/consented fixtures and scoped fault hooks; preserve real user data.

Update ../AI_ASSISTANCE.md at the repository root for significant implementation with actual L0–L3 work;
do not present AI code as independently student-authored or invent student review.
Skills do not authorize outsourcing the assessed submission; follow Assignment 3.
Independent human review and real >=5 non-team participant evidence remain
explicit final responsibilities. Local automatic integration does not assert them.
