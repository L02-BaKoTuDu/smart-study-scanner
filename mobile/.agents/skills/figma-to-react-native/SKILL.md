---
name: figma-to-react-native
description: Translate approved Figma frames, variants, tokens, assets, and prototype interactions into accessible Expo React Native TypeScript Presentation components. Use when implementing or comparing a supplied design; do not edit the Figma file or invent missing designs without authorization.
---

# Figma to React Native

## Purpose and required inputs

Read [AGENTS.md](../../../AGENTS.md), the target file/node URL or screenshots,
feature specification, design tokens, variants, assets, prototype interactions,
existing UI components, and Domain use-case contracts where available.

## Rules

- Prefer the official Figma MCP server. Discover available tools and follow their
  required workflow guidance before retrieving design context, screenshots,
  metadata, variables and relevant assets. Do not assume installation/authentication.
  Use the [official setup guide](https://developers.figma.com/docs/figma-mcp-server/)
  for client configuration; keep that personal setup outside this repository.
- Explicitly request **Expo React Native TypeScript**, not React Web/Tailwind.
  Treat generated code as design evidence to adapt, not a ready architecture.
- If MCP is unavailable, use supplied screenshots/exports/specifications and list
  missing variants, states or tokens. Never invent assets, access tokens or designs.
- Keep credentials/personal MCP configuration outside Git. Reading a design does
  not authorize modifying its file or sending source to external services.

## Design mapping

| Figma | React Native |
| --- | --- |
| Frame / Auto Layout | View/container / Flexbox |
| Text / image | Text / existing Image component |
| Component / variant | Reusable component / typed props |
| Color, text style, spacing variable | Theme color, typography, spacing token |
| Scrollable frame | ScrollView or virtualized FlatList, according to content |
| Prototype interaction | Navigation adapter or event handler connected to a use case |

## Workflow

1. Inspect the exact target frame and retrieve design context plus a reference
   screenshot. Identify hierarchy, colors, typography, spacing and dimensions.
2. Inspect local shared components/tokens before creating equivalents. Map reusable
   variants and responsive behavior; preserve approved visual identity.
3. Identify loading/empty/error/success/disabled states, menus/overlays, navigation
   origins and back/dismiss behavior. Report unresolved design/behavior assumptions.
4. Produce a small component/state implementation plan; use
   [Presentation](../presentation-layer/SKILL.md) for code placement and boundaries.
5. Implement with native primitives, safe areas, scalable fonts, appropriate touch
   targets and accessibility. Avoid needless absolute positions/fixed dimensions.
6. Connect behavior through existing Domain use cases, not APIs/DTOs in screens.
   Do not substitute a screenshot for an implemented screen or silently redesign it.
7. When possible render the screen, capture screenshots and compare layout,
   typography, spacing, colors and assets to the reference. Verify interactions,
   keyboard/back behavior and accessibility separately from static appearance.
8. Document meaningful visual differences, exercised states and unresolved issues.
   If no runtime/visual tool is available, mark visual verification pending.

## Expected outputs and validation checklist

Presentation components/state adapters and relevant behavior tests; a concise
design comparison with honest pending checks. Reuse tokens/assets, inspect actual
variants, preserve architecture, and verify both appearance and behavior where possible.

## Anti-patterns

No DOM/CSS ports, entire-frame screenshots as UI, invented missing assets, new UI
frameworks without approval, or screenshot-only claims about interactive behavior.

## Related skills

[Presentation](../presentation-layer/SKILL.md), [Testing](../layered-testing/SKILL.md),
[Expo native UI](../expo-native-ui/SKILL.md), [Design system](../expo-design-system/SKILL.md),
[Expo Router](../expo-router/SKILL.md) only when adopted, and
[RN best practices](../react-native-best-practices/SKILL.md) when evidence warrants it.
