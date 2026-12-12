---
name: layered-testing
description: Plan, write, review, and execute deterministic Unit and Integration Tests across Smart Study Scanner Presentation, Domain, and Data layers. Use for test changes and behavior regressions; do not install a testing stack during documentation or skills setup.
---

# Layered Testing

## Purpose and required inputs

Read [AGENTS.md](../../../AGENTS.md), acceptance criteria/regression reproduction,
changed behavior, package scripts/lockfile, existing tests/configuration, and the
real/mocked dependency boundaries. Match the existing test stack and versions.

## Rules

- Prefer compatible Jest, jest-expo and React Native Testing Library when a stack
  must be proposed. Do not install them in this skills/documentation task. If none
  is configured, state the missing setup and separate proposal from executed tests.
- Select version-specific RNTL references; React/RNTL versions change render and
  async APIs. Do not import remembered examples without checking compatibility.
- Use descriptive behavior assertions and Arrange/Act/Assert where useful. Keep
  clocks, IDs, timers and external responses controlled; await observable outcomes.
- Avoid arbitrary sleeps, excessive mocks, private implementation assertions,
  empty assertions, coverage-only tests, and weakened expectations to obtain a pass.
- No production services, private data, real Sentry events, or unsafe writes in tests.

## Workflow and test boundaries

1. Map each behavior/criterion and important failure to a test at the lowest useful
   boundary; add a cross-layer test when interaction across layers is the risk.
2. **Domain Unit:** test entities, invariants, validation, use cases, domain errors
   and boundaries with fake repository contracts; no app/native/backend dependency.
3. **Data Unit:** test DTO conversion, serialization/parsing, transformations and
   error mapping without a network or UI.
4. **Data Integration:** exercise real repository implementations plus their client/
   data sources, controlling HTTP/storage boundaries. Cover success, error, timeout,
   malformed data, cancellation and persistence behavior when relevant.
5. **Presentation:** use user-focused RNTL queries/interactions for loading, empty,
   error, content, forms, pending/disabled controls, hooks/ViewModels and navigation.
   Mock a Domain contract where appropriate, not every internal implementation.
6. **Cross-layer Integration:** connect Presentation and real use cases with real
   repositories or controlled substitutes. Explicitly list which pieces are real
   and mocked; a storage mock does not prove native SQLite behavior.
7. Run the relevant tests non-interactively with the existing script/CI conventions,
   plus typecheck/lint as applicable. Inspect failures and their causes; do not edit
   CI in a test task without authorization.
8. Report command, actual result, coverage/limits and pending device checks. Never
   claim a pass from generated tests, a test plan, or skipped execution.

## Expected outputs and validation checklist

Meaningful regression/criterion tests and actual execution evidence. Confirm
determinism, real/mocked boundary disclosure, acceptance and failure coverage, and
non-interactive compatibility. Do not add a new framework or placeholder suite just
to make the repository appear tested.

## Anti-patterns

No snapshot-only behavioral proof, live production integration tests, dependency
mocks presented as device evidence, fabricated counts, or reduced assertions for CI.

## Related skills

[Domain](../domain-layer/SKILL.md), [Data](../data-layer/SKILL.md),
[Presentation](../presentation-layer/SKILL.md),
[RN testing](../react-native-testing/SKILL.md) for version-matched component APIs.
