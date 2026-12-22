# PR-02: deterministic test foundation

Scope: test tooling and enforcement for the existing scaffold, from main
`bd0d18b0957226aaa413cbd6e7695096bb0ee624`. No runtime dependency, entry,
Metro/Babel/native configuration or CI workflow changes are included.

## Installed compatibility

The project's Expo CLI selected Jest30.5.2 and jest-expo58.0.16 for SDK58. RNTL
14.1.1 uses test-renderer1.3.0 with React19.3; @react-native/jest-preset0.88.2
matches the installed RN version. Actual npm lockfile resolutions are committed.
No deprecated react-test-renderer was added. Production dependencies remain
Expo58.1.3, RN0.88.2, React19.3 and Sentry8.28.1.

## Commands and boundaries

| Command | Purpose / actual boundary |
| --- | --- |
| `npm run typecheck` | Strict app compiler plus separate test compiler; Jest/Node test globals do not enter the app compiler |
| `npm run test:ci` | Architecture check, then all substantive Jest tests noninteractively/in band |
| `npm run test:unit` | Unit folder, including entry privacy and checker regressions |
| `npm run test:components` | RNTL presentation folder (`test:presentation` is the direct script) |
| `npm run check:architecture` | Parse TS/JS imports with TypeScript, resolve paths/aliases, check production graph and cycles |

Repository integration tests are Not Applicable in PR-02: no repository exists
yet. PR-03 adds real contract integration suites and their group script. No empty
group, placeholder suite or coverage percentage is represented as passing.

The existing Android CI already discovers `test:ci`; no workflow edit is needed.
The Expo preset's default `passWithNoTests=true` is explicitly overridden with
false. The project's existing flat ESLint rules remain, with Jest globals scoped
only to test files. No production Babel config was added for Jest.

## Meaningful scenarios and observed results — 2026-12-13

- 28 Jest tests across three suites passed: nine Sentry entry tests, 18 architecture
  cases and one accessible scaffold render. No snapshot-only assertions.
- Sentry is mocked before loading the real entry. Missing/blank DSN cannot init
  or wrap the SDK; configured DSN/environment and opt-out collection defaults are
  asserted; scope/request payload sentinels are removed by the actual beforeSend
  callback. No client/network/event is created. This is not a native/wire privacy audit.
- Real RNTL14 renders the actual App with Expo's mocked native boundary. It proves
  the heading/subtitle are present and visible, not Android runtime behavior.
- Checker regression fixtures use real TypeScript resolution and subprocess CLI
  exits: type-only public imports accepted; forbidden Domain/framework imports,
  import-type expressions, alias/deep imports, Core-to-feature, Presentation/Data
  violations, own/cross-feature module/UI access, test-support imports, nonliteral
  module loading, private barrel leaks and cycles rejected.
- A temporary real failing Jest assertion returned exit1 with expected/received
  diagnostics; the owned probe file was removed. An empty test selection also
  returned exit1. Neither negative probe is committed as a failing suite.
- Typecheck and ESLint passed. Online Expo compatibility passed; pinned Expo
  Doctor1.21.9 passed 20/20. No offline fallback or validation exclusion.

The checker is an import-graph rule checker, not proof of every architectural or
privacy property. Behavioral/native checks remain owned by each feature PR.
No unit mock or screenshot is substituted for SQLite/files/ML Kit execution.

Device verification is Not Applicable to this test-only runtime-neutral change:
app source, runtime dependencies, entry, Metro/Babel and native config are
unchanged. The earlier [API34 baseline](baseline-verification.md) remains bounded
startup evidence. Hosted CI must still build the locked app and run tests for this
PR's exact head; its actual result is tracked in the PR, not inferred here.

The task owner separately approved H-TEST and H-DATA; see
[implementation decisions](implementation-decisions.md). Those approvals are not
independent student review or native verification. AI contribution is disclosed
in [AI_ASSISTANCE.md](../../AI_ASSISTANCE.md).
