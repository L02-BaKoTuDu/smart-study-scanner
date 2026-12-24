# CI/CD configuration reference

Exact YAML copies: CFG-05 Android and CFG-06 backend. This note records configured behavior, not remote run success. No GitHub CLI/API/CI polling was used.

Android workflow: relevant mobile pull requests to main or manual dispatch; docs/Markdown/text excluded; read-only contents; cancel-in-progress concurrency; Ubuntu24.04/Node22/JDK17. npm ci → typecheck → lint → pinned Expo Doctor → test:ci → Android37 platform/build-tools → Expo prebuild when no tracked Android project → validated Gradle wrapper/cache → standalone release APK → minSdk<=33 and apksigner metadata/signature verification → summary. Generated verification release uses debug signing; workflow does not establish custodian release signing, actual API33 runtime or APK distribution. Sentry DSN/token values are blank and uploads disabled. No APK upload is configured. main-app compilation differs from isolated .test verification host.

Backend workflow: backend source push to main, PR, manual and ten-minute schedule; Node from .node-version; npm ci --include=dev, typecheck, build, coverage tests; coverage artifact7days. Deploy after tests on main push only and only if deploy hook configured. Scheduled keepalive invokes configured health URL; missing secrets warn/skip. Render autoDeploy may also act independently. Secret names in YAML are placeholders, never secret values.

Remote CI status, exact tested merge/ref, failure logs and publication-time run links are missing. Local history contains merged PR titles; merge is not proof CI was green. Independent human review must be described only from actual disclosure/review evidence.
