---
name: presentation-layer
description: Implement or modify Smart Study Scanner screens, React Native components, navigation adapters, forms, hooks, and presentation state. Use for UI behavior and layout work; business rules and concrete data access belong in the other layer skills.
---

# Presentation Layer

## Purpose and required inputs

Read [AGENTS.md](../../../AGENTS.md), the acceptance criteria, relevant UI code,
approved design/tokens, Domain use-case contracts, and existing composition mechanism.
Use this skill for screens/components and presentation behavior, not data adapters.

## Rules

- Presentation depends on Domain contracts/use cases. Concrete Data imports belong
  only at an explicitly designated composition boundary, never ordinary screens.
- Screens do not call backend APIs or consume raw API DTOs. Business validation
  and decisions belong in Domain; form formatting/display state belongs here.
- Reuse existing tokens/components. Preserve approved Figma identity and current
  styling conventions; do not install Router, a UI kit, or state library by default.
- Prefer React Native primitives/Flexbox and responsive layout. No DOM APIs or
  web-code translation. Use absolute positioning only for a justified overlay.

## Workflow

1. Identify the component/screen boundary, state owner, Domain inputs/outputs,
   navigation parameters and originating/back/dismiss context.
2. Reuse shared primitives and tokens. If a Figma design is supplied, also load
   [Figma translation](../figma-to-react-native/SKILL.md) before implementing it.
3. Model initial loading, refreshing/stale content, empty, error, success and
   pending/disabled actions as applicable. Empty means a resolved empty result.
4. Connect injected use cases through existing hooks/state patterns. Preserve drafts
   on failed saves, prevent duplicate submissions, and handle unmount/cancellation.
5. Verify safe areas, keyboard access, readable/scalable text, touch targets,
   accessible roles/labels/states, long content, and appropriate list virtualization.
6. Test observable interactions/state transitions, then run available typecheck,
   lint, and relevant tests. Render/compare design screenshots when tools permit.
7. Report actual behavior/visual checks and pending device or accessibility checks.

## Expected outputs

Focused UI changes, presentation-state adapters, behavior tests, and a concise
comparison against the design/acceptance criteria. Add ViewModels only when useful.

## Validation checklist

- No business rules, transport errors, DTOs, or concrete repositories leak into UI.
- Required actions work; loading, failure and recovery are exercised where applicable.
- Keyboard/back behavior, accessibility, safe areas and large text are considered.
- Performance changes respond to measured problems, not speculative memoization.

## Anti-patterns

No empty handlers masquerading as features, duplicated business validation,
whole-screen image substitutes, premature shared-component frameworks, or DTO-driven screens.

## Related skills

[Domain](../domain-layer/SKILL.md), [Testing](../layered-testing/SKILL.md),
[Expo native UI](../expo-native-ui/SKILL.md), [Design system](../expo-design-system/SKILL.md).
Use [Expo Router](../expo-router/SKILL.md) only if Router is actually adopted;
use [RN best practices](../react-native-best-practices/SKILL.md) for relevant measured issues.
