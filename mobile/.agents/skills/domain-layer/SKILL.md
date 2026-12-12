---
name: domain-layer
description: Implement or review framework-independent Smart Study Scanner entities, business rules, use cases, repository contracts, and domain errors in TypeScript. Use when business behavior changes or needs isolated Unit Tests.
---

# Domain Layer

## Purpose and required inputs

Use the approved business specification, acceptance criteria, architecture decisions,
existing domain contracts, and [AGENTS.md](../../../AGENTS.md). Activate for business
behavior, including regression fixes; do not interpret a UI mockup as a business rule.

## Rules

- Domain is pure TypeScript with only explicitly approved framework-independent
  dependencies. It must not import React, React Native, Expo, Axios, AsyncStorage,
  Sentry, navigation, platform APIs, or Presentation/Data implementations.
- Own entities, business invariants, focused use cases, repository interfaces and
  domain errors here. Use value objects/services only when the behavior justifies them.
- Inject external dependencies through business contracts, including time/IDs where
  determinism matters. Concrete creation/wiring belongs outside Domain.
- Keep DTOs, HTTP status semantics, storage records and UI state outside Domain.
  Repositories express business needs rather than mirror every backend endpoint.

## Workflow

1. Extract the rule, valid/invalid inputs, success outcome, boundary conditions,
   expected failures, and invariants from approved requirements.
2. Inspect reusable business concepts/contracts. Choose functions/types or classes
   according to behavior and existing conventions; avoid abstraction for its own sake.
3. Implement the smallest focused operation and explicit domain errors/results.
   Do not create a use-case wrapper solely to forward an otherwise trivial call.
4. Define only the repository capabilities needed by the operation and inject them.
   Do not implement a concrete API/storage adapter in this layer.
5. Write Unit Tests using fake contracts: normal flow, validation, entities/invariants,
   boundaries, repository failures, and relevant error propagation/side effects.
6. Run the configured tests/typecheck/lint when available and inspect imports for
   dependency inversion violations. Record exact blockers rather than inventing passes.

## Expected outputs

Business types/behavior/contracts, isolated Unit Tests, and a criterion-to-test
mapping appropriate to the change. No running app, native module or backend is needed.

## Validation checklist

- Business behavior can be executed independently of React/Expo and live services.
- Contracts are injected; Domain does not instantiate platform/Data objects.
- Rules are explicit and failures/boundaries have meaningful assertions.
- No raw response DTO, HTTP exception, UI state, or monitoring API is imported.

## Anti-patterns

No framework decorators, global API clients, navigation calls, Sentry reporting,
HTTP-shaped domain errors, duplicated UI rules, or generic base repositories.

## Related skills

[Architecture](../spec-to-architecture/SKILL.md), [Data](../data-layer/SKILL.md),
[Testing](../layered-testing/SKILL.md). Framework-specific external skills normally
do not apply to pure Domain code.
