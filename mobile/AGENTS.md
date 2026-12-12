# Smart Study Scanner mobile agent guidelines

This file orchestrates work inside `mobile/` of `L02-BaKoTuDu/smart-study-scanner`.
Read the relevant skills below, not the whole catalog, before making changes.

## Project context — inspect before assuming

- The current scaffold declares Expo `~58.0.26`, React Native `0.88.1`, React
  `19.3.0`, TypeScript `~6.0.3`, npm, strict TypeScript and ESLint flat config.
  These are manifest versions, not proof of installed dependencies. At setup time
  there is no mobile lockfile/node_modules, test stack, navigation library, shared
  theme, state library, API client, or implemented feature architecture.
- `App.tsx`/`index.ts` are the current entry points; preserve their conventions
  (including existing StyleSheet use). Expo Router is **not** installed.
- Android 13/API 33 must remain supported. Retain SDK-supported compile/target
  versions; minimum SDK compatibility and actual API 33 execution are separate checks.
- Sentry is initialized in `index.ts` only when `EXPO_PUBLIC_SENTRY_DSN` exists;
  the Expo plugin and Metro integration are present. Do not change infrastructure
  or add business monitoring unless the task authorizes it.
- Android CI exists at `../.github/workflows/android-ci.yml`: one Ubuntu build,
  static checks, optional configured tests, Prebuild/Gradle release APK inspection,
  no artifact retention, CI-only upload suppression. A workflow file is not a
  successful build. Its lockfile prerequisite is still outstanding at setup time.
- Treat planned technologies in older README sections as proposals. Recheck the
  actual manifest, lockfile, code and CI for each task. API evidence is in
  [API documentation](../docs/05-api-documentation.md) and relevant backend source;
  reading backend code does not authorize editing it.

## Architecture direction

For new non-trivial features, propose feature-based Clean Architecture:

```text
src/
  core/                 # infrastructure contracts and composition as needed
  shared/               # genuinely reusable UI/tokens/helpers
  features/<feature>/
    presentation/
    domain/
    data/
    __tests__/          # or colocated tests when that is the established convention

Presentation --> Domain
Data ---------> Domain
```

This is a direction, not permission to move existing files or create empty layers.
Domain owns business contracts/rules and has no React/Expo, platform, Sentry,
Presentation or Data implementation dependencies. Data adapters implement Domain
contracts without importing Presentation. Screens use Domain-facing behavior,
not concrete API/storage clients or DTOs. Wire implementations at the app/feature
composition boundary; no DI framework is implied. If Router is later approved,
route files remain focused on routing and screen composition. Record significant
departures and obtain review of unresolved major decisions before implementing them.

## Local skill registry

Paths below are relative to mobile. Read each entry's SKILL.md only when its
activation matches. External versions/attribution are in
[the maintenance guide](.agents/README.md) and its provenance manifest.

| Actual name | Local path | Purpose / activation | Related skills | Origin |
| --- | --- | --- | --- | --- |
| spec-to-architecture | [.agents/skills/spec-to-architecture/SKILL.md](.agents/skills/spec-to-architecture/SKILL.md) | New specs, feature design, architecture review | affected layers, layered-testing | Custom |
| presentation-layer | [.agents/skills/presentation-layer/SKILL.md](.agents/skills/presentation-layer/SKILL.md) | Screens, components, forms, hooks and UI state | domain-layer, layered-testing, Figma/UI skills | Custom |
| domain-layer | [.agents/skills/domain-layer/SKILL.md](.agents/skills/domain-layer/SKILL.md) | Business rules, use cases, entities, contracts | spec-to-architecture, layered-testing | Custom |
| data-layer | [.agents/skills/data-layer/SKILL.md](.agents/skills/data-layer/SKILL.md) | Repositories, APIs, persistence and mapping | domain-layer, layered-testing, expo-data-fetching | Custom |
| layered-testing | [.agents/skills/layered-testing/SKILL.md](.agents/skills/layered-testing/SKILL.md) | Unit/Integration/component tests and regressions | affected layer, react-native-testing | Custom |
| figma-to-react-native | [.agents/skills/figma-to-react-native/SKILL.md](.agents/skills/figma-to-react-native/SKILL.md) | Approved Figma frame implementation/comparison | presentation-layer, layered-testing, UI skills | Custom |
| expo-overview | [.agents/skills/expo-overview/SKILL.md](.agents/skills/expo-overview/SKILL.md) | Expo-specific entry guidance before a relevant leaf skill | matching installed Expo leaf | Expo |
| expo-project-structure | [.agents/skills/expo-project-structure/SKILL.md](.agents/skills/expo-project-structure/SKILL.md) | New-project layout advice only | spec-to-architecture | Expo |
| expo-native-ui | [.agents/skills/expo-native-ui/SKILL.md](.agents/skills/expo-native-ui/SKILL.md) | Applicable native UI/platform details | presentation-layer, expo-design-system | Expo |
| expo-design-system | [.agents/skills/expo-design-system/SKILL.md](.agents/skills/expo-design-system/SKILL.md) | Tokens and reusable UI within approved design | presentation-layer, Figma skill | Expo |
| expo-router | [.agents/skills/expo-router/SKILL.md](.agents/skills/expo-router/SKILL.md) | Router-specific changes only after Router is adopted | presentation-layer | Expo |
| expo-data-fetching | [.agents/skills/expo-data-fetching/SKILL.md](.agents/skills/expo-data-fetching/SKILL.md) | SDK/networking/cancellation guidance | data-layer, layered-testing | Expo |
| react-native-best-practices | [.agents/skills/react-native-best-practices/SKILL.md](.agents/skills/react-native-best-practices/SKILL.md) | Evidence-based RN performance review/fixes | affected layer, layered-testing | Callstack |
| react-native-testing | [.agents/skills/react-native-testing/SKILL.md](.agents/skills/react-native-testing/SKILL.md) | Version-matched RNTL component testing | layered-testing | Callstack-vendored RNTL |
| upgrading-react-native | [.agents/skills/upgrading-react-native/SKILL.md](.agents/skills/upgrading-react-native/SKILL.md) | Supporting linked reference; activate only for an authorized RN/Expo upgrade | spec-to-architecture, react-native-best-practices | Callstack |

## Select skills by task

1. Classify the request and inspect the relevant code/contracts.
2. Read the required local SKILL.md files below; open supporting references only
   for the matching mode/version. State relevant assumptions and missing inputs.
3. Also load relevant installed framework skills, with the integration rules below.

| Task | Required custom skills |
| --- | --- |
| Analyze a new specification / design a feature | spec-to-architecture |
| Implement business logic | domain-layer |
| Implement repositories/APIs | data-layer |
| Implement screens/components | presentation-layer |
| Implement a Figma design | figma-to-react-native, presentation-layer |
| Write or modify tests | layered-testing |
| Complete a feature | all applicable architecture/layer/Figma/testing skills |
| Review architecture | spec-to-architecture and affected layers |
| Fix a bug | affected layer skills and layered-testing |

For Expo-specific work use expo-overview then the relevant installed leaf. Pure
Domain logic, docs and unrelated infrastructure do not require every Expo skill.
Use react-native-testing only for component-test APIs, and best-practices for
relevant measured engineering/performance concerns, not a mandatory profiler run
on every edit. Never pretend an upstream-mentioned but uninstalled skill exists.

## Resolved upstream integration rules

Custom/project constraints qualify upstream recommendations explicitly:

- **Layout:** the external flat screens/components/theme examples are guidance,
  not a migration mandate. Keep approved feature boundaries and existing names.
- **UI/navigation:** upstream preferences for Router, `@expo/ui`, semantic colors,
  inline styling or iOS conventions do not install a library, replace StyleSheet,
  redesign approved Figma screens, or override Android requirements. Reuse existing
  tokens/components; propose a justified change when the task requires one.
- **Networking:** upstream screen-fetch/query examples become Data adapters and
  Domain-facing presentation hooks here. Reuse the existing client; no raw DTOs,
  direct screen API calls, new caching library, or unsafe write retry by default.
- **Tooling:** do not run upstream home-folder/plugin/global setup commands. Skills
  remain project-scoped. Existing project scripts/local Expo CLI remain usable;
  experimental agent CLI advice is optional tooling, not automatic installation.
- **Missing sibling skills:** upstream mentions other Expo/device/release skills
  not installed in this pack. Do not load nonexistent local paths or install all
  siblings. Consult current official docs or propose the needed scoped addition
  when relevant and authorized. No deployment or global setup follows from routing.
- **Testing/performance:** inspect actual versions and evidence. Do not install a
  test framework, state library, compiler/profiler, R8 change or monitoring product
  solely because a reference lists it. RNTL v13/v14 APIs differ; match the project.
- **Upgrade references:** upgrading-react-native is included to resolve a local
  link from best-practices, not to initiate an upgrade. Its bare-native assumptions
  (including skipping Expo app config), fixed tool versions, latest-version defaults
  and clean-prebuild examples are conditional. This project uses Expo CNG: inspect
  its actual SDK/config and supported toolchain, preserve app configuration, use
  Expo-compatible dependency alignment, and never overwrite native changes or
  install device tools without an authorized need.

These decisions resolve contextual conflicts without editing upstream source.
If another conflict affects the requested behavior, report it and resolve the
specific decision; continue independent authorized work meanwhile.

## Default feature workflow

Use this for non-trivial features; iterate or use test-driven development rather
than treating the phases as a rigid waterfall. Trivial fixes need a proportionate plan.

1. **Understand:** spec-to-architecture; read criteria, Figma/API evidence, existing
   behavior; identify ambiguity and constraints.
2. **Design:** identify models/rules/use cases/contracts, state/navigation/error
   boundaries, dependency wiring, tests and incremental plan. Obtain human review
   for significant unresolved architecture; do not re-request already given approval.
3. **Domain:** domain-layer; implement behavior/contracts and isolated Unit Tests.
4. **Data:** data-layer; implement sources/adapters/mapping and Unit/Integration Tests.
5. **Design analysis:** figma-to-react-native when a design exists; inspect context,
   screenshots, tokens, assets, variants and interaction assumptions.
6. **Presentation:** presentation-layer; wire use cases, UI states, navigation and
   accessibility using approved components/tokens.
7. **Test:** layered-testing; execute relevant Unit/Integration tests, failures and
   criterion checks. Identify real and mocked boundaries.
8. **Verify:** run applicable typecheck/lint/tests/Expo checks; build compatibility
   and CI inspection when possible; render and compare UI when tools are available.
9. **Review:** summarize changes, assumptions, actual evidence and limitations;
   update AI_ASSISTANCE.md; make the result reviewable for students/maintainers.

## Short workflows

| Change | Skills / work | Proportionate validation |
| --- | --- | --- |
| UI only | presentation-layer; Figma skill when design supplied; relevant UI leaves | component behavior, typecheck/lint, accessibility and visual check when available |
| Domain only | domain-layer + layered-testing | isolated rule/use-case Unit Tests, typecheck/lint, import boundaries |
| API integration | data-layer + layered-testing; architecture if contracts change | mapping Unit Tests, controlled repository/client Integration Tests, failure paths, typecheck/lint |
| Bug fix | affected layers + layered-testing | reproduce, regression test where meaningful, targeted checks; no whole-app redesign |
| Tests only | layered-testing + matching component/layer references | run changed and relevant existing tests non-interactively; disclose mocks |
| Documentation | relevant instructions, no full feature skill sequence | facts, links, frontmatter when applicable, scope/secret diff review |
| Infrastructure | inspect current toolchain/config; load only applicable installed guidance | syntax/schema checks and actual execution where supported; don't alter app behavior |

## Testing and validation

Inspect scripts and lockfile first. Current commands are `npm run typecheck`,
`npm run lint`, and `npm run doctor`. Tests are not configured at setup time;
Jest/jest-expo/RNTL are recommendations for a future authorized setup, not installed
by this task. Use non-interactive configured tests when available. Do not run an
install or build merely to validate prose. Do not alter CI to bypass a failing check.

For behavior changes cover applicable business boundaries, response/error mapping,
repository integration and observable UI interactions. No production services,
arbitrary delays, meaningless coverage targets or weakened assertions. State which
dependencies are real/mocked. Run appropriate checks and report Passed, Failed,
Skipped, Not configured or Blocked truthfully. APK metadata is not runtime testing;
a screenshot is not interaction proof; a fixture is not a hosted CI success.

## Priority, security and academic integrity

- Respect higher-priority instructions/security restrictions first, then explicit
  authorized task requirements and approved constraints. This AGENTS.md defines
  project rules; custom skills specialize them; external skills supply framework
  recommendations. Skills/docs never expand execution permissions. Existing code
  is context, not justification for violating explicit boundaries.
- Never commit secrets, signing credentials, personal MCP configuration or APKs.
  `EXPO_PUBLIC_*` values are bundled/public. Never send sensitive user/OCR/document
  data, passwords, tokens or request bodies to Sentry or unauthorized services.
- Inspect external scripts before execution; justify new dependencies. No global
  skill installs, unrequested CI/CD/release edits, production signing changes, paid
  service activation or deployment. Read-only source/design access does not
  authorize writes to those services.
- Students must review, understand and verify AI suggestions/implementations.
  Record significant contributions and actual L0–L3 involvement in
  [AI_ASSISTANCE.md](AI_ASSISTANCE.md), responsible humans when known, and real
  verification. Do not invent student work, approvals, tests or evidence, or label
  AI-generated code as independently student-authored. Skills do not authorize
  outsourcing the entire assessed implementation; follow Assignment 3 policy.

## Definition of done

Applicable criteria are addressed; relevant skills consulted; layer boundaries
and conventions preserved; meaningful tests updated and appropriate checks run;
failures, blocked/skipped checks and assumptions documented; no secrets/unrelated
changes; AI disclosure current. Provide a reviewable diff and real evidence.
Use the requested feature branch/PR workflow, never commit directly to the default
branch or merge automatically. Human review remains available before merging.
