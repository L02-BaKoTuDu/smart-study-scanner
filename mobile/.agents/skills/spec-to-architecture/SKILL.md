---
name: spec-to-architecture
description: Turn Smart Study Scanner specifications, acceptance criteria, designs, and API contracts into a feature architecture and incremental implementation/test plan. Use for new specifications, non-trivial feature design, or architectural review, not routine text edits.
---

# Specification to Architecture

## Purpose and when to use

Make feature decisions traceable before substantial implementation. Read
[AGENTS.md](../../../AGENTS.md) first; this skill does not authorize new scope.

## Required inputs

Use the requested feature specification, acceptance criteria, actors/journeys,
relevant existing code and decisions, approved Figma nodes, and actual API
contracts. Identify unavailable inputs rather than inventing them.

## Rules

- Use feature-based Presentation, Domain, and Data boundaries. Domain owns
  business models/rules/contracts; Presentation and Data depend on Domain.
- Wire concrete dependencies at the app/feature composition boundary, not in
  screens or Domain. Retain established conventions; do not reorganize working code.
- Separate observed requirements, assumptions, proposals, and unresolved decisions.
  Do not expand MVP scope, add speculative repositories, or default to new libraries.
- Review significant unresolved architectural decisions with the human before
  major implementation. Existing authorization/approved decisions need no repeat approval.

## Workflow

1. Read the specification and relevant code, Figma states, API schema, and existing
   technical decisions. Extract functional and non-functional constraints, actors,
   journeys, business rules, and acceptance criteria with stable requirement IDs.
2. Flag missing/contradictory requirements. Distinguish blocking decisions from
   safe assumptions and work that can proceed independently.
3. Identify entities/value objects, focused use cases, business failures, and the
   repository contracts actually needed. Keep DTOs and transport details in Data.
4. Map API/local data sources, persistence, permissions/device services, external
   dependencies, error translation, timeouts, cancellation, and offline behavior.
5. Define screen/component responsibilities, navigation/origin context, state
   transitions, and loading/empty/error/success/disabled states where relevant.
6. Draw dependency directions and the composition boundary. Propose minimal files
   under the existing feature layout, not a new project-wide framework.
7. Map each acceptance criterion to implementation tasks and Unit/Integration
   scenarios, including boundaries, failures, and recovery. State real vs mocked boundaries.
8. Produce small implementation increments, risks, unresolved questions, and the
   decisions requiring review. Revisit the plan as evidence changes.

## Expected outputs

For a small task, a concise plan and criterion → task → test mapping suffice.
For a complex feature, use `docs/features/<feature-name>/` inside mobile for
`specification.md`, `architecture.md`, `implementation-plan.md`, and `test-plan.md`
only when those separate artifacts improve review. Do not create empty templates.

## Validation checklist

- Every acceptance criterion has an owner/task and observable verification.
- Failure paths and non-functional constraints affect the plan, not just its prose.
- Domain has no framework/Data/Presentation dependencies; wiring is explicit.
- Missing API/design details and significant human decisions remain visible.

## Anti-patterns

Do not infer endpoint shapes from screenshots, treat plans as implemented code,
produce full architecture documents for a one-line fix, or implement unresolved
major architecture merely to avoid asking a necessary question.

## Related skills

[Domain](../domain-layer/SKILL.md), [Data](../data-layer/SKILL.md),
[Presentation](../presentation-layer/SKILL.md), [Testing](../layered-testing/SKILL.md).
Use [Expo project structure](../expo-project-structure/SKILL.md) only where its
new-project advice fits the approved feature layout.
