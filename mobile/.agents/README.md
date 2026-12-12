# Project Agent Skills

Read [mobile/AGENTS.md](../AGENTS.md) for task routing, dependency boundaries and
development workflows. This directory is the canonical, committed skill store:
normal files under `skills/`, complete supporting references/assets, and shared
upstream license notices under `licenses/`. No global skill or personal MCP setup
is required to read these files after cloning.

## Inventory and provenance

Six custom skills are authored for this project:
[spec-to-architecture](skills/spec-to-architecture/SKILL.md),
[presentation-layer](skills/presentation-layer/SKILL.md),
[domain-layer](skills/domain-layer/SKILL.md), [data-layer](skills/data-layer/SKILL.md),
[layered-testing](skills/layered-testing/SKILL.md), and
[figma-to-react-native](skills/figma-to-react-native/SKILL.md).

| Installed external name | Upstream path | Source / license |
| --- | --- | --- |
| [expo-overview](skills/expo-overview/SKILL.md) | `plugins/expo/skills/expo-overview` | Expo / MIT |
| [expo-project-structure](skills/expo-project-structure/SKILL.md) | `plugins/expo/skills/expo-project-structure` | Expo / MIT |
| [expo-native-ui](skills/expo-native-ui/SKILL.md) | `plugins/expo/skills/expo-native-ui` | Expo / MIT |
| [expo-design-system](skills/expo-design-system/SKILL.md) | `plugins/expo/skills/expo-design-system` | Expo / MIT |
| [expo-router](skills/expo-router/SKILL.md) | `plugins/expo/skills/expo-router` | Expo / MIT |
| [expo-data-fetching](skills/expo-data-fetching/SKILL.md) | `plugins/expo/skills/expo-data-fetching` | Expo / MIT |
| [react-native-best-practices](skills/react-native-best-practices/SKILL.md) | `skills/react-native-best-practices` | Callstack / MIT |
| [react-native-testing](skills/react-native-testing/SKILL.md) | `plugins/vendored/.agents/skills/react-native-testing` | Callstack-vendored RNTL / MIT |
| [upgrading-react-native](skills/upgrading-react-native/SKILL.md) | `skills/upgrading-react-native` | Callstack / MIT; supporting local reference only |

- **Expo:** [expo/skills](https://github.com/expo/skills), revision
  `6ec5639dbb9c75b2e5ee89ff7f0b2c1c0bae9f1f`;
  [copyright/license](licenses/expo-MIT.txt).
- **Callstack:** [callstackincubator/agent-skills](https://github.com/callstackincubator/agent-skills),
  revision `59e9d17446a248b21d86f078fcd0bd2d36db1ca4`;
  [copyright/license](licenses/callstack-MIT.txt).
- The testing skill is the verified official equivalent bundled by Callstack,
  originally from [callstack/react-native-testing-library](https://github.com/callstack/react-native-testing-library),
  not an invented skill under its top-level `skills/`. Preserve the
  [RNTL copyright/license](licenses/react-native-testing-library-MIT.txt).
  The vendor records a content hash, not the original RNTL Git revision; that
  unknown revision is not fabricated. The Callstack revision/path pins our snapshot.

[external-skills.json](external-skills.json) records installation method, source
revisions, paths, resource counts and portable content digests. All 87 external
resource files (including 12 reference images) are copied, not rewritten summaries.
The digest algorithm is specified in the manifest; text newlines normalize to LF
so verification is portable between Windows and Linux. Upstream SKILL.md and
resources are unchanged. Project-specific qualifications live in AGENTS.md.

The eight requested names are available. One additional official Callstack skill,
upgrading-react-native, supplies a required relative link in best-practices.
It is not an instruction to upgrade the app; activation requires an upgrade task.

## Installation and updates

Already cloned this repository? The checked-in copies are ready; no network or
installation is needed to read them. Skills CLI 1.5.18 was used with project scope,
`--agent codex --copy --yes`, from reviewed Git clones supplied by the user because
the agent terminal could not access GitHub/npm. Telemetry was disabled. No runtime
package, plugin, home-folder setup or application test dependency was installed.

To reproduce/update, use the official [Skills CLI](https://github.com/vercel-labs/skills)
and reviewed clones **outside** the application repository. Example PowerShell,
run from `mobile/` (choose unused clone destinations):

```powershell
$skillSources = Join-Path $env:TEMP 'scanner-reviewed-skill-sources'
New-Item -ItemType Directory -Path $skillSources -Force | Out-Null
git clone https://github.com/expo/skills.git "$skillSources\expo"
git clone https://github.com/callstackincubator/agent-skills.git "$skillSources\callstack"
git -C "$skillSources\expo" checkout --detach 6ec5639dbb9c75b2e5ee89ff7f0b2c1c0bae9f1f
git -C "$skillSources\callstack" checkout --detach 59e9d17446a248b21d86f078fcd0bd2d36db1ca4
$env:DISABLE_TELEMETRY = '1'
$env:DO_NOT_TRACK = '1'
npx skills@1.5.18 add "$skillSources\expo" --list --full-depth
npx skills@1.5.18 add "$skillSources\callstack\skills\react-native-best-practices" --list
npx skills@1.5.18 add "$skillSources\callstack\plugins\vendored\.agents\skills\react-native-testing" --list
npx skills@1.5.18 add "$skillSources\callstack\skills\upgrading-react-native" --list
# Inspect the selected SKILL.md files, resources and licenses before installation.
npx skills@1.5.18 add "$skillSources\expo" --skill expo-overview expo-project-structure expo-native-ui expo-design-system expo-router expo-data-fetching --agent codex --copy --yes
npx skills@1.5.18 add "$skillSources\callstack\skills\react-native-best-practices" --agent codex --copy --yes
npx skills@1.5.18 add "$skillSources\callstack\plugins\vendored\.agents\skills\react-native-testing" --agent codex --copy --yes
npx skills@1.5.18 add "$skillSources\callstack\skills\upgrading-react-native" --agent codex --copy --yes
npx skills@1.5.18 list --json
```

No `--global`, `--all`, or wildcard skill selection: unrelated deployment/device
skills are intentionally excluded. CLI 1.5.18 supports the current Node 22.17.1;
the inspected newer CLI README requires Node 22.20+, so check its engines before
changing installer versions. Do not change app dependencies merely to update skills.

For an update, select the new upstream revision, inspect its diff and license
changes, review **all selected resources and any scripts before execution**, then
repeat scoped listing/copy installation. Reapply/update license notices and
external-skills.json counts/digests/revisions; verify local links and AGENTS.md
integration decisions. Include those changes in a normal reviewed PR. Do not run a
blind/global update or automatically adopt new runtime-library recommendations.

Local-source CLI installs generate a `skills-lock.json` containing machine paths.
The newly generated local-source lock entries were not committed; portable provenance
is maintained in external-skills.json instead. Preserve unrelated existing lock
entries if future installs introduce them. Never commit local absolute paths or
pretend this provenance file is the CLI's remote restore lock. Fresh clones use
the committed canonical content, not a developer's source-clone directories.

## Add or change a custom skill

Create `skills/<hyphenated-name>/SKILL.md` with YAML `name` and a discriminating
`description` explaining activation. Keep actionable project constraints and a
short workflow in the entry point; add supporting material only when needed.
Use relative links, preserve automatic discovery where supported, and update the
registry/routing in AGENTS.md. Do not duplicate framework manuals. Validate YAML,
name/directory agreement, links and realistic task behavior before committing.

## Coding agent and Figma setup

Open `mobile/` as the agent's working scope. Codex can discover `.agents/skills/`;
Skills CLI recognized these project-scoped copies. A fresh turn/session refresh may
be needed for the host's catalog. For a client without automatic discovery, ask
it to read AGENTS.md and the named local SKILL.md explicitly. Other clients may
need their own configuration; universal automatic compatibility is not claimed.
Do not create duplicate skill trees merely to advertise additional clients.

Figma MCP is configured/authenticated separately in the developer's client,
following [official setup documentation](https://developers.figma.com/docs/figma-mcp-server/).
Use the remote server or supported desktop setup according to that client/account;
discover available tools and read their required guidance before use. No personal
MCP config, token or authentication state is committed here. MCP availability in
one agent session does not prove it is installed for every developer. Supplied
screenshots/exports remain a fallback, with missing design facts explicitly noted.

## Compatibility and validation

The app scaffold lacks a configured test stack and navigation library. Router
guidance is dormant until adopted. Upstream examples may assume extra Expo skills,
UI packages, iOS-specific APIs, web loaders or profilers; the resolved integration
rules in AGENTS.md restrict them to the approved task, existing dependencies and
Presentation/Domain/Data boundaries. RNTL component guidance does not replace
custom Domain/Data Integration Test strategy or establish a test framework.

Setup verification: all 15 SKILL.md frontmatters/names and local resources/links
are checked; external copies are compared with their pinned sources; regular-file
Git delivery is checked without symlinks. Hypothetical routing dry runs cover a
scanning specification, Domain operation, API adapter, Figma screen, Unit/Integration
tests and a small UI bug. No hypothetical feature is implemented and no app build,
runtime, Figma rendering or automated application-test success is implied.

All 294 local Markdown links resolve. The 87 upstream resource copies match their
reviewed sources byte-for-byte before Git newline conversion; portable digests
also verify the Git-delivered content. All staged paths are guidance/skill files;
credential-pattern and application-scope checks pass. Authored files pass
`git diff --check`. The whole diff reports 80 trailing-whitespace warnings already
present in Callstack reference examples; these are retained to preserve upstream
content. They are not unresolved skill/link failures.

The following manual dry runs inspect routing and required decisions only:

| Hypothetical request | Selected skill route | Checked outcome |
| --- | --- | --- |
| Analyze a document-scanning specification | spec-to-architecture; Expo overview only for framework-specific questions | Derive criteria/contracts/states/test traceability; report missing permission/OCR/API decisions rather than implementing assumptions. |
| Implement a Domain use case | domain-layer + layered-testing | Pure TypeScript behavior and fake repository contracts; no React, native modules or Sentry in Domain. |
| Integrate a backend API | data-layer + layered-testing + expo-data-fetching; domain-layer if its contract changes | Use the real API schema, map DTO/failures, test repository/client boundaries; no screen-level API calls. |
| Implement a supplied Figma screen | figma-to-react-native + presentation-layer; Expo overview/native-ui/design-system as relevant | Retrieve exact design evidence, reuse tokens and native UI, preserve layers; Router stays dormant and unavailable visual checks remain pending. |
| Write Unit and Integration Tests | layered-testing + affected layer; react-native-testing for components | Separate pure Domain, mapping, repository and cross-layer boundaries; version-match RNTL and disclose mocks. Missing test infrastructure is reported. |
| Fix a small UI bug | presentation-layer + layered-testing; relevant UI guidance only | Reproduce and verify the targeted behavior, use a meaningful regression check; no full architecture rewrite or speculative performance-library change. |

All six routes were reviewed against AGENTS.md and the relevant skill instructions.
They are guidance dry runs, not executed application tests or independent student
review. Real-feature effectiveness and client-specific automatic invocation remain
to be evaluated during development.
