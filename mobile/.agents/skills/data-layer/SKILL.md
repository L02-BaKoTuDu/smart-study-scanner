---
name: data-layer
description: Implement Smart Study Scanner repository adapters, API clients, local/remote data sources, DTO mapping, persistence, and transport failure handling. Use for API/storage integration while preserving Domain contracts and keeping Data independent of Presentation.
---

# Data Layer

## Purpose and required inputs

Read [AGENTS.md](../../../AGENTS.md), approved Domain contracts, actual backend API
specification/source, existing clients/auth/persistence conventions, and acceptance
criteria. Identify the contract version and missing fields/endpoints before coding.

## Rules

- Data implements Domain repository interfaces and may depend on Domain, never
  Presentation. Concrete wiring stays at the composition boundary.
- Keep external DTO/storage representations separate when shape or semantics differ;
  map to Domain models and errors before returning to callers. Do not duplicate rules.
- Reuse the existing client/auth mechanism. No invented endpoints, response shapes,
  hardcoded environment URLs/credentials, or automatic Axios/query-library adoption.
- Treat external responses as untrusted. Bound timeouts/cancellation and validate
  relevant response fields. Retry only justified transient/idempotent operations;
  never blindly repeat non-idempotent saves.
- Preserve existing Sentry infrastructure and feature monitoring policy. No tokens,
  request bodies, OCR/private document contents or personal data in logs/events.

## Workflow

1. Inspect the real API contract and current backend behavior. Use repository docs
   and relevant backend routes as evidence; backend edits need their own scope.
2. Map contract operations to required Domain repositories. Decide remote/local
   responsibilities, serialization, mapping, authentication and config injection.
3. Implement adapters with explicit success, malformed-response, HTTP, network,
   timeout, cancellation and persistence failure handling where applicable.
4. Preserve Domain invariants and map transport failures into approved application/
   domain error categories; let Presentation decide user-facing wording.
5. Add caching, synchronization or retry only where requirements justify their
   semantics, invalidation, offline behavior and duplicate-write protection.
6. Unit-test parsing/mapping/error translation. Integration-test real repositories
   with data sources/clients and controlled external boundaries, including failures.
7. Execute relevant tests/typecheck/lint; state what was real/mocked and whether
   native persistence or a real backend still needs separate verification.

## Expected outputs

Focused adapters/DTO mappings and applicable Unit/Integration Tests. Document
contract mismatches, not speculative compatibility code for imaginary APIs.

## Validation checklist

- No Presentation imports or transport/DTO leakage across repository boundaries.
- Success, HTTP/network/timeouts and malformed data are verified where relevant.
- Local persistence/cancellation/retry behavior matches documented requirements.
- No sensitive diagnostic payloads or unnecessary monitoring infrastructure changes.

## Anti-patterns

No screen-level API calls, blanket retries of POSTs, duplicated business validation,
production-service test dependencies, or new generic networking/DI frameworks.

## Related skills

[Domain](../domain-layer/SKILL.md), [Testing](../layered-testing/SKILL.md),
[Expo data fetching](../expo-data-fetching/SKILL.md) for SDK/API details. Its screen
examples do not change this project's dependency direction.
