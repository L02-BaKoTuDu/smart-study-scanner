# Implemented system and boundaries

Primary snapshot: cached origin/main (exact commit in repository-state). Historical architecture specification is normative; this note describes code.

- Android-only Expo 58.1.3 / React Native 0.88.2 / React 19.3 / TypeScript; native modules require a native build, not Expo Go. Package ranges are in CFG-01, not proof every installed patch equals the range floor.
- Expo Router files under `mobile/app/` are thin routes. Features: capture, library, OCR, search, remote-catalog, settings. Shared UI uses React Native StyleSheet, Inter fonts, theme tokens, gesture/reanimated zoom. No installed Zustand, Redux, Room, Firebase Analytics or Detox is evidenced by the manifest. Earlier root/design proposals listing them are historical.
- Presentation uses injected Domain-facing contracts; pure Domain owns rules; Data implements SQLite/files/HTTP/native ports. `check-architecture.mjs` enforces prohibited directions and cycles. Manual factories compose dependencies; no global service locator.
- `createApplication(telemetry)` opens one database/WriteCoordinator, private image service, Library, real ML Kit, Capture, Search and Catalog graph. Startup does not await Catalog network or require diagnostics.
- `applicationDisposer` orders lifecycle unsubscribe → worker stop → engine dispose → capture dispose → garbage collection → writer idle → DB close. This protects in-flight native reads and file leases.
- Main product data lives on-device. Backend is a public sample-subject Catalog only in the app. Sentry manual logs are optional session consent; they are separate from product data and backend APIs.

Original paths: `mobile/src/bootstrap/{createApplication,disposeApplication,ApplicationRuntime,AppBindings}.ts[x]`, feature `module.ts`/public `index.ts`, `mobile/app/(tabs)/_layout.tsx`, `mobile/scripts/check-architecture.mjs`. See EVD-CODE-01 for hashes/symbols; SRC-MOB-02–04 for flows and SRC-BE-03/SRC-MON-03 for remote boundaries. Missing: up-to-date approved architecture diagram image. A later writer may render a clearly labelled code-derived diagram from these boundaries; never label it an original design export.
