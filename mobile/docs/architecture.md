# Smart Study Scanner Mobile Architecture

**Status: architecture proposal, with the narrow monitoring scope in ADR-14 approved
by the task owner; no implementation or verification is implied.**
Prepared 2026-12-12 against local revision `07e9daecb9c7604ac56eeaec5fc3cb05e9f479af`.
This is the single architecture source of truth proposed for subsequent mobile work.
All source trees, contracts, SQL structures and TypeScript below are illustrative
designs unless explicitly labelled **Existing**. No new runtime capability is
claimed. Decisions marked **Proposed** require review; **Spike-gated** decisions
also require the stated technical evidence before adoption.

Monitoring amendment, 2026-12-12: Assignment 3 §4.2/4.3 authorizes allowlisted
interaction success/failure telemetry using the existing SDK. [monitoring.md](monitoring.md)
is the monitoring source of truth. This approval resolves H-MONITOR's scope;
SDK/account/privacy/query/delivery and actual participant evidence remain unverified.

## 1. Executive Summary

Students need to find the correct lecture image among many photographs. Reliable
capture/import, manual organization, browse and readable preview are the core
value; OCR improves retrieval without becoming a prerequisite for storing an image.

Recommend **feature-based Modular Clean Architecture**, one local SQLite database,
app-private persistent image files, explicit manual dependency injection and a
single application composition root. The database is the source of truth for
documents, subjects and OCR status. Network and authentication never gate the
offline library. Save durable files and metadata first; a recoverable foreground
OCR worker subsequently enriches the local search index.

Five modules are sufficient: **Capture**, **Library** (Documents + Subjects),
**OCR**, **Search**, and optional **Remote Catalog**. Library combines the two
closely related aggregates to keep reassignment, counts and subject deletion
transactional without circular module dependencies. Preview belongs to Library,
not a separate module per screen. Search has independent query/presentation rules
but consumes Library's read contract rather than owning another document database.

Key proposed decisions:

- Local UUID identities, immutable image revisions, atomic SQLite mutations and a
  recoverable file lifecycle; no temporary picker URI as permanent storage.
- Replaceable pure-TypeScript `OcrEngine`; initially bundled Latin Google ML Kit
  behind a verified Expo-compatible adapter. Native vehicle remains spike-gated.
- SQLite FTS5 for title/OCR keyword lookup; metadata-only documents remain indexed.
- React state/reducers for transient state, narrow Context providers at the shell,
  database subscriptions for invalidation; no new global state library.
- Expo Router is the proposed navigation dependency, **not currently installed**.
  Thin routes compose injected feature screens and preserve origin/query/filter state.
- Reuse actual public `GET /api/subjects` for a reviewed online catalog-import
  workflow; selected subjects become local data. Do not send lecture images/text.
- Future Auth and Sync are separate modules. Reliable Sync will require ownership
  migrations and transactional change tracking, not merely an in-memory subscriber.
- Reuse Sentry for a small typed, privacy-safe application-event catalog and safe
  crashes/errors. Domain remains SDK/telemetry independent; no new analytics module,
  provider, persistent queue or automatic tap collection. See section 20/ADR-14.

## 2. Source Materials and Requirements

### 2.1. Evidence and precedence

| Source | Material consulted / authority | Limits |
| --- | --- | --- |
| `mobile/tmp/04-MVP-Scope-and-Implementation-Plan.md` | Read in full: F1–F5, US-01–US-07, two critical journeys, R1–R6, T23–T38 and evaluation targets | Product baseline; future features and targets are not completed work |
| `mobile/tmp/Features.txt` | Read in full: F1.1–F5.1, S01–S09, overlays, FLOW-01–FLOW-09 and updated Figma behavior | Product/detail baseline; historical prototype checks are not Android evidence |
| [AGENTS.md](../AGENTS.md) and relevant local skills | Project architecture, scope, validation, security and academic rules | This document does not modify instructions or skill content |
| [Mobile README](../README.md), `App.tsx`, `index.ts`, package/config files | Actual scaffold and monitoring behavior | Manifest declarations do not prove installation/build success |
| [Android CI](../../.github/workflows/android-ci.yml) | Actual build/static-check pipeline and its prerequisites | No run was executed or certified by this architecture task |
| [API documentation](../../docs/05-api-documentation.md), [backend README](../../backend/README.md) | Existing REST envelope, public reads, optional write API key | Source contract inspected; deployed availability not tested |
| Backend `app.ts`, subject routes/service/model, keyword routes/service, Swagger definitions | Confirm subject response mapping, `/api` mount, deletion and auth semantics | Server models are not mobile Domain models |
| [Figma source](https://www.figma.com/design/aD9g8VpG8jGVa3bfIyTlsV/bakotudu-smart-study-scanner-prototype) | Live read-only context/screenshots for Library `428:7902` and Preview `428:7919`; Library variables; representative interactions | Library interaction result was limited to 35/72; Preview returned 8/8, with some unsupported action representations. No full prototype/visual/runtime audit |

The two `tmp/` files are temporary inputs and remain untouched/uncommitted. Paths
mentioned *inside* Features.txt (for example `api-contracts/spec.md`, survey and
interaction audit reports) were not supplied in `mobile/tmp/`; their complete
contents are not claimed as consulted. Historical “871 Back checks” belongs to
that source's prototype report, not this task's tests.

Precedence: explicit requirements of this architecture task, approved project
constraints, then the two product sources. Features.txt refines older Wiki UX
ambiguities; unresolved product changes remain proposals. Backend behavior is
evidence about that service, not permission to change the offline product.

Selected skills: `spec-to-architecture`, `domain-layer`, `data-layer`,
`presentation-layer`, `layered-testing`, `figma-to-react-native`, `expo-overview`,
`expo-native-ui`, `expo-design-system`, `expo-data-fetching`, `expo-router`, and
`react-native-testing`. Relevant references: native UI storage/media, networking
offline/cancellation, Router route structure, and RNTL v14 reference. Router was
read to evaluate a proposed adoption; RNTL informs the proposed test stack only.
The official Figma design-to-code MCP guidance was read before retrieving context.
Project feature boundaries and approved design take precedence over external
flat-layout, iOS-only UI, global-tooling and screen-fetch examples.

### 2.2. Existing implementation, verified by inspection

| Area | Existing observation | Architectural implication |
| --- | --- | --- |
| Runtime declarations | Expo `~58.0.26`, RN `0.88.1`, React `19.3.0`, TS `~6.0.3`; npm | Match native adapters/testing to this actual SDK family |
| Installation | No mobile `package-lock.json`, `node_modules`, generated Android project or installed mobile test stack | Resolve dependencies and commit a real lockfile in a separately authorized task |
| Application | `index.ts` registers minimal `App.tsx`; strict TS; ESLint flat config | No existing feature tree/navigation/store to preserve as implemented architecture |
| Native configuration | Android package `com.smartstudyscanner.mobile`; version `1.0.0`, versionCode `1`; portrait/light; CNG | Retain generated-native workflow; add approved native modules via compatible packages/plugins |
| Sentry | Conditional DSN initialization and root wrapping; Metro/config plugin; PII-related payload suppression; no business instrumentation | Keep SDK at outer boundaries; Domain has no SDK import |
| Build | EAS APK profiles exist; GitHub CI uses local Prebuild + Gradle release build | EAS is optional; local/CI builds remain supported |
| CI | Ubuntu 24.04, Node 22, Java 17, Android platform 37.0/build-tools 37.0.0; `npm ci`, TS/lint/Doctor, optional configured tests; APK inspection/cleanup; no APK artifacts | Current missing lockfile blocks prerequisites; config presence is not a passed build |
| Product dependencies | No camera, picker, SQLite, file storage, OCR wrapper, Router, shared theme or API client installed | Every such dependency below is proposed, not installed by this task |

Official [SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/) pairs Expo 58
with RN 0.88/React 19.3, minimum Node 22.13.x, Android 7+ (API 24), compile 37 and
target 36. These agree with the scaffold's documented expectations; resolve the
actual Gradle configuration during the native spike. API 33 is the runtime test
target, not a reason to downgrade compile/target SDKs.

### 2.3. Functional and non-functional baseline

| Requirement group | Required behavior |
| --- | --- |
| F1 / US-01, US-02 | Equal Gallery/Camera entry; cancel safely; review, rotate/basic crop, replace/retake; metadata and manual subject selection/create; durable save; optional designed batch extension |
| F2 / US-03 | On-device offline OCR, per-document durable lifecycle, retry, no-text distinction, text expansion/copy; OCR never blocks storage or image access |
| F3 / US-04 | Local title + OCR search, global/scoped context, subject/date filters with independent clear operations, stable result identity, snippets/highlights where meaningful |
| F4 / US-05 | Library/subject browse, date sort/filter, counts, Uncategorized, subject create/edit/delete, metadata edit/cancel, confirmed document deletion |
| F5 / US-06 | Readable original image, zoom, OCR/metadata display and return to the same list/query/filter/scroll context |
| Online assignment workflow | Explicit download/select/import of verified backend sample subjects; independent of local journeys |
| Future only / US-07, X3, X6 | Auth, account management, backup, two-way sync and multi-device restoration; no current implementation |

Engineering targets from the Wiki are **unmeasured**: query latency <1 second
on a declared fixture/device; OCR benchmark on at least 30 real images with an
explicit ordinary-text accuracy metric and separate code/formula/table results;
30-minute crash-free test session. UX targets (5–10 users, >=80% correct-image task
completion, >=50% median time improvement without worse completion, SUS >=70)
require independent research, not a query benchmark. Initial capacity assumption
for the search spike: 1,000 documents, about 10 MB aggregate OCR text plus image
files, and a 20-item result page. These are test parameters, not surveyed limits.

### 2.4. Conflicts, assumptions and proposed resolutions

| ID | Evidence / conflict | Resolution and implication | Status |
| --- | --- | --- | --- |
| C01 | Wiki permits requiring a subject; Features allows Uncategorized | Permit `subjectId = null`; render a virtual Uncategorized collection. Never create fake documents or force online subject selection | Proposed resolution |
| C02 | Minimal Wiki may use single import; Features describes ordered batch | Deliver single-image core first; design batch as F1.4 extension with explicit team scheduling; do not omit its consistency/retry design | Scope review |
| C03 | Older success/settings frames vs Features Save -> Preview and nine main screens | Save directly opens Preview; no mandatory success page, settings feature or Side-Drawer | Features refinement |
| C04 | Backend subject delete cascades slides; mobile says do not delete documents when managing subjects | Local subject deletion unassigns documents atomically; never invoke remote cascade for local management | Proposed policy; approval required |
| C05 | Backend keywords/slide creation support auto-classification and remote OCR records | MVP remains manual tagging; use read-only subject catalog only. Do not mirror server slide/search/keyword behavior into offline modules | Explicit scope |
| C06 | Wiki T31–T34 defer backend/mention analytics; Assignment 3 requires real interaction and reliability analysis | Keep bounded Catalog integration; approved manual allowlisted success/failure events plus actual external-participant study per monitoring.md. Error reporting alone is insufficient; no generic analytics framework | Explicit monitoring amendment; H-MONITOR scope resolved |
| C07 | Figma S02 resembles custom Gallery; Android system picker has platform UI/order constraints | Prefer system image picker; verify batch ordering and add explicit review/reorder if needed. Custom gallery is not assumed authorized | UX/platform spike |
| C08 | Prototype date labels vary Taken/Saved | Propose browse/filter date = `capturedAt ?? createdAt`, displayed consistently in device-local calendar; preserve saved time separately | Product approval |
| C09 | “Keyword” does not specify substring, token, accent or ranking semantics | Propose literal AND token-prefix search, case/diacritic folding incl. Vietnamese đ; newest-first default, optional oldest-first. Validate with real queries | Product/search spike |
| C10 | Native wrapper broad peer ranges vs this newer SDK | No compatibility conclusion from peer ranges alone; spike exact locked release on New Architecture/API 33 | Unverified |
| C11 | README describes EAS path; task disallows mandatory cloud build | Local Prebuild/Gradle is the reproducible baseline; retain optional existing EAS configuration without changes | Resolved |
| C12 | Source references/UI demonstrate clipboard, OCR and zoom | Define native/device tests; no prototype transition or sample OCR phrase proves implementation | Resolved evidence boundary |

Proposed form limits: nonblank trimmed title up to 200 Unicode code points;
subject name 1–120; NFC + collapsed surrounding/internal whitespace + case-folded
comparison for duplicate subject names, retaining accents for identity. These
limits/normalization need UX approval. Backend sample subjects must additionally
meet its actual constraints; its required `code` is not a required local form field.

## 3. Architectural Principles

- **Clean Architecture / DIP:** pure Domain contracts; Presentation -> Domain <-
  Data. Native SDK, SQL, fetch and Sentry types stop at adapters.
- **Modularity / SRP:** modules own business responsibilities, not Figma frames.
  Library owns durable document/subject integrity; OCR owns processing policy.
- **OCP:** depend on narrow public operations; swap OCR/repository adapters and
  register independent consumers at composition. Changing ownership or atomic
  persistence requirements can legitimately change stable contracts/migrations.
- **ISP / LSP:** separate document writes, subject writes, read queries and OCR
  work contracts; all engine implementations obey the same empty/failure semantics.
- **Local-first:** committed SQLite data serves UI even with no network, DSN or
  future session. An HTTP cache or React store never becomes the library database.
- **Composition:** plain objects/functions and explicit injection; no base
  repository class, service locator, DI framework or auto-discovered plugins.
- **YAGNI:** five modules, one DB, one foreground OCR worker, a few typed change
  notifications. No microservices, generic workflow/event framework or MVP sync engine.

## 4. System Context

```mermaid
flowchart LR
    Student[Student] --> Mobile[Smart Study Scanner APK]
    Gallery[Android photo picker] --> Mobile
    Camera[Device camera] --> Mobile
    Mobile --> DB[(App-private SQLite)]
    Mobile --> Files[(Persistent private image files)]
    Mobile --> OCR[Bundled on-device OCR]
    Mobile -. explicit catalog GET .-> API[Existing backend API]
    Mobile -. allowlisted events and safe crashes .-> Sentry[Sentry]
    API -. future authenticated sync contracts .-> Cloud[Future account storage]
```

Camera/Gallery permissions are acquired just-in-time for their individual actions.
No external boundary is needed for save, browse, OCR, search or preview after APK
installation. Backend outages affect only Remote Catalog. Sentry is optional and
must not become an application initialization dependency. Future cloud arrows
describe scenarios, not endpoints currently offered by the backend.

## 5. High-Level Architecture

```mermaid
flowchart TB
    Shell[Application Shell and thin routes] --> UI[Feature Presentation]
    Root[Explicit composition root] --> UI
    Root --> Domain[Feature Domain operations and ports]
    Root --> Data[Feature Data adapters]
    UI --> Domain
    Data --> Domain
    Data --> Infra[SQLite file native OCR and HTTP infrastructure]
    Root --> Infra
    Infra --> Local[(Local source of truth)]
```

The shell handles initialization, route composition, providers, lifecycle and
cross-feature UI callbacks. It contains no document validation, OCR algorithm or
SQL. Domain returns typed outcomes; Data maps native/transport exceptions into
those outcomes. Presentation maps safe error codes to messages/actions. Unexpected
faults reach an outer sanitized monitoring adapter, never a Sentry dependency in
business logic.

Shared `core/` contains only genuinely cross-cutting contracts and infrastructure.
`shared/` contains UI primitives/tokens without feature imports. One SQLite handle
and serialized write coordinator are shared physically; table ownership and public
operations still control access logically. Module factories import their own
internals and are only imported by composition.

## 6. Feature Module Design

### 6.1. Inventory and ownership

| Module | Owned capabilities / state | Public operations and contracts | Private implementation / dependencies | Tests and extensions |
| --- | --- | --- | --- | --- |
| **Library** | Documents, subjects, permanent image references, OCR record persistence, search projection, counts, metadata, preview/zoom presentation | `documents.save/updateMetadata/delete/get`, `subjects.create/rename/delete/list/importSelected`, `queries.list/search`, `ocrWork.claim/finish/requeue/recover`, `changes.subscribe`; immutable read models | Domain entities/rules; SQLite repositories, image promotion/GC, FTS projection; depends only on core ports. No OCR engine/HTTP/Auth imports | Save/delete/reassign/FTS transaction tests; repository replacement and future scoped ownership/change tracking |
| **Capture** | Camera/gallery acquisition, review crop/rotate, draft metadata, ordered batch draft manifest and item progress | `pickImages`, camera presentation adapter, `prepareDraft`, `saveOne`, `importBatch`, `cancelDraft`, `resumeBatch`; `CaptureSession` | Expo camera/picker/manipulator adapters, private draft files/batch persistence; injected Library public document writer and subject commands | Permission/cancel/draft/order/partial-batch tests; alternate acquisition adapter without changing Library |
| **OCR** | `OcrEngine`, processing use case, retry policy, one application-scoped foreground runner | `processNext`, `requestRetry`, `start/pause/resume/stop`, engine input/result types | Injected Library `OcrWorkPort`; native ML Kit adapter; no screen/navigation ownership | Fake/alternate engine contract suite, claim/stale-result/recovery tests; swap adapter |
| **Search** | Query/filter/sort semantics, snippets/highlight mapping, screen-local applied/draft state and restoration | `searchDocuments`, `SearchCriteria`, `SearchResult`; injected Library read/subscription ports | Pure query validation and Presentation hooks; Library implements physical query/index. No duplicate Data layer required | Clear/scope/date/stale-response/snippet tests; alternative Library query implementation |
| **Remote Catalog** | Online candidate list and remote-operation state, DTO validation/mapping, explicit import selection | `loadCandidates`, `importSelection`, `CatalogProvider` and `CatalogCandidate` | HTTP provider for existing subjects API; injected Library subject-import command. No document upload, auto-tagging or remote counts as local counts | Contract/offline/idempotent-import tests; another provider adapter |

Library owns both document and subject aggregates because delete-subject must
unassign references and update counts in one transaction. Splitting now would
require a shared business transaction coordinator for little benefit. If later
subject management becomes independently complex, extract through its existing
public API with an explicit transaction design. Capture and OCR are separated
because image acquisition and retryable native processing have different lifetimes.
Search is separated for its substantial UI/query rules, not to create another DB.

### 6.2. Dependency graph and boundaries

Arrows below mean imports/consumed public contracts, not event delivery:

```mermaid
flowchart LR
    Shell[Shell and bootstrap] --> Capture
    Shell --> OCR
    Shell --> Search
    Shell --> RemoteCatalog[Remote Catalog]
    Shell --> Library
    Capture --> Library
    OCR --> Library
    Search --> Library
    RemoteCatalog --> Library
    Capture --> Core
    OCR --> Core
    Search --> Core
    RemoteCatalog --> Core
    Library --> Core
```

Topological order: Core, Library, then Capture/OCR/Search/Remote Catalog, then
Shell. Core never imports features. Library Preview receives an `onRetryOcr(id)`
callback from its shell route; it does **not** import OCR, which already depends
on Library. The same rule applies to cross-feature navigation/actions.

Every module has three distinct entry surfaces where needed:

- `index.ts`: public pure contracts/types, safe for Domain `import type` use;
  no React/native imports or side effects.
- `module.ts`: factory and explicit persistence contributions for bootstrap only.
- `ui.ts`: public screen/component exports for shell/Presentation only.

| Allowed | Prohibited |
| --- | --- |
| OCR Domain imports `OcrWorkPort` via `features/library/index.ts` | OCR reaches `library/data/SqliteOcrWorkStore` |
| Capture receives `SaveDocument` and subject commands | Screen opens SQLite, calls HTTP or invokes ML Kit |
| Search uses Library query API; rows receive a shared read model | Search mutates Library tables or imports raw SQL mappers |
| Factory constructs its own repositories/use cases | Domain constructs repositories or calls a global container |
| Route supplies narrow API props/callbacks from providers | Domain reads React Context, Auth Provider or mutable singleton |
| Data imports Domain; pure Domain uses approved TS-only helpers | Domain imports Expo/RN/React/SQLite/ML Kit/fetch/Sentry |

### 6.3. Notifications and data ownership

Library publishes committed `DocumentCreated`, `DocumentUpdated`,
`DocumentDeleted`, `OcrStateChanged`, and `SubjectChanged` notifications. Consumers
receive IDs, revisions and a reason, not images, titles or OCR text. Capture's
batch-progress observation is local to Capture. No inter-module event is required
to carry out a save/import/delete command and return its result.

Notifications are in-memory, after commit, best-effort and for UI invalidation or
worker wake-up. See section 15 for ordering/failure rules. OCR work is recovered
from durable rows, not from event delivery. Future Sync cannot rely on these
notifications for complete history.

## 7. Proposed Directory Structure

This document defines proposed source files, without creating them. The monitoring
amendment changes documentation only. Existing root files stay where they are.
Below, **E** means existing, **P** proposed MVP/foundation, **F**
future; brace/grouped names describe concrete related files, not generated files.

```text
mobile/
  App.tsx                               E: scaffold; later adapt as root host
  index.ts                              E: conditional Sentry/bootstrap entry
  app.config.js                         E: later approved plugin/Router additions
  metro.config.js                       E: preserve Sentry integration
  package.json                          E: later authorized compatible dependencies
  package-lock.json                     P: real npm-generated lockfile prerequisite
  docs/architecture.md                  this proposal
  docs/monitoring.md                    event/metric/evaluation source of truth
  src/                                  P
    app/                                thin Expo Router routes only
      _layout.tsx                       shell initialization/providers/root Stack
      (tabs)/
        _layout.tsx                     Library, Subjects, Search tabs
        index.tsx                       Library route (S01)
        subjects.tsx                    Subjects route (S06)
        search.tsx                      global Search route (S08)
      subjects/[subject-id].tsx          S07
      search-scoped.tsx                 scoped S08; independent route instance
      capture/
        _layout.tsx                     modal acquisition flow
        source.tsx                      M01
        camera.tsx                      S03
        gallery.tsx                     S02 picker adapter/review of selections
        review.tsx                      S04
        save.tsx                        S05
        batch.tsx                       batch setup/progress
      documents/[document-id].tsx        S09; batch uses same record-based screen
      documents/[document-id]/zoom.tsx   image viewport
      documents/[document-id]/edit.tsx   metadata editor
      subject-editor.tsx                create/rename with caller context
      catalog.tsx                       optional online import entry
      +not-found.tsx                    safe invalid/deleted/deep-link fallback
    bootstrap/
      createApplication.ts              owns ordered startup/disposal
      createInfrastructure.ts           constructs DB/files/engine/HTTP adapters
      createModules.ts                  explicit five factories
      AppProviders.tsx                  read-only injected APIs; theme/safe area
      BootstrapOwner.ts                 idempotent startup/retry, no service lookup
    core/
      contracts/{clock,ids,images,result}.ts
      contracts/telemetry.ts            application-only typed port/event union
      text/foldText.ts                   pure shared search folding/offset mapping
      infrastructure/
        database/
          openDatabase.ts
          WriteCoordinator.ts           serial writes/exclusive transactions
          migrations/{001-library,002-capture-drafts}.ts
        files/AppFileStore.ts           scoped native file operations
        lifecycle/ForegroundLifecycle.ts
        http/{HttpClient,FetchHttpClient}.ts
        monitoring/{SentryErrorReporter,SentryTelemetry,NoopTelemetry,validateTelemetryEvent}.ts
    shared/
      theme/tokens.ts                   verified Figma token mapping
      ui/{Button,TextField,EmptyState,ErrorState,ConfirmDialog}.tsx
      ui/{FilterField,ScreenContainer}.tsx
    features/
      library/
        index.ts                        public contracts/read models/events
        module.ts                       createLibraryModule
        ui.ts                           public Library/Subject/Preview screens
        domain/
          {Document,Subject,OcrRecord,LibraryErrors}.ts
          ports/{DocumentRepository,SubjectRepository,OcrWorkPort,LibraryQueries,ImageStore}.ts
          use-cases/{SaveDocument,UpdateDocumentMetadata,DeleteDocument}.ts
          use-cases/{CreateSubject,RenameSubject,DeleteSubject,ImportSubjects}.ts
        application/withSaveTelemetry.ts  observes internal commit disposition
        data/
          sqlite/{SqliteDocumentRepository,SqliteSubjectRepository,SqliteOcrWorkStore,SqliteLibraryQueries}.ts
          sqlite/{SearchProjectionWriter,SaveReceiptStore}.ts
          files/{PersistentImageStore,FileGarbageCollector}.ts
          LibraryChangeFeed.ts
        presentation/
          screens/{LibraryScreen,SubjectsScreen,SubjectDocumentsScreen,PreviewScreen,ZoomScreen,EditDocumentScreen,SubjectEditor}.tsx
          components/{DocumentTile,DocumentRow,SubjectCard,OcrSection,OcrStatus}.tsx
          hooks/{useLibraryQuery,useDocument,useSubjects}.ts
        __tests__/{domain,data,presentation,integration}/
      capture/
        {index,module,ui}.ts
        domain/{CaptureSession,ImportBatch,AcquisitionPort,DraftStore}.ts
        domain/use-cases/{PrepareDraft,SaveCapture,ImportBatch,CancelDraft}.ts
        data/{ExpoAcquisitionAdapter,ExpoImageEditor,SqliteBatchDraftStore}.ts
        presentation/{CameraScreen,GalleryScreen,ReviewScreen,SaveScreen,BatchScreen}.tsx
        presentation/useCaptureSession.ts
        __tests__/{domain,data,presentation,integration}/
      ocr/
        {index,module}.ts                 no independent screen required
        domain/{OcrEngine,ProcessOcr,RetryOcr}.ts
        data/GoogleMlKitOcrEngine.ts
        application/ForegroundOcrRunner.ts
        application/OcrTelemetryObserver.ts
        __tests__/{domain,contract,integration}/
      search/
        {index,module,ui}.ts
        domain/{SearchDocuments,SearchCriteria,BuildSnippet}.ts
        application/acceptedSearchTelemetry.ts
        presentation/{SearchScreen,useSearchModel,SearchReducer}.tsx
        __tests__/{domain,presentation,integration}/
      remote-catalog/
        {index,module,ui}.ts
        domain/{CatalogProvider,CatalogCandidate,LoadCatalog,ImportSelection}.ts
        data/{BackendSubjectCatalogProvider,SubjectDtoMapper}.ts
        application/withImportTelemetry.ts
        presentation/{CatalogScreen,useCatalogModel}.tsx
        __tests__/{domain,data,presentation,integration}/
  test-support/monitoring/FakeTelemetry.ts
  modules/scanner-ocr/                   P only if local native fallback is selected
    expo-module.config.json
    android/{build.gradle,src/main/java/.../ScannerOcrModule.kt}
    index.ts                            native boundary; not Domain
```

Auth/Sync future files are listed separately in sections 16–17, not empty MVP
directories. Route helper/state modules belong outside `src/app/`. Use the shown
proposed convention: PascalCase for components and Domain roles, lowerCamelCase
for bootstrap functions, standard Router route names. This explicitly qualifies
external kebab-case advice to retain the existing `App.tsx` style; confirm it in
team review. Do not create a folder
or abstraction from this tree until its implementation increment needs it.

The composition functions shown next are the only external consumers of feature
factories/Data construction. Cross-module code uses `index.ts`; Presentation can
reuse Library's public UI components via `ui.ts` without making Domain import React.

## 8. Dependency Injection and Application Composition

### 8.1. Construction and lifetimes

Use function factories/constructor arguments, not a string-keyed container. A
factory builds only its module's internals and returns a narrow API plus lifecycle
functions. It cannot discover other modules. Bootstrap chooses implementations
and explicitly supplies cross-module operations. The proposed shapes below are
pseudocode, not drop-in code or installed APIs.

```typescript
// bootstrap/createInfrastructure.ts: platform imports are allowed here.
async function createInfrastructure(config: AppConfig) {
  const files = createAppFileStore();
  const db = await openDatabase("scanner.db");
  try {
    await runMigrations(db, [libraryMigration001, captureDraftMigration002]);
    const writes = createWriteCoordinator(db); // transaction work uses its txn handle
    const ids = createUuidGenerator();
    const clock = createClock();
    const monotonic = createMonotonicClock(); // verified performance.now intervals
    const reporter = createSanitizedErrorReporter(); // no-op without configured Sentry
    const telemetry = createTelemetry({ config }); // one safe Sentry/Noop adapter
    const lifecycle = createForegroundLifecycleAdapter(); // subscribe only at start
    const engine = createGoogleMlKitAdapter({ files }); // lazy availability check
    const http = createFetchHttpClient({
      baseUrl: config.catalogBaseUrl, // absent = catalog unavailable, not app failure
      timeoutMs: config.catalogTimeoutMs,
      credentials: null,             // no Auth module in MVP
    });
    return { db, writes, files, ids, clock, monotonic, reporter, telemetry, lifecycle, engine, http,
      async dispose() {
        await engine.dispose(); lifecycle.dispose(); await db.close();
      } };
  } catch (error) {
    await db.close();
    throw error; // show recoverable initialization error, never silently reset DB
  }
}

// features/library/module.ts: only this factory knows Library concrete repositories.
function createLibraryModule(deps: LibraryFactoryDependencies) {
  const images = createPersistentImageStore(deps.files);
  const changeFeed = createLibraryChangeFeed(deps.reporter);
  const documents = createSqliteDocumentRepository(deps.db, deps.writes);
  const subjects = createSqliteSubjectRepository(deps.db, deps.writes);
  const queries = createSqliteLibraryQueries(deps.db);
  const ocrWork = createSqliteOcrWorkStore(deps.db, deps.writes, changeFeed);
  return {
    api: {
      documents: createDocumentUseCases({ documents, images,
        ids: deps.ids, clock: deps.clock, notify: changeFeed.publish }),
      subjects: createSubjectUseCases({ subjects, clock: deps.clock,
        notify: changeFeed.publish }),
      queries,
      changes: changeFeed.readOnly,
    },
    processing: ocrWork, // service-facing contract; not supplied to ordinary screens
    maintenance: createLibraryMaintenance({ documents, images, db: deps.db }),
    dispose: () => changeFeed.dispose(),
  };
}

// bootstrap/createModules.ts: explicit graph; no runtime module registration scan.
function createModules(i: Infrastructure) {
  const library = createLibraryModule({ db: i.db, writes: i.writes,
    files: i.files, ids: i.ids, clock: i.clock, reporter: i.reporter,
    telemetry: i.telemetry }); // application wrapper, never a Domain dependency
  const capture = createCaptureModule({
    documents: library.api.documents, subjects: library.api.subjects,
    acquisition: createExpoAcquisitionAdapter(i.files),
    editor: createExpoImageEditor(i.files),
    drafts: createBatchDraftStore(i.db, i.writes, i.files),
    ids: i.ids, clock: i.clock,
  });
  const ocr = createOcrModule({ engine: i.engine,
    work: library.processing, clock: i.clock, ids: i.ids, telemetry: i.telemetry,
    monotonic: i.monotonic, changes: library.api.changes }); // committed retry observer
  const search = createSearchModule({
    queries: library.api.queries, changes: library.api.changes, telemetry: i.telemetry,
    monotonic: i.monotonic,
  });
  const catalog = createRemoteCatalogModule({
    provider: createBackendSubjectCatalogProvider(i.http),
    importSubjects: library.api.subjects.importSelected,
    telemetry: i.telemetry,
  });
  return { library, capture, ocr, search, catalog };
}

// bootstrap/createApplication.ts: called once by the owned bootstrap lifecycle.
async function createApplication(config: AppConfig): Promise<Application> {
  const i = await createInfrastructure(config);
  let modules: Modules | undefined;
  const unsubscribers: Array<() => void> = [];
  try {
    const m = modules = createModules(i); // factories construct idle objects only
    await m.library.maintenance.recoverFiles();
    await m.capture.reconcileDrafts(m.library.api.documents.getSaveOutcome);
    await m.ocr.recoverInterruptedWork(); // pending/previous-process claims in SQLite
    unsubscribers.push(m.library.api.changes.subscribe(change => {
      if (change.type === "DocumentCreated") m.ocr.wake(); // hint, not durable delivery
    }));
    unsubscribers.push(i.lifecycle.subscribe(state => {
      if (state === "active") m.ocr.resume();
      else m.ocr.pause(); // stop claiming work; running native task may still settle
    }));
    m.ocr.start({ initiallyActive: i.lifecycle.isActive() });
    return {
      // Construct named screen bindings, not an untyped getService(name) interface.
      screens: createScreenBindings(m, {
        retryOcr: m.ocr.requestRetry, // injected into Library Preview by shell
      }),
      async dispose() {
        unsubscribers.forEach(unsubscribe => unsubscribe());
        await m.ocr.stop(); // stop claims, await/ignore guarded in-flight result
        m.capture.dispose(); m.search.dispose(); m.catalog.dispose();
        m.library.dispose();
        await i.dispose();
      },
    };
  } catch (error) {
    unsubscribers.forEach(unsubscribe => unsubscribe());
    if (modules) {
      await modules.ocr.stop();
      modules.capture.dispose(); modules.search.dispose(); modules.catalog.dispose();
      modules.library.dispose();
    }
    await i.dispose();
    throw error;
  }
}

// One owner at the application entry boundary, outside React render functions.
const bootstrap = new BootstrapOwner(() => createApplication(readPublicConfig()));
// BootstrapOwner.start() memoizes only its startup Promise, resets it on failure,
// and owns explicit retry/disposal. Features cannot import or resolve from it.
function ApplicationBoundary() {
  const state = useBootstrap(bootstrap); // subscribes to initialization state only
  if (state.kind === "failed") return <StartupError onRetry={state.retry} />;
  if (state.kind !== "ready") return <StartupLoading />;
  return <AppProviders screens={state.application.screens}>
    <ApplicationRoutes />
  </AppProviders>;
}
```

In implementation, construction failures must dispose *all* already-created
resources, including failures partway through `createModules`; use structured
try/finally or a small explicit cleanup stack. The example abbreviates native
resource constructors, not this obligation. DB/migrations are critical; catalog
unavailability, no DSN and an unavailable OCR adapter are degraded feature states,
not reasons to lose access to an already stored library.

DB/write coordinator, native engine, files and feature APIs live for the app
process. A draft lives for its capture flow; query subscriptions belong to screen
instances; camera preview lives only while focused. Do not construct factories
inside render or `useMemo` as a persistence guarantee. React Strict Mode effect
replay resubscribes UI without initializing a second database/runner. Test explicit
owner start/retry/dispose, development reload and partial-start failure.

If a monotonic source is unavailable, disable/report the timing capability and
block its monitoring acceptance; never make local startup/persistence depend on
telemetry timing or silently replace intervals with a wall-clock guess.

`AppProviders.tsx` composes Safe Area, theme, bootstrap-ready screen bindings and
navigation state. Route adapters consume a named binding and pass narrow props;
business code never reads provider Context. Later `AuthProvider` wraps online
routes at this boundary, without changing offline screens' prop contracts.

Monitoring composition supplies the same owned application-only Telemetry port
and monotonic clock to the affected factories (section 20). Factories attach
their specific application wrappers/observers as delivered. SDK initialization
stays once at index/root; createTelemetry selects the adapter, not a second SDK
client. Automated/Fake builds select Fake/Noop before initialization, irrespective
of a DSN. Consent/environment changes recreate/dispose the owned configuration;
no hidden mutable registry is introduced. Business shutdown does not require a
successful telemetry flush.

### 8.2. Entry and navigation adoption

Expo Router is a proposed foundation change with compatible dependencies/config
review, not already active. Follow its [manual installation/custom entry guide](https://docs.expo.dev/router/installation/)
when authorized: initialize existing Sentry before Router entry, retain conditional
root wrapping/privacy behavior at the new root, and register the root exactly once.
`App.tsx` can become the application boundary hosted by `src/app/_layout.tsx`.
Avoid running both the old `registerRootComponent(App)` and Router registration.
This adaptation needs a regression test for no-DSN startup and initialization
failure; it is not performed here. Stable feature modules do not know Router.

## 9. Domain Model and Contracts

### 9.1. Model ownership

| Type | Owner | Essential fields and invariants |
| --- | --- | --- |
| `Document` | Library | UUID, nonblank title, nullable subjectId, immutable stored-image key/dimensions/MIME, imageRevision, source, capturedAt?, createdAt, updatedAt, revision; saved record always references a validated permanent file |
| `Subject` | Library | UUID, displayName, normalizedName unique, optional imported code/color/description, createdAt/updatedAt, revision; local count is derived |
| `OcrRecord` | Library persistence; OCR processing rules | documentId unique, imageRevision, ocrRevision, state, text?, engineId/version?, attemptId?, processingOwner?, attempt/recovery count, startedAt/finishedAt?, safe failure code; text is current only for the corresponding image revision |
| `DraftImageRef` / `StoredImageRef` | Core value contracts | Opaque keys plus dimensions/MIME; no RN asset, SQL row, absolute path or native SDK class |
| `CaptureSession`, `BatchItem` | Capture | Session UUID, ordered items, stable intended document UUID per item, draft image keys, source metadata, subject/title draft, per-item saved/failed/discarded status |
| `SearchCriteria`, `SearchResult` | Search | Literal query, all/uncategorized/subject scope, date bounds, sort, cursor; document-ID based results and text-range highlights |
| `CatalogCandidate` | Remote Catalog | Provider ID + external subject ID, validated display fields; server IDs/counts never replace local identity/counts |

Use UTC epoch milliseconds in storage and Domain timestamps. Capture time is
optional/untrusted gallery metadata; retain source/import time separately. UUIDs
are generated via an injected generator, not dates or Mongo IDs. `revision` guards
optimistic metadata changes; `imageRevision` independently guards OCR results.
Renaming/reassigning a document increments revision but never invalidates its image
or successful OCR. OCR completion updates OCR timestamps, not the lecture's date.

```mermaid
erDiagram
    SUBJECT o|--o{ DOCUMENT : categorizes
    DOCUMENT ||--|| OCR_RECORD : has
    DOCUMENT ||--|| SEARCH_PROJECTION : indexes
    SUBJECT ||--o{ CATALOG_ORIGIN : imported_from
    CAPTURE_BATCH ||--|{ CAPTURE_ITEM : orders
    DOCUMENT {
        string id PK
        string subject_id FK
        string title
        string image_key
        int image_revision
        int revision
        int created_at
        int captured_at
    }
    OCR_RECORD {
        string document_id PK
        string state
        int image_revision
        string attempt_id
        string text
    }
    SEARCH_PROJECTION {
        int rowid PK
        string document_id
        string title_folded
        string ocr_folded
    }
    SUBJECT {
        string id PK
        string name
        string normalized_name
    }
    CATALOG_ORIGIN {
        string provider_id
        string external_id
        string subject_id FK
    }
    CAPTURE_ITEM {
        string batch_id FK
        int ordinal
        string intended_document_id
        string status
    }
```

The diagram shows logical relationships, not complete SQL DDL. Capture's intended
document UUID is a planned identity, not a foreign key requiring a document before
Save. Keep save receipts after deletion so an interrupted import retry cannot
recreate a user-deleted document.

### 9.2. Public contract examples

```typescript
type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
type DocumentId = string; // validated UUID at external boundaries
type SubjectId = string;
type ImageInfo = { readonly width: number; readonly height: number;
  readonly mimeType: "image/jpeg" | "image/png" };
type DraftImageRef = ImageInfo & { readonly kind: "draft"; readonly key: string };
type StoredImageRef = ImageInfo & { readonly kind: "stored"; readonly key: string };
type LibraryError =
  | { code: "Validation"; field: "title" | "subject" }
  | { code: "DuplicateSubject" }
  | { code: "NotFound" | "AlreadyDeleted" | "Conflict" }
  | { code: "StorageFull" | "FileUnavailable" | "DatabaseUnavailable" };

interface DocumentCommands {
  save(input: { id: DocumentId; image: DraftImageRef; title: string;
    subjectId: SubjectId | null; capturedAt?: number; source: "camera" | "gallery";
  }): Promise<Result<Document, LibraryError>>;
  updateMetadata(input: { id: DocumentId; expectedRevision: number;
    title: string; subjectId: SubjectId | null;
  }): Promise<Result<Document, LibraryError>>;
  delete(id: DocumentId): Promise<Result<{ cleanupPending: boolean }, LibraryError>>;
  getSaveOutcome(id: DocumentId): Promise<"absent" | "saved" | "deleted">;
}

interface LibraryQueries {
  get(id: DocumentId): Promise<Result<DocumentDetail, LibraryError>>;
  list(criteria: LibraryListCriteria): Promise<Result<DocumentPage, LibraryError>>;
  search(criteria: LibrarySearchCriteria): Promise<Result<DocumentHitPage, LibraryError>>;
}

interface OcrWorkPort { // owned/exported by Library; no ML Kit types
  claimNext(owner: string): Promise<Result<OcrClaim | null, LibraryError>>;
  finish(claim: OcrClaim, outcome: TextOutcome): Promise<"applied" | "stale">;
  fail(claim: OcrClaim, safeCode: OcrFailureCode): Promise<"applied" | "stale">;
  requeue(id: DocumentId): Promise<Result<void, LibraryError>>;
  recoverInterrupted(owner: string): Promise<Result<number, LibraryError>>;
}
// OcrClaim = { documentId, imageRevision, attemptId, image: StoredImageRef }.
// TextOutcome = { text, engineId, engineVersion? }; empty text is a valid result.
```

Concrete repositories implement finer Domain ports (document/subject repositories,
image store and OCR work). These screen/service contracts are not giant raw DB
repositories. Commands validate business inputs, preserve drafts on failure and
return success only after their required commit. Known failures become codes;
unexpected adapter faults are sanitized at an application boundary. No exception
message is allowed to contain raw SQL, local path, title, OCR text or HTTP payload.

Image references are framework-independent values. A Library Presentation image
loader, supplied by the module/shell binding, resolves a current ID/imageRevision
through the Data image store into a readable URI for the native image component.
Screens do not construct private paths or import FileSystem; the URI is a transient
Presentation value, not a Domain field, route parameter or telemetry payload.
The permanent master means the reviewed document image (including approved crop,
rotation/format conversion); importing never modifies/deletes the user's Gallery original.

Subject commands are `create`, `rename(expectedRevision)`, `delete` and
`importSelected`. Delete checks the real subject exists, sets affected documents'
subject references to null, updates their revisions/count observations and removes
the subject/origin mappings in one transaction. It never deletes their files/OCR.
Uncategorized is a virtual query, cannot be renamed/deleted, and is distinct from
the “All subjects” filter. A subject deleted between selection and Save produces
a recoverable validation/conflict result; it is not silently recreated.

## 10. Local Persistence Architecture

### 10.1. Technology and schema

Propose Expo-compatible `expo-sqlite` plus `expo-file-system`, installed through
`npx expo install` in an implementation task. No ORM is needed initially. SQLite
provides explicit relational constraints/transactions; filesystem images avoid
large DB blobs. [Expo SQLite SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/)
documents native FTS support (default enabled) and exclusive async transactions.
[FileSystem SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/) supplies
private document/cache paths and file operations; use its current API rather than
copying older `/next` examples from external skills.

| Table / storage | Logical owner | Purpose |
| --- | --- | --- |
| `subjects` | Library | UUID/name/normalizedName, optional catalog metadata, timestamps/revision; unique normalizedName |
| `documents` | Library | UUID, subject FK nullable, title, image key/size/dimensions/MIME/source, imageRevision, revision, capturedAt/createdAt/updatedAt |
| `ocr_records` | Library | One current record per document; durable lifecycle, text/provenance and guarded claim fields |
| `document_search` (FTS5) + projection mapping | Library | One row per document identity, folded title/current OCR; rebuildable derivative |
| `save_receipts` | Library | Stable intended UUID, canonical save-input identity and saved/deleted outcome; protects ambiguous retry and deletion from resurrection |
| `file_gc` | Library | Image keys awaiting cleanup, retry metadata; deletion intent committed with record removal |
| `catalog_origins` | Library | Unique `(providerId, externalId)` -> local subject UUID; repeat imports and provenance |
| `capture_batches`, `capture_items` | Capture | Optional batch extension's durable order, staged draft keys, stable intended IDs and per-item outcomes |
| Private `images/<document-id>/<image-revision>/image.*` | Library | Immutable durable reviewed source image; safe generated path, not original filename |
| Private draft directory | Capture | App-owned review/batch copies; discarded on explicit cancel or reconciled expiry |
| Cache thumbnails / OCR-sized derivatives | Library / OCR adapters | Rebuildable caches; never the only document image |

Enable foreign keys; evaluate WAL and appropriate SQLite durability settings on
device. Serialize write transactions through the write coordinator and use the
transaction handle for every statement; never await native file work or HTTP
inside a DB transaction. Prepared/bound parameters are mandatory. Use explicit
non-null/check/unique constraints alongside Domain validation. SQL adapters map
rows into immutable Domain/read models rather than leaking SQLite result objects.

### 10.2. Save protocol and transaction boundaries

SQLite and files cannot share one atomic transaction. Use ordering, compensation
and reconciliation rather than pretend a file copy is transactional:

1. Capture supplies a stable intended document UUID and an app-owned draft key.
   Check its save receipt before repeating work; saved returns the existing result,
   deleted returns `AlreadyDeleted`. Disable duplicate Save gestures in UI as well.
   Serialize same-ID save attempts in the Library command boundary; final image
   versions are immutable and must never be overwritten by a second promotion.
   Persist canonical input identity (immutable draft key/revision and normalized
   metadata) with the receipt. A same-ID retry with different frozen input returns
   Conflict, never silently edits that document; reconcile the existing outcome
   before the user intentionally starts a new operation.
2. Copy reviewed bytes to a generated `.part` path under private permanent storage,
   validate nonzero/decodable image and dimensions, then finalize the versioned file.
   Verify final bytes exist before DB insertion. Retain the draft until acknowledgement.
3. In **one SQLite transaction**, validate subject reference, insert document,
   pending OCR row, title-only FTS projection and save receipt. A concurrent same-ID
   retry resolves via unique identity/receipt; never overwrites an existing document.
4. Commit, publish invalidation, return saved document ID and navigate to Preview.
   OCR may run later. Success never means “file/metadata will eventually be saved.”
5. On DB failure, retain the draft and remove only this attempt's unreferenced
   permanent file, or enqueue bounded cleanup. A lost acknowledgement after commit
   is resolved by the same ID on retry, not by creating another document.

Process interruption after file finalize but before DB commit leaves a possible
orphan; interruption after commit leaves a usable saved document/pending OCR.
Power-loss durability of native file/SQLite operations must be tested separately;
this protocol does not claim cross-storage ACID or filesystem fsync guarantees.

| Operation | Atomic database work | Outside transaction / recovery |
| --- | --- | --- |
| Save | document + pending OCR + title projection + receipt | stage/finalize image first; orphan reconciliation |
| Metadata update | compare expected revision; title/subject/revision/time + title projection | no image change, OCR rerun or network |
| OCR result | compare document/imageRevision/attemptId; state/text/provenance + OCR projection | native computation before transaction; stale result ignored |
| Document deletion | remove document/OCR/projection; mark save receipt deleted; enqueue image GC | clear UI after commit; delete file afterward, retry failed GC |
| Subject deletion | unassign documents, update revisions, remove subject/origins | one Library transaction; original images and OCR remain |
| Catalog import | all approved selected subjects + provenance mappings | fetch/validate/review before transaction |

Subject counts use SQL queries on current documents, not incremented React counters.
Filter queries join subjects at read time, so renaming a subject does not require
rewriting every document/FTS row. Image replacement is **not a current edit-details
feature**; if added, finalize a new immutable image, increment imageRevision, reset
OCR and clear old OCR projection atomically, then queue old file GC. This explicit
generation rule already prevents a racing old OCR result from being applied.

### 10.3. Recovery, deletion and migrations

On startup, complete migrations, reconcile durable batch items/save receipts,
recover interrupted OCR claims, retry known GC and validate missing-file cases.
Orphan scanning is bounded to application-generated directories with an age/grace
policy (proposed 24 hours), excluding committed references, active promotions and
persisted batch drafts. Never recursively remove arbitrary URIs or gallery assets.
Missing original file produces `FileUnavailable` in Preview with retry/remove
options; do not silently delete metadata or pretend OCR text restores the image.
Thumbnail failure can regenerate from the original.

A deletion removes records/search visibility immediately after its transaction;
physical bytes may be pending GC if a native OCR/image reader still holds a lease.
Defer file deletion until active reads settle; after process death those readers
no longer exist. GC failures remain retryable and diagnosable by safe codes.
Deleting is not secure erasure from flash, OS backups or another future device.

Use ordered numbered, reviewed migrations (`user_version` or an explicit schema
table). Freeze writes during migration; use SQLite backup/checkpoint-aware methods
for a recovery snapshot, not a naive copy of an open WAL database. Migration
failure rolls back where supported, retains files/data, reports a startup error
and offers retry/recovery; never drop the library to “fix” initialization. Schema
changes to FTS are rebuildable, but source document/OCR rows are not disposable.
Test fresh install and upgrades with realistic fixtures, full disk and interruption.

### 10.4. Search indexing and query contract

Select FTS5 now because OCR text is variable-length and Wiki T28 calls for local
full-text search. A `LIKE '%query%'` scan is simpler for a tiny library but scales
poorly and provides weaker token semantics. No separate search service/cache is
needed. Confirm FTS5 in the actual APK via a create/query probe; failure is a
technical blocker to resolve, not a reason to silently change search semantics.
The [SQLite FTS5 reference](https://www.sqlite.org/fts5.html) defines token/prefix
queries and tokenization; product behavior below is our proposed policy.

- Fold index and input consistently using Unicode decomposition, combining-mark
  removal, lowercasing and explicit `đ` -> `d`, while retaining original display
  strings. Both Library Data projection and Search Domain use the same pure
  `core/text/foldText.ts` helper (including original-offset mapping); neither
  imports another module's internals. Library's projection migration records the
  normalization version. Subject-name uniqueness uses its separate accent-preserving rule.
- Tokenize literal user input into words/numbers; join safely quoted token-prefix
  terms with AND. Punctuation-only input behaves as an empty browse query. Do not
  expose raw FTS syntax/operators, build SQL from query text or turn quotes into errors.
- Index title for every saved document; index OCR only for current completed text.
  Empty/failed/pending/no-text OCR never excludes a title match. One row/result per
  UUID avoids duplicate title/OCR hits. Subject filter uses exact ID/null semantics.
- Empty query delegates to the same filtered browse path. Proposed default sort is
  effective lecture date descending, then UUID tie-breaker; oldest-first is explicit.
  Use bounded pages/cursors and preserve route state, not unbounded image arrays.
- Date range means device-local calendar dates converted once to UTC
  `[startInclusive, nextDayEndExclusive)`; compute calendar boundaries rather than
  add 86,400,000 ms. Filter/sort use `capturedAt ?? createdAt` pending C08 approval.
- Search returns immutable rows plus the bounded page's relevant canonical text
  for snippet generation. `BuildSnippet` maintains folded-to-original character
  offsets, picks a meaningful match, and returns text spans for native `<Text>`
  highlighting. Do not render raw HTML or use folded indices on accented originals.
  If no safe snippet exists, show title/metadata; do not fabricate OCR.
- Clear query preserves subject/dates; Clear dates preserves query/subject; Clear
  filters removes subject/dates but preserves keyword. A deliberate Clear filters
  can exit a subject scope; merely emptying the query cannot.

Benchmark ingestion, index rebuild, p50/p95 query latency and memory on API 33 with
declared data sizes. Query latency <1 s is a target, not a demonstrated result or
guarantee of user retrieval time. Validate Vietnamese accents/đ, multi-token queries,
literal quotes, dates, empty states, pagination and atomic updates/deletions.

## 11. OCR Architecture

### 11.1. Replaceable engine boundary

```typescript
// features/ocr/domain/OcrEngine.ts: pure TypeScript, no native URI/SDK classes.
interface OcrEngine {
  readonly descriptor: { id: string; version?: string };
  recognize(input: { image: StoredImageRef; script: "latin" },
    control: { isCancelled(): boolean }
  ): Promise<Result<{ text: string },
    { code: "Unavailable" | "UnsupportedInput" | "RecognitionFailed" }>>;
}
// Native adapter owns resolving the opaque image key, decoding and native cleanup.
// Empty/whitespace-only text is success -> no_text; not a recognition exception.
// Cancellation is cooperative; the adapter may only discard a native task result.
```

`ProcessOcr` consumes this engine and Library's `OcrWorkPort`, not Google types.
Require only text in MVP; bounding boxes, confidence, language detection and layout
graphs are not portable requirements. Adapter descriptor supplies provenance;
an unavailable version is omitted rather than invented. A future engine must pass
the same contract tests for upright local images, empty results and errors. Add an
optional capability contract only when a real feature needs it; do not require
Tesseract to emulate ML Kit-specific fields. Engine disposal belongs to its Data
adapter/factory lifecycle, outside Domain.

```mermaid
flowchart TB
    Runner[Foreground runner] --> Process[ProcessOcr use case]
    Process --> Port[OcrEngine contract]
    MlKit[GoogleMlKitOcrEngine adapter] -. implements .-> Port
    Other[Alternative on-device adapter] -. implements .-> Port
    Fake[FakeOcrEngine in tests] -. implements .-> Port
    Process --> Work[Library OcrWorkPort]
    MlKit --> Native[Native bundled Latin recognizer]
    Work --> DB[(SQLite state and search projection)]
```

### 11.2. Initial native integration decision and verified findings

Recommend **Google ML Kit Text Recognition v2, bundled Latin model**. Google's
[Android guide](https://developers.google.com/ml-kit/vision/text-recognition/v2/android)
lists bundled `com.google.mlkit:text-recognition:16.0.1` versus a Play-Services
downloaded model, minimum API 23, immediate bundled availability and approximately
4 MB per script/architecture. Measure actual APK delta. The
[language list](https://developers.google.com/ml-kit/vision/text-recognition/v2/languages)
includes English and Vietnamese in Latin script; that is not an accuracy guarantee
for classroom photographs. Prefer Latin only, not unrelated script models.

| Candidate | Source evidence reviewed | Recommendation / unresolved compatibility |
| --- | --- | --- |
| `@infinitered/react-native-mlkit-text-recognition` | [Official wrapper repo](https://github.com/infinitered/react-native-mlkit); main package reports 6.0.0/Expo Modules; [Android Gradle](https://github.com/infinitered/react-native-mlkit/blob/main/modules/react-native-mlkit-text-recognition/android/build.gradle) uses bundled Latin artifact; [package](https://github.com/infinitered/react-native-mlkit/blob/main/modules/react-native-mlkit-text-recognition/package.json) has broad peers | First spike candidate. Upstream compatibility table reaches Expo 56, not this app's Expo 58. Main source version is not proof of published/locked release or RN 0.88 success. Inspect exact release, module registration, cleanup and native build before selecting |
| `@react-native-ml-kit/text-recognition` | [Maintainer repository](https://github.com/a7medev/react-native-ml-kit); [package](https://github.com/a7medev/react-native-ml-kit/blob/main/text-recognition/package.json) main reports 2.0.0; [Gradle source](https://github.com/a7medev/react-native-ml-kit/blob/main/text-recognition/android/build.gradle) includes bundled Latin plus four other script libraries, older Gradle defaults and dynamic RN dependency | Alternative evaluation only. Bundling is evidenced, current New Architecture/API 37 toolchain compatibility is not. Extra scripts add avoidable footprint; no automatic adoption or dependency patching |
| Small local Expo Module `modules/scanner-ocr/` | [Expo Modules API](https://docs.expo.dev/modules/overview/) and [local module guide](https://docs.expo.dev/modules/get-started/) support native module integration | Controlled fallback if a wrapper cannot pass the spike. Android Kotlin adapter, pinned bundled artifact, explicit URI/orientation handling and `TextRecognizer.close()`; team takes maintenance responsibility |

Reviewed upstream web sources on 2026-12-12; links to `main` are observations, not
release locks. Record exact package/native versions and revisions when implementing.
Expo's [New Architecture guidance](https://docs.expo.dev/guides/new-architecture/)
says SDK 55+ is New-Architecture-only and Expo Modules support it. This reduces
integration work for a local module; it does **not** certify any wrapper against
Expo 58/RN 0.88. Do not disable New Architecture or downgrade the app to make an
unverified wrapper work.

Native integration uses CNG/autolinking and any documented package config plugin;
verify whether a plugin is actually needed. A local Expo Module supplies its
module metadata/Android dependency configuration. Review generated Gradle dependency
resolution, manifest min SDK, Kotlin/AGP compatibility, ABI/16 KB native alignment
where relevant and release packaging. Keep native customizations reproducible
through source modules/plugins; never rely on hand edits to ignored generated
Android files. Standard Expo Go cannot load this newly added native OCR adapter.
Use development/standalone native builds; EAS Cloud Build is not required.

### 11.3. Images, resources and practical limits

Camera/Gallery adapters normalize imported `content://`/temporary sources into
app-owned drafts. Library stores reviewed original-resolution content; OCR may
create a bounded, upright derivative without replacing that original. Preserve
orientation metadata or bake rotation exactly once; test EXIF rotations, landscape,
HEIC/input conversion and crop coordinates. Domain passes an opaque image key;
the adapter resolves only permitted local files to a native URI. No remote URI,
base64 image over the JS bridge or arbitrary filesystem path is accepted.

Recognize saved still images, not a live camera frame stream. Start with one
native recognition at a time and benchmark downscaling against small characters;
large bitmaps/parallel batch recognition can exhaust memory. Decode/work off the
UI thread using the chosen native API; a JavaScript Promise alone proves neither
threading nor background execution. Reuse/close the recognizer according to its
lifecycle, release image handles/temp derivatives in finally blocks and defer GC
for in-flight readers. Google's [TextRecognizer reference](https://developers.google.com/android/reference/com/google/mlkit/vision/text/TextRecognizer)
defines its closeable lifecycle. Verify a wrapper actually releases resources.

Do not promise handwriting/formula recognition, LaTeX, table structure, code
semantics or perfect Vietnamese diacritics. Return the text that exists, including
short text; a <30-character result is not automatically a bad photo. No-text is
valid and remains browseable. Benchmark at least 30 consented images across slide,
board, code, formula and table categories; define CER/WER or keyword recall before
claiming the ordinary-text >=80% target was reached.

### 11.4. Durable OCR lifecycle

```mermaid
stateDiagram-v2
    [*] --> Pending: document committed
    Pending --> Processing: atomic claim
    Processing --> Completed: current nonempty text committed
    Processing --> NoText: current empty result committed
    Processing --> Failed: current safe failure committed
    Processing --> Pending: interrupted prior process recovered
    Failed --> Pending: explicit retry
    NoText --> Pending: explicit retry if offered
    Completed --> Pending: future image replacement only
    Pending --> Deleted: document deleted
    Processing --> Deleted: delete wins guard
    Completed --> Deleted
    NoText --> Deleted
    Failed --> Deleted
    Deleted --> [*]
```

Persist states `pending`, `processing`, `completed`, `no_text`, `failed` in
`ocr_records`. Deleted is a document lifecycle outcome/receipt, not another live
OCR row. User cancellation/background pause does not need a fabricated success
state. No automatic “completed” transition on zoom, navigation or metadata edit.

1. Save creates pending. Runner wake-up is a hint; runner also scans pending rows
   on startup/resume. A single runner/worker bounds memory and complexity.
2. Atomically claim one eligible row with a fresh attemptId, process-owner UUID,
   imageRevision and start time. Conditional update and unique row prevent duplicate
   processing. Do not hold an SQL transaction while the native task runs.
3. Native processing returns text or a safe failure. Finish checks document still
   exists and imageRevision/attemptId still match. Commit text/status/FTS together;
   stale or deleted outcomes are discarded, with no recreation of records.
4. Explicit Retry sets failed/no-text back to pending only if not already claimed;
   concurrent taps are idempotent. Keep a retry counter and safe code. Do not
   automatically loop permanent failures or retry every time a Preview mounts.
5. On a new process, recover processing rows owned by the previous process to
   pending. Use a bounded recovery policy (propose three interrupted attempts,
   then failed/retryable) to avoid a crash-inducing image looping on every launch.
   In the same process, never expire/reclaim a known in-flight native task merely
   because the app resumed. A watchdog must invalidate the old attempt before
   retry and honor the one-worker resource limit.
6. Backgrounding pauses new claims. An in-flight task might finish while the
   process lives; no guarantee of work after suspension, force-stop or termination.
   Next foreground launch recovers persisted work. No WorkManager/foreground
   service or scheduled native background OCR is required for MVP.

If persisting an OCR outcome fails (disk/DB), do not report Completed; retain the
claim for recovery and show a safe pending/processing/failure state. A saved image
remains accessible. Per-item batch documents use the exact same lifecycle; batch
UI progress is not a shared OCR result. Replacing an engine for future work does
not automatically rewrite historical completed text; a reprocessing feature would
need explicit scope, user-visible behavior and tests.

Application telemetry observes these guarded transitions, not a second lifecycle:
started at actual engine call, terminal only after applied persistence and explicit
retried only after accepted requeue. No-text/cancellation/stale/deleted/interrupted
work is not a technical failure. Recovery may leave unmatched started samples;
monitoring.md defines durations, exclusions and honest aggregate limitations.

### 11.5. Spike gate

Before feature integration, build the exact locked candidate on this SDK, inspect
bundled dependency/model presence and install a release APK on API 33. Clear app
data, disable network before first launch and recognize English/Vietnamese fixtures.
Test rotations/URIs, empty/failure cases, force-stop/restart, batch memory, disposal,
release/ABI packaging and optional DSN absence. Record Gradle resolution, APK size,
device, model/engine versions, timing/peak memory and recognized-text metrics.
Failure selects the reviewed local Expo Module fallback or prompts an explicit
team decision; no native compatibility/build/runtime result has been produced here.

## 12. Feature and User Flow Architecture

All sequences describe proposed behavior. Error arrows return typed safe failures;
none imply implemented screens or runtime tests.

### 12.1. Camera capture and save — FLOW-01 / F1.2, F1.3, F1.5

```mermaid
sequenceDiagram
    actor U as Student
    participant UI as Capture Presentation
    participant A as Camera adapter
    participant L as Library commands
    participant F as Private files
    participant DB as SQLite
    U->>UI: Take photo
    UI->>A: Request camera permission on intent
    alt Denied or unavailable
        A-->>UI: Safe permission error
        UI-->>U: Retry, settings, cancel or Gallery
    else Granted
        A-->>UI: Draft image reference
        U->>UI: Review, rotate or crop, enter title and subject
        UI->>L: Save stable document ID and draft
        L->>F: Finalize validated permanent image
        L->>DB: Transaction document, pending OCR, title index, receipt
        DB-->>L: Commit
        L-->>UI: Saved document ID
        UI-->>U: Preview original with persisted OCR status
    end
```

Retake discards/replaces the draft only. If crop detection is unavailable, keep
manual/basic review and allow the original; advanced perspective/anti-glare is
not a prerequisite. Save failure retains the draft and metadata. Camera lifecycle
and user permissions are Data/Presentation concerns, never Domain imports.

### 12.2. Single-image Gallery import — FLOW-02 / F1.1

```mermaid
sequenceDiagram
    actor U as Student
    participant UI as Gallery and Review
    participant P as System picker adapter
    participant C as Capture use cases
    participant L as Library save
    U->>UI: Choose photo
    UI->>P: Launch image-only picker
    alt Cancelled
        P-->>UI: Cancel outcome
        UI-->>U: Return to originating list, no document
    else Selected
        P->>C: Copy readable selection into private draft
        C-->>UI: Draft reference, dimensions and optional capture time
        U->>UI: Review or Change photo, then confirm metadata
        UI->>C: SaveCapture
        C->>L: Common durable-save command
        L-->>UI: Saved ID or recoverable error
        UI-->>U: Preview on success, preserve draft on failure
    end
```

Do not request camera permission for Gallery. Prefer the platform picker to broad
media access; only request permissions actually required by the selected SDK/API.
The [SDK 58 ImagePicker docs](https://docs.expo.dev/versions/v58.0.0/sdk/imagepicker/)
describe platform selection and ordering limitations; verify Android selection
order rather than treating the iOS `orderedSelection` option as an Android promise.
Image-only use must not add an unnecessary microphone permission. The reviewed
[camera](https://docs.expo.dev/versions/v58.0.0/sdk/camera/) and
[image manipulation](https://docs.expo.dev/versions/v58.0.0/sdk/imagemanipulator/)
APIs are proposed acquisition/editing adapters, not current dependencies.

### 12.3. Batch import — FLOW-03 / F1.4 extension

```mermaid
sequenceDiagram
    actor U as Student
    participant UI as Batch Setup
    participant C as Capture batch use case
    participant B as Persistent batch draft store
    participant L as Library save API
    U->>UI: Review order, remove items, choose subject and base title
    UI->>C: Import confirmed items
    C->>B: Persist plan with stable per-item document IDs
    loop Each remaining item in confirmed order
        C->>L: Save intended document ID and own draft
        alt Saved or already saved
            L-->>C: Committed document
            C->>B: Mark item saved
        else Failed
            L-->>C: Safe storage or validation failure
            C->>B: Mark item failed, keep draft
        end
        C-->>UI: Per-item progress and partial outcome
    end
    UI-->>U: Open selected Subject, report failed items for retry
```

One image equals one document, with its own pending OCR row and title. Persist
the batch plan before starting saves, after copying sources into app-owned draft
storage. Proposed titles are `base title 1`, `base title 2`, etc. assigned from the
confirmed order once, not renumbered during retry. Bound selection/decoded-image
memory; choose a device-tested batch limit in the spike (initial test parameter 20).
If platform picker order cannot meet the requirement, provide explicit order
confirmation/reordering with UX approval or choose a verified alternative picker.

Batch progress and Library save are separate transactions: after interruption,
reconcile each intended ID against Library receipts before retry. Saved items are
not duplicated; deleted receipts are not recreated. Retry only unsaved/failed
items; partial successes remain. Storage-full should pause further copies/saves
and present remaining items rather than repeatedly exhausting disk. Explicit
Cancel stops new items and discards only unsaved drafts after confirmation; already
saved documents remain. Termination recovery may resume only staged readable
drafts; otherwise request re-selection for unsaved items. Batch OCR is independent.

### 12.4. OCR processing — F2.1

```mermaid
sequenceDiagram
    participant R as Foreground runner
    participant W as Library OcrWorkPort
    participant E as Injected OcrEngine
    participant DB as SQLite
    participant UI as Observing screens
    participant Q as Library query API
    R->>W: Claim next pending item
    W->>DB: Conditional processing state and attempt ID
    W-->>R: Claim and immutable image reference
    R->>E: Recognize local image
    E-->>R: Text or safe failure
    R->>W: Finish with image revision and attempt guard
    W->>DB: Atomic result, status and FTS projection
    DB-->>W: Commit or stale outcome
    W-->>UI: Post-commit invalidation hint
    UI->>Q: Requery current document
```

Screens observe records through Library's query API, never its processing store,
and never drive the worker through mounting.

### 12.5. OCR failure and retry — FLOW-09 / F2.2

```mermaid
sequenceDiagram
    participant E as Native adapter
    participant O as OCR use case
    participant L as Library work and queries
    actor U as Student
    E-->>O: RecognitionFailed
    O->>L: Guarded fail and safe failure code
    L-->>U: Failed status, image remains available
    U->>L: Browse or search title and open Preview
    L-->>U: Original image and current failed state
    U->>O: Explicit Retry OCR from injected callback
    O->>L: Requeue if eligible
    O->>E: Process newly claimed attempt
    E-->>O: New text or empty result
    O->>L: Commit completed or no_text with new guard
```

Copy Text acts on current persisted text via a clipboard Presentation adapter;
confirm success only after the native operation succeeds. Expand/collapse uses
complete lines, accessible controls and text scaling; it cannot change OCR state.
No-text has a distinct explanation; retry is useful after a changed input/engine
or transient condition, not a promise that the same image will yield text.

### 12.6. Search and preview — FLOW-05, FLOW-06 / F3, F5

```mermaid
sequenceDiagram
    actor U as Student
    participant S as Search model
    participant Q as Library query API
    participant DB as SQLite and FTS
    participant N as Shell navigation state
    U->>S: Query, subject and dates, Apply filters
    S->>Q: Validated criteria with request generation
    Q->>DB: Bound FTS and metadata query
    DB-->>Q: One row per matching document
    Q-->>S: Immutable document hit page
    S-->>U: Results, distinct empty or recoverable error
    U->>N: Open document ID
    N->>N: Retain originating route, criteria and scroll anchor
    N->>Q: Get current document details
    Q-->>U: Preview image and OCR status
    U->>N: Zoom, then Back, then Back
    N-->>U: Same Preview, then same result context
```

Keep stale result pages visible during refresh with a nonblocking error; an initial
read failure is not “no results.” Scope is explicit (`all`, `uncategorized`, or
subject ID). Opening Preview reads the current record, not a stale snapshot of
another document. If a selected row was deleted, show Not Found and return to the
retained list. Requery after edits/deletion and restore nearest surviving anchor.

### 12.7. Metadata update — FLOW-07 / F4.4

```mermaid
sequenceDiagram
    actor U as Student
    participant UI as Edit Details
    participant L as Library update use case
    participant DB as SQLite
    U->>UI: Edit title or subject
    alt Cancel
        UI-->>U: Discard editor draft, return to caller
    else Save
        UI->>L: ID, expected revision and new metadata
        L->>DB: Transaction compare revision, update metadata and title index
        alt Conflict or write failure
            DB-->>L: Conflict or storage failure
            L-->>UI: Safe conflict or storage result
            UI-->>U: Keep draft, reload or retry explicitly
        else Commit
            L-->>UI: Updated record and invalidation
            UI-->>U: Caller Preview or Subject list
        end
    end
```

Do not rerun OCR or discard existing OCR text for a title/subject change. Counts,
filters, snippets and visible metadata requery from the same committed database.

### 12.8. Document deletion — FLOW-08 / F4.5

```mermaid
sequenceDiagram
    actor U as Student
    participant UI as Document menu and confirmation
    participant L as Library delete command
    participant DB as SQLite
    participant G as File garbage collector
    U->>UI: Choose Delete and confirm the target
    UI->>L: Delete document ID
    L->>DB: Remove record, OCR and index, mark deleted receipt, enqueue file GC
    DB-->>L: Commit
    L-->>UI: Deleted, requery lists and counts
    L->>G: Wake cleanup
    alt Image still in use or filesystem failure
        G->>DB: Retain GC entry for retry
    else Safe to remove app-owned file
        G->>G: Delete known image and derived cache
        G->>DB: Acknowledge GC entry
    end
```

Cancel performs no mutation. A later OCR callback fails its existence/attempt
guard. Subject deletion has a separate confirmation and unassignment transaction;
it must never invoke this document deletion sequence for all contained items.

### 12.9. Backend catalog import — proposed assignment workflow

```mermaid
sequenceDiagram
    actor U as Student
    participant UI as Remote Catalog screen
    participant C as Catalog module
    participant API as Existing backend
    participant L as Library subject import
    participant DB as SQLite
    U->>UI: Open sample subjects and request load
    UI->>C: Load candidates
    C->>API: GET /api/subjects
    alt Timeout, offline or invalid response
        C-->>UI: Safe error, existing local subjects unchanged
    else Valid envelope and candidate fields
        C-->>UI: Reviewable mapped candidates
        U->>C: Select and approve import
        C->>L: Selected values and provider/external IDs
        L->>DB: Transaction local UUID subjects and origin mappings
        DB-->>L: Commit
        L-->>C: Local subjects and import outcome
        C-->>UI: Refresh local counts
        UI-->>U: Subjects available offline
    end
```

No startup request, automatic import, authentication prompt, image upload or remote
subject deletion is part of this workflow. Its UI entry is a proposed addition
requiring design review, not an existing S01–S09 Figma frame.

## 13. State Management

| Scope / owner | Examples | Mechanism and lifetime |
| --- | --- | --- |
| Component | Confirm dialog, OCR expansion, zoom transform, field focus | `useState`; dispose with component |
| Capture feature | Selected images/order, metadata draft, saving/failed state | `useReducer`/capture model; batch manifest persisted only for reliable long imports |
| Search feature / route | Query, subject/date filters, draft filter dialog, sort, cursor, scroll anchor | Reducer/model keyed by route instance, not one global Search singleton |
| Persistent Library | Documents, subjects, current OCR status/text, receipts | SQLite repositories; query models are disposable views, not authorities |
| Application Shell | Initialization, stable screen bindings, foreground state, theme | Narrow Context/providers and owned lifecycle; no mutable service container |
| Remote operation | Catalog idle/loading/content/error, selection, last validated candidate list | Catalog model; imported subjects persist separately in Library |
| Future Auth | Restoring/guest/authenticated/reauthentication-required | Auth module's own session store/provider at shell |

Use React state/reducers and Context now; Zustand/Redux/TanStack Query are not
needed just to anticipate authentication or perform one catalog GET. Add a state
dependency later only for demonstrated complexity, with review and version evidence.
Do not expose an SQLite handle in Context or duplicate the whole library in a
global store.

Library's change feed holds a monotonically increasing stable revision token and
subscriptions. A query hook subscribes before its initial read, requeries when the
relevant token/filters change, checks for a revision missed during the read and
ignores obsolete request generations. `useSyncExternalStore` can observe the scalar
token; do not return newly allocated arrays as an unstable snapshot. UI materializes
bounded pages from the DB. Foreground resume invalidates/requeries even if a hint
was missed. SQL commits remain correct when there are no mounted subscribers.

Navigation context contains IDs, criteria and a stable scroll item/offset, not
image bytes, private file paths, repository objects or function values in URLs.
Keep the originating list screen mounted when pushing Preview. Capture/Save knows
its origin (Library or Subject); successful Save replaces the capture flow with
Preview and a validated return descriptor, so Back never reopens a completed Save
form. Scoped Search uses a separate instance from the global Search tab. Zoom pops
to the same Preview. Back restores route-local state during the process lifetime;
relaunch restoration is not a promise of pixel-identical scroll or expired drafts.
If later persisting navigation, validate IDs/schema and avoid persisting raw search
queries/private titles without a privacy decision.

## 14. Backend Integration

### 14.1. Verified contract and recommended minimal workflow

Source inspection confirms `backend/src/app.ts` mounts routes at `/api`;
`subjects.routes.ts` implements public `GET /subjects`; `listSubjects` returns
`{ success: true, data: SubjectWithCount[] }`. Its mapped fields are `id`, `name`,
`code`, `color`, `description`, `slideCount`, `keywordCount`, `createdAt` (JSON date
string). This is an **existing contract**, not a proposed `/catalog` endpoint.
GET reads need no API key in the inspected backend. No live deployment call or
response verification was performed in this task.

Adopt **Subject Catalog import** as the proposed small online feature for team
approval. The API is a list of server subjects, not a curated catalog guarantee;
confirm that its public seed data is suitable and stable for student demos.
The client presents it as sample subjects without promising official course data.
No backend change is required for this basic read/select/local-persist flow.

`BackendSubjectCatalogProvider` uses the injected HTTP client, validates unknown
JSON at runtime, then maps to Domain candidates. Require the success envelope and
array; validate IDs/string bounds, name/code, hex color, nonnegative finite counts
and parseable date where consumed. Ignore remote counts for local library counts.
Reject/report an incompatible response rather than silently import corrupted rows.
No validation library is mandatory for this small fixed DTO; reuse an approved one
if later present. Source docs are not sufficient validation at runtime.

Catalog is unpaginated in current source. Define client response-size/item limits
and safe errors; negotiate a real pagination contract if dataset growth requires
it, rather than inventing supported query parameters. Proposed request timeout is
15 seconds, explicit retry for user-initiated GET, with no unbounded background
retry. No Internet-status library is needed merely to discover a request failed.

The base URL is a proposed public build configuration value, e.g.
`EXPO_PUBLIC_API_BASE_URL`; it contains no secret. Missing URL disables only the
catalog entry with an explanation. Use HTTPS and a configured trusted origin.
Do not bundle the server's master `API_KEY`. The current write-key mechanism is
not per-user login/token authentication.

### 14.2. Import and offline behavior

Remote IDs remain provenance `(providerId, externalId)` and map to fresh local
subject UUIDs. The provider ID identifies a reviewed data source consistently
across app versions. Import selected records atomically after validation and
duplicate resolution; set local creation timestamps at import and retain useful
source metadata separately. Same source item already imported is an idempotent
skip/open-existing result. Do not overwrite a locally renamed subject on reimport.
Equal normalized names with different origins prompt explicit link/skip/rename
resolution, not silent merging. If a local subject is deleted, its origin mapping
is removed so a later deliberate import can create it again.

Offline users continue to create/manage local subjects. A failed refresh may show
the same screen's previous validated candidate list with a stale/error label, but
no automatic import. A persistent catalog cache is unnecessary for MVP: once
imported, local subjects are authoritative and fully available without backend.
No keyword rule is imported into auto-classification; optional keyword download
would require a separately approved user-visible purpose and schema/tests.

Known server contract issues remain outside this architecture change: backend
subject deletion cascades; server slides assume remote URLs/OCR metadata and may
auto-classify; there is no inspected account/session, binary asset-upload, change
feed, idempotent sync or conflict-version API. The API docs' keyword POST limits
(1–60 and optional enabled) differ from current route validation (2–100, term only).
Avoid that write operation; reconcile its documentation/source before future use.
The basic subject GET is sufficient for the proposed integration, pending team
approval and deployed contract/offline tests.

## 15. Extensibility Architecture

### 15.1. Extension points and OCP limits

| Extension point | Concrete location | Intended use |
| --- | --- | --- |
| Narrow Domain ports | Feature `domain/ports/`, exported through `index.ts` | Replace engines/repositories without platform imports in business logic |
| Module factories | Each `module.ts`, called by `bootstrap/createModules.ts` | Add a feature and wire its dependencies explicitly |
| Screen/provider composition | `bootstrap/AppProviders.tsx`, `src/app/` routes | Add online/auth UI without redirecting offline workflows |
| Library committed change feed | `library/index.ts`, `data/LibraryChangeFeed.ts` | UI invalidation, OCR wake-up, optional independent observers |
| HTTP transport credential hook | `core/infrastructure/http/HttpClient.ts` | Add a future scoped token provider without repository-specific token code |
| Schema/migration registry | `core/infrastructure/database/migrations/` | Evolve owned persistence explicitly, never auto-discover migrations |
| Transaction boundaries | Library SQLite repositories/write coordinator | Introduce future atomic change journal/outbox; not implemented now |

Adapters can be substituted when they preserve invariants. A new engine does not
require editing Save, Subject, Search or Preview business rules. Authenticated
remote operations can reuse HTTP without making offline use cases session-aware.
An ownership change or reliable Sync requirement is a new business/persistence
requirement: OCP does not promise zero schema/repository changes.

### 15.2. Direct calls, events and reactive state

Use direct async contracts when a caller needs a result: Save, Retry, Delete,
Search and Import. Use committed notifications for independent reactions, and
query/subscription models for reactive UI. No general-purpose Event Bus or command
bus is justified for five modules.

| Rule | Proposed behavior |
| --- | --- |
| Ownership/payload | Library owns its typed event union. Include eventId, type, affected IDs and revision/reason; exclude content, URI, title and credentials |
| Timing | Publish only after the responsible transaction commits; never from an uncommitted SQLite callback |
| Delivery | In-memory best-effort; no replay, persistence or exactly-once guarantee. IDs/revisions allow idempotent consumers |
| Failure isolation | Notify subscribers independently; catch rejected/throwing listeners. Failure cannot undo a successful Save or block other subscribers |
| Ordering | Do not rely on asynchronous subscriber completion order; reread DB and compare revisions. UI gets invalidation, not a replacement truth |
| Lifecycle | Composition registers long-lived subscriptions once; screen hooks unsubscribe on unmount; application dispose unregisters everything |
| Monitoring | Reporter receives an allowlisted subscriber/operation code, not event payload or native/SQL error text |
| Reliability | OCR pending rows recover missed hints; future Sync needs a durable journal/outbox and reconciliation |

Adding a subscriber at bootstrap leaves publishers unchanged if it only observes
existing semantics. A future subscriber requesting a different transaction/event
payload requires a reviewed public contract change. Remote-applied changes must
not create infinite upload loops; Sync will distinguish change origins explicitly.

### 15.3. Mandatory architecture change impact matrix

Paths below are examples under `src/`, except the optional `modules/` native code.
They identify likely change boundaries, not a guarantee of an exact file count.
All future additions require their own implementation authorization.

| Scenario | New modules / representative files | Existing files to modify | Stable modules expected unchanged | Extension point | DB migration | Verification / main risk |
| --- | --- | --- | --- | --- | --- | --- |
| Replace ML Kit | `ocr/data/TesseractOcrEngine.ts` or another adapter/native package | `bootstrap/createInfrastructure.ts`; package/lock/config when native dependency differs | Capture, Library Domain, OCR `ProcessOcr`, Search, Preview | `OcrEngine` + factory wiring | None if same text/provenance contract | Engine contract/airplane/API33 tests; script quality, native memory/ABI, historical results remain |
| Add another OCR engine | New adapter and contract fixtures; no extra feature module required | Infrastructure selection config; OCR factory only if explicit selection is added | Same stable business modules | Inject one compatible engine | None; user-driven reprocessing would need separate design | Equivalent empty/failure/cancellation semantics; do not accidentally process twice |
| Add Authentication | `features/auth/{domain,data,presentation,module,index,ui}` | `bootstrap/createModules.ts`, `createApplication.ts`, providers/routes and package/lock | Offline Capture/Library/OCR/Search business rules | Auth factory and shell provider | None for login-only device-guest library; ownership work is separate | Session/backend contract tests; accidental auth gate or misleading ownership |
| Add app-wide Auth state | `auth/presentation/AuthProvider.tsx`, session store | `bootstrap/AppProviders.tsx`, online route bindings | Offline screens/use cases | Narrow session subscription at shell | None for secure session store | Restore/guest/expiry tests; avoid global rerenders and startup blocking |
| Add authenticated requests | `auth/data/TokenProvider.ts`, secure credential adapter | HTTP client credential wiring in infrastructure; authenticated online route guard | Public catalog and offline repositories | Trusted-origin token hook | None unless account feature data is stored | Single-flight refresh, session epoch, redirect/retry tests; token leakage/cross-account replay |
| Add Cloud Backup | `features/backup/` or initial `features/sync/backup/`, manifest/asset transfer adapters | Composition/routes; Library public snapshot/read-lease API and its Data implementation | Capture/OCR/search business operations | Explicit snapshot export + transfer ports | Workspace and backup job/manifest records | Consistent snapshot/consent/restore tests; deleted files during snapshot, partial upload |
| Add Cloud Synchronization | `features/sync/{domain,data,application,presentation,module,index}` | Library SQLite mutation adapters, write coordination, composition and scope bindings | Acquisition, OCR engine contract, most Domain rules/UI | Atomic journal + scoped repositories + sync public API | Workspaces, outbox, versions/tombstones/cursors | Atomicity/idempotency/conflict/crash tests; no event-only reliability |
| Add multi-device restoration | `sync/domain/RestoreWorkspace.ts`, manifest validation/download staging | Sync adapters/migrations and workspace bootstrap; Library import/read API if needed | Capture, OCR processing contract, Search semantics | Workspace manifest + UUID/asset identity | Remote-version/restore checkpoints | Partial/corrupt download/restart tests; device-specific paths and identity collisions |
| Add remote catalog provider | `remote-catalog/data/OtherCatalogProvider.ts` | `bootstrap/createModules.ts` provider selection | Library subject rules, Capture, OCR, Search | `CatalogProvider` | Normally none; provenance schema if meaning changes | Provider contract/mapping/dedup tests; origin identity or schema drift |
| Monitor a business operation | Specific application wrapper/observer and reviewed typed event if needed | Affected module factory, Telemetry allowlist/tests and monitoring.md query/report definition | Domain and unrelated features | Existing commit/CAS/accepted operation boundary + injected application Telemetry | None; no analytics store/outbox | Timing/dedup/Noop/failure-isolation and actual safe payload/query tests; loss, content leakage or excess events |
| Replace local repository | New `library/data/...` implementations | `library/module.ts`, infrastructure construction and lock/config if needed | Domain use cases/public APIs and consumers if semantics retained | Repository ports + behavioral contract tests | Data transfer/schema migration likely | Transaction/FTS/file consistency tests; replacement must honor atomicity and recovery, not only method signatures |

The backup/sync rows intentionally acknowledge Library Data/API changes. A new
module cannot manufacture historical changes, consistent file snapshots or account
isolation from an in-memory event stream alone.

## 16. Future Authentication Architecture

Authentication is a future online capability, not a prerequisite for Camera,
Gallery, local OCR, Search, browse or Preview. Backend write API keys are not user
sessions. The inspected server supplies no login/refresh/revocation/account
contract; agree that contract/provider separately before implementing Auth.

### 16.1. Module, session states and shell

Propose `features/auth/` with pure Domain `Session`, `AuthRepository` and focused
login/logout/restore operations; Data HTTP/provider and secure-storage adapters;
Presentation login/account screens and a session store/provider. Never put a
token inside a Document or expose it through ordinary screen bindings.

| State | Meaning / access |
| --- | --- |
| `initializing` | Restoring local session; online account UI waits, offline guest library can already operate |
| `guest` | No session; full approved offline workflow; protected online actions offer login |
| `authenticated` | Known session/account; network and token validity still checked when online actions execute |
| `reauthentication_required` | Restore/refresh invalidated credentials; preserve offline operations and user drafts, pause protected requests |

Connectivity is separate: a known account can be offline; a reachable backend
does not mean authenticated. Do not logout merely because a request times out.
Restore expired/invalid credentials to a safe state without redirecting every
route to Login. Protect account-dependent screens/actions at the shell boundary.
Offline modules consume neither Auth Context nor the Auth module's contracts.

Secure credential storage is proposed through
[Expo SecureStore](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/).
Keep access tokens in memory where practical and persist only necessary session/
refresh material securely, subject to the real backend protocol. Never store tokens
in SQLite, navigation state, plain settings, logs or public environment variables.
Handle storage failure and device-lock behavior explicitly. Login-only MVP
extension does not require account ownership fields in the existing guest library.

### 16.2. HTTP authentication extension

The small `HttpClient` wrapper defines request/timeout/error behavior, not a full
middleware framework. A narrow optional credential supplier is sufficient:

```typescript
// Infrastructure contract; never passed into offline Domain use cases.
interface AccessTokenProvider {
  getValidAccessToken(): Promise<{ token: string; sessionEpoch: number } | null>;
  handleUnauthorized(epoch: number): Promise<"retry" | "reauthenticate">;
}
// Future wiring, leaving the public catalog transport unchanged:
const auth = createAuthModule({ http: publicHttp, secureSessionStorage });
const accountHttp = createFetchHttpClient({
  baseUrl: approvedAccountBackend,
  trustedOrigins: approvedTokenOrigins,
  credentials: auth.tokenProvider,
});
// New protected feature repositories receive accountHttp. They never read tokens.
```

Attach Bearer tokens only to exact approved HTTPS origins. Do not forward them to
catalog-provider URLs, arbitrary image URLs or cross-origin redirects. Use a
credential-free transport for login/refresh to avoid recursive authentication.
Coordinate refresh with one in-flight Promise per session/account, not a shared
global mutable token. Compare a session epoch before sending/replaying and before
accepting results, so logout/account switch cannot apply an old response.

An unauthorized protected response may trigger one coordinated refresh and at
most one retry when the operation is a safe read or has a negotiated idempotency
key. Never blindly replay a non-idempotent POST. Permanent refresh rejection
clears credentials, aborts protected work and marks reauthentication required.
Network failures preserve local session intent; no infinite refresh loops.
Logout clears local credentials even offline; server revocation is best-effort
according to the eventual contract. Repositories map failures to safe feature
errors without leaking server payloads/tokens.

### 16.3. Before and after, with file-level impact

```mermaid
flowchart LR
    subgraph Before_MVP
        S1[Shell] --> L1[Offline modules]
        S1 --> C1[Public catalog]
        C1 --> H1[Public HTTP]
    end
    subgraph After_Auth
        S2[Shell and providers] --> L2[Same offline modules]
        S2 --> A[Auth module]
        S2 --> P[Protected online module]
        S2 --> C2[Public catalog unchanged]
        P --> AH[HTTP with credential provider]
        AH -. injected token contract .-> A
        A --> H2[Credential-free HTTP]
        C2 --> H2
    end
```

| New files | Existing modifications | Expected unchanged / regressions |
| --- | --- | --- |
| `auth/domain/{Session,AuthRepository,Login,Logout,RestoreSession}.ts` | `bootstrap/createModules.ts`, `createApplication.ts` construct/start/dispose Auth | Library/Capture/OCR/Search Domain; test guest launch and offline Save |
| `auth/data/{BackendAuthRepository,SecureSessionStorage,TokenProvider}.ts` | `bootstrap/createInfrastructure.ts` builds public/account HTTP and storage | Public catalog provider; test origin/refresh/expiry isolation |
| `auth/presentation/{AuthProvider,LoginScreen,AccountScreen}.tsx`, `auth/module.ts`, public APIs | `bootstrap/AppProviders.tsx`, new auth/account routes and shell bindings | Offline screen props/navigation history; avoid forced Login redirects and lost drafts |
| Auth unit/contract/Presentation tests | `package.json`, real lockfile, approved SecureStore/deep-link plugin config if needed | Existing Sentry privacy and local build pipeline; verify added native dependency |

New dependencies are limited to the approved secure-storage/provider integration
and any required protocol package; no DI/store framework is implied. Auth backend
contract, provider/redirect configuration and logout policy require approval.
For login-only addition, DB migration is unnecessary. If the product changes who
may view local documents, that is an explicit ownership requirement with the
workspace migration below, not an incidental token toggle.

## 17. Future Cloud Synchronization Architecture

### 17.1. Boundary and reliability model

Add `features/sync/` only after local workflows are stable. It owns scheduling,
upload/download coordination, remote versions/cursors, conflict handling,
retry/status and multi-device restoration. Auth supplies a session through a
narrow injected port. Library does not call a concrete Sync implementation.

Backup and synchronization differ. An explicit one-way backup can start with a
consistent, versioned snapshot/asset manifest and a durable backup job; it still
needs consent, resumable transfer and restore verification. Ongoing two-way Sync
requires transactional change tracking. A snapshot export must pin referenced
immutable files while copying a DB-consistent manifest; reading a changing list
and later uploading arbitrary files is not a consistent backup.

An in-memory `DocumentCreated` listener can be lost before upload, duplicated or
miss edits/deletions while terminated. Introduce a **transactional outbox** when
two-way Sync starts, plus periodic reconciliation; no outbox framework is needed
in current MVP. The OCR pending row is already its own minimal durable work queue,
but it is not a complete change history for Sync.

| Future persistent structure | Role |
| --- | --- |
| Workspace registry | Maps guest/account workspaces to opaque local storage roots and consent state |
| Outbox | UUID operation ID, workspace/entity ID, entity kind, mutation/revision, immutable payload/version reference, attempt/next retry state |
| Sync metadata / cursors | Last acknowledged local revision, server version/ETag and remote cursor per workspace/entity |
| Tombstones | Durable deletion identity/version and acknowledgement; not merely an absent SQL row |
| Transfer checkpoints | Asset hash/remote object ID, upload/download session and verified progress |
| Conflicts | Retained local/remote snapshots and safe status for explicit resolution |

Future Library Data mutations write entity/index changes **and** outbox intent in
the same SQLite transaction. Introduce a small Data-level change recorder at the
central mutation boundary and modify every relevant Library adapter to use it.
Do not append outbox entries afterward in a subscriber. Remote-applied changes
mark their origin and advance versions without echoing the same operation into
an upload loop. Domain still depends on business ports, not the Sync engine.

### 17.2. Synchronization protocol requirements — not existing endpoints

- Backend must support authenticated ownership checks, stable client UUIDs,
  idempotency keys/operation IDs, conditional versions, deletions/tombstones,
  change cursors and an asset-transfer/manifest contract. None is established by
  current public Subject/Slide CRUD. Design and approve these separately.
- Upload immutable asset bytes using a negotiated remote object identity/content
  hash, then conditionally commit document metadata referring to that object.
  Retry with the same operation ID after lost acknowledgement; server deduplicates.
  Hashes are integrity aids, not an authorization mechanism.
- Download into private staging, validate size/type/hash and finalize local files
  before publishing the restored record/index. Partial assets never appear as
  complete documents. Keep local relative image keys; never sync device `file://`
  paths or assume another device can open them.
- Bound retry/backoff with jitter and user-visible failure state; resume interrupted
  transfers through durable checkpoints. Preserve offline writes regardless of
  remote status. Idempotent operations tolerate duplicate delivery.
- Use server versions/conditional writes, not device wall clocks as conflict
  authority. Proposed safe baseline: preserve both versions in a conflict record,
  let the user choose local/remote/keep-both, and allocate a new UUID for a new
  logical copy. Delete-vs-edit is a conflict, not automatic resurrection.
- Propagate deletion through acknowledged tombstones; retain them until all
  required reconciliation/retention rules permit compaction. Current save receipts
  protect local import retry but are insufficient remote-version tombstones.
- New-device restore pages a scoped manifest and reconstructs local UUID links,
  subjects and assets. Validated current OCR text can be restored as derived data;
  absent/incompatible text becomes locally pending. Never copy another device's
  processingOwner/attempt or assume its native job is running here.
- In-process timers/events only work while the app can execute. If unattended
  background transfer is later required, design and verify a suitable native
  scheduler/transfer mechanism and Android constraints; do not call Promises a
  terminated-app synchronization service.

### 17.3. Guest data, consent and account isolation

**Decide now:** stable UUIDs; private relative file keys; immutable image versions;
explicit transactions; no automatic upload; no assumption that all local data
belongs to a future logged-in account. Keep the current DB a device-guest dataset.

**Proposed future policy, requiring approval:** separate guest and account
workspaces, preferably separate SQLite/filesystem roots bound at repository
construction. Example `workspaces/<opaque-workspace-id>/library.db` and image root;
the registry holds server account mapping. Account names/tokens never form paths.
No global query may mix workspaces. Offline Domain stays owner-agnostic only when
repository construction enforces the active workspace; if business ownership rules
change, update the corresponding contracts explicitly.

| Situation | Recommended behavior / remaining decision |
| --- | --- |
| Guest signs in with existing images | Login does not claim/upload them. Offer explicit selected-document transfer and explain image/OCR data use; default is no upload |
| Guest-to-account transfer | Propose move selected logical documents with stable UUIDs and subject mapping after consent. Use a recoverable transfer journal across separate DB/file roots; retain the guest source until destination verification/commit. Do not claim a single atomic transaction across workspaces |
| User requests a retained copy instead | Treat a copy as a new logical document with new UUID/provenance; require explicit UX choice to avoid duplicate sync identities |
| Logout | Stop/abort scoped transfers, invalidate session epoch and clear credentials; switch to guest. Account data may remain private/hidden for approved retention policy, never be relabelled guest |
| Account switch | Bind a new scoped repository set/DB and reset route query state; clear old view models and ignore late callbacks by workspace/session epoch. No old account document flashes |
| Offline account use | Token expiry and network reachability are not local data permissions. Approved local-unlock/retention policy controls previously authorized cached workspace access; guest core remains available |
| Restore / device-specific paths | Rebuild local image keys from downloaded objects; use document UUID + workspace/server identity, not absolute paths or gallery IDs |
| Shared/lost device | Decide local unlock, per-workspace encryption/key removal and retention requirements before account documents are introduced; SQL filters alone do not protect files on a compromised device |

These decisions include user consent wording, move/copy behavior, logout retention,
local unlock and account deletion. Defer exact server protocol, scheduler and
conflict UI until Sync implementation, but do not defer isolation until after
private account downloads have shipped. Android OS backup policy is a separate
privacy concern even before application-level Cloud Backup (section 20).

### 17.4. Before and after, with unavoidable changes

```mermaid
flowchart TB
    subgraph Before_local_MVP
        L[Library mutation] --> T[SQLite entity and index transaction]
        T --> Hint[In-memory change hint]
    end
    subgraph After_scoped_Sync
        Scoped[Workspace-bound Library mutation] --> Tx[Entity index and outbox transaction]
        Tx --> Outbox[(Durable outbox)]
        Worker[Sync worker] --> Outbox
        Worker --> Remote[Versioned authenticated backend]
        Remote --> Restore[Validated staging and local restore]
        Restore --> Tx
        Auth[Auth session port] --> Worker
        Consent[Workspace consent policy] --> Worker
    end
```

| New files / migrations | Existing impact | Unchanged expectations / risks |
| --- | --- | --- |
| `sync/domain/{SyncRepository,SyncWorkspace,ResolveConflict,RestoreWorkspace}.ts` and Data transfer/version adapters | New module factory registered in `bootstrap/createModules.ts` | Capture acquisition and OCR engine implementations unchanged |
| `sync/application/SyncWorker.ts`, Presentation status/consent/conflict screens and public API | App lifecycle, providers and account routes wired in bootstrap | Offline use cases still commit locally without awaiting sync; test remote failure |
| `core/infrastructure/database/migrations/003-workspaces.ts`, `004-sync-outbox.ts` | Move existing device DB/files into guest workspace safely; add per-workspace journal/version/tombstone tables | Migration and disk-space failures must preserve original library |
| `core/infrastructure/workspaces/WorkspaceController.ts` and transfer journal | `createInfrastructure.ts`, application lifecycle and screen bindings support scoped DB replacement | Stop old workers, close handles, invalidate queries/readers; no cross-account late writes |
| `library/data/sqlite/RecordCommittedChange.ts` (or equivalent explicit helper) | Modify document/subject/OCR mutation adapters to atomically append outbox data; add neutral restore/snapshot public contracts | Most Domain validation/Save/Preview semantics unchanged; atomic tracking is an unavoidable Data change |
| Sync tests, backend-approved API contracts, optional native scheduler/config | Dependency lock/native config and build verification if scheduler/transport adds native code | No guarantee of zero changes; reconcile conflict/ownership semantics before shipping |

App-level composition registration and migrations are expected OCP change points.
Reliable outbox recording, snapshot read leases, ownership-aware query scopes and
new restoration operations are explicit additional requirements. They cannot be
delivered safely by hiding a concrete Cloud Sync call inside `SaveDocument`.

## 18. Presentation and Figma Mapping

### 18.1. Navigation and screen-to-use-case map

Propose Library, Subjects and Search tabs with a root native stack for Preview,
Zoom, editors and a modal capture flow. Routes bind IDs/context and injected screen
models; feature screens do not open SQLite or know HTTP/native OCR. Expo Router
adoption/configuration remains a foundation proposal. If the team selects another
maintained navigator, preserve these screen contracts and origin semantics rather
than rewriting Domain. Do not mix unverified navigation libraries.

| Figma source | Module / Presentation | Domain/public operation and state |
| --- | --- | --- |
| S01 `428:7902` Library | Library `LibraryScreen`, `DocumentTile`, date-grouped list | `queries.list`; local loading/empty/error/content, date sort/filter; open current ID |
| M01 `428:7955` source picker | Capture source route / shell modal | Start capture session with caller Library/Subject descriptor |
| S02 `428:7871` Gallery | Capture `GalleryScreen`, selected-item review | `pickImages`, `PrepareDraft`; cancel/permissions/order/error; system picker UI deviation needs approval |
| S03 `428:7821` Camera | Capture `CameraScreen` | Acquisition adapter, permission/flash/capture/retake; `PrepareDraft` |
| S04 `428:7894`, Camera `439:15667` | Capture `ReviewScreen` | Review/edit draft; rotate/crop, replace/retake; no persistent document until Save |
| S05 `428:7833` Save | Capture `SaveScreen` + Library subject selector | `SaveCapture` -> `documents.save`; create subject callback preserves entered title; invalid/pending/retry |
| Batch `551:27636` | Capture `BatchScreen` | `ImportBatch`, stable item IDs/order/partial outcome; per-document OCR |
| S06 `428:7847` Subjects | Library `SubjectsScreen`, `SubjectCard` | `subjects.list/create/rename/delete`, SQL local counts, Name/Created sort |
| S07 `428:7859` and subject-specific frames | Library `SubjectDocumentsScreen` | `queries.list(subjectId)`, add origin, scoped search, edit/delete; Uncategorized `553:28123` |
| S08 `428:7931` global; scoped examples `435:14352`, `435:14525`, `435:14696` | Search `SearchScreen`, filter fields/dialogs | `SearchDocuments`, bounded result query, independent draft/applied filters and clear operations |
| S09 `428:7919`, batch Preview `551:28059` | Library `PreviewScreen`, `OcrSection` | `queries.get(id)`; OCR state/text, injected `RetryOcr` callback, native clipboard adapter |
| Zoom `428:9332`; batch `680:43522` | Library `ZoomScreen` | Same image/ID; no mutation; restore same Preview and origin |
| M02 create `428:9049`, from Save `428:8519`, edit `428:9058` | Library `SubjectEditor` | Create/Rename with duplicate validation, caller-owned draft/result handling |
| Edit details `437:14649`; selector `437:14573` | Library `EditDocumentScreen` | `UpdateDocumentMetadata(expectedRevision)`; Save/Cancel returns caller |
| Subject/date filters `478:15596`, `478:15247`; calendar `478:15316` | Search/Library filter Presentation | Draft selection -> Apply -> query; timezone boundaries and scope preserved |
| Document menu `530:26502`, confirm `530:26477`, Subject confirm `530:26452` | Library context menu/confirmation | Target-specific DeleteDocument/DeleteSubject; Cancel is no-op |
| M03, `Status/OCR` `428:7725`, `Document/OCRSection` `428:7759` | Library `OcrStatus`/`OcrSection` | Read persisted lifecycle; no standalone OCR screen required |
| Remote Catalog entry | New proposed optional screen, not a verified Figma node | Load/review/import sample subjects; explicit design approval |

The seven additional subject frame pairs in Features.txt are data/context
instances of S07/S08, not seven modules or hardcoded screens: Discrete Mathematics
`685:52265/52707`, Plant Anatomy `685:53487/53929`, Optics `685:54709/55151`,
Data Acquisition `685:55931/56373`, Applied Mathematics `685:57153/57595`, Algebraic
Topology `685:58375/58817`, Architecture `685:59597/60039`. Other subjects and
Uncategorized use the same ID-driven components. Fixture names/text are not
production seeds unless separately licensed/approved.

### 18.2. Tokens, reusable UI and platform adaptation

Live Library/Preview context confirms Inter typography, branded blue `#1d4ed8`,
primary text `#14171c`, secondary text `#5c636e`, white surface, border `#cbd5e1`,
viewer `#0e1014`, success `#047857`, 4/8/12/16/24 spacing and common 8/12/16 radii.
Propose a single `shared/theme/tokens.ts` preserving these semantic names and
verified text styles (screen title 24/32, compact title 20/28, body 14/22 and
16/24, captions 12/16 or 12/18). These are inspected examples, not a complete
design-system export. Resolve font asset/license, all variants, contrast and large
text behavior before implementation; no font/asset is downloaded by this task.

Shared primitives: Button (primary/secondary/destructive states), TextField,
FilterField, loading/empty/error surfaces, confirmation and safe screen container.
Library owns document/subject-specific tiles/rows/OCR sections. Reuse components
when genuinely shared, not a generic component engine or one component per frame.
Render real native text/images; do not paste Figma screenshots, DOM/Tailwind code
or temporary MCP asset URLs into the application.

Figma includes illustrative iOS status/gesture chrome. Android renders real system
bars/insets; do not draw a fake Dynamic Island. Use responsive Flexbox/native
scrolling, safe-area support, accessible labels/roles/states, scalable fonts and
approximately 48 dp touch targets. Ensure keyboard does not hide Save/filter
actions; preserve visible drafts/error recovery. FAB stays above list padding and
bottom navigation. Long titles, missing images, no-text, retry and empty filtered
results must remain readable. Menu anchoring after sort/scroll is a known prototype
limitation to verify on device, not a pattern to reproduce.

Visual checks later compare approved screenshots for the actual target screens,
then separately exercise gestures, Back, clipboard and accessibility. Only two
representative live frames were inspected here; no rendered app comparison, full
interaction audit or independent prototype regression result is claimed.

## 19. Testing Strategy

### 19.1. Stack and boundaries

**Existing:** no mobile test runner, tests, Jest config or installed dependencies.
Propose a compatible Jest + jest-expo + React Native Testing Library setup in a
separately authorized implementation task. Match actual locked React/Expo/RNTL
versions; the installed RNTL skill distinguishes v14 async APIs/`test-renderer`
from v13 patterns. Do not copy an incompatible renderer or claim mocks prove a
native integration. No testing dependencies are installed for this document.

| Suite | Real components / substituted boundary | Required evidence |
| --- | --- | --- |
| Domain Unit | Real validation, use cases, query rules/normalizers; fake repositories, clock, IDs, engine | Deterministic behavior and failure/boundary assertions; no React/native/backend |
| Data Unit | Real DTO/SQL row mapping, safe error translation, projection normalization; controlled input | Invalid/missing fields, Unicode, transport/native errors, no sensitive messages |
| Repository Integration | Real repository/use cases against a controlled SQLite implementation and test file abstraction | Transaction/constraint/rollback/FTS behavior for that implementation; label host SQLite or mocks clearly |
| Presentation | Real screen/hooks/reducer + injected fake/real Domain APIs as appropriate, native modules mocked | User-visible interaction/state, disabled Save, validation timing, navigation callbacks; no runtime permission proof |
| Cross-layer Integration | Real Capture/Library/OCR/Search contracts and repositories, fake OCR/HTTP/acquisition boundary | End-to-end local invariants and scope isolation, with every substitution named |
| Android native/device | Actual Expo SQLite/files/camera/picker/ML Kit, release APK on API 33 | Runtime permissions, actual private files/FTS, native OCR/offline/restart, gestures/clipboard and safe-area behavior |
| Future extension suites | Real Auth/Sync policy plus controlled transport/token/time/native boundaries | Refresh/account epoch, outbox atomicity, conflict/replay/restore; not current test execution |

Do not point tests at production Sentry/backend or upload classroom/user fixtures
without consent. Use synthetic/licensed images and temporary test-owned storage.
Prefer behavior assertions, controlled time and explicit synchronization; no
arbitrary sleeps, meaningless snapshots, fabricated coverage or weakened tests.

### 19.2. Named scenarios for traceability

| Test ID | Scenario and essential assertion |
| --- | --- |
| T-CAP-01 | Gallery cancel/denial/missing URI creates no document and never requests camera permission |
| T-CAP-02 | Camera denial/unavailable -> Gallery; capture/retake/confirm and permission request timing |
| T-CAP-03 | Crop/rotate/replace drafts retain source context, readable orientation and no premature DB record |
| T-SAVE-01 | File copy failure, disk full, DB rollback, acknowledgement loss and duplicate same-ID Save; never false success/duplicate or overwritten durable image |
| T-MON-01 | FakeTelemetry contract/allowlist, post-commit/guarded timing, duplicate/cancel/stale exclusions, Noop/Fake isolation and transport failures; monitoring.md MON-* scenarios define feature details |
| T-MON-02 | Actual SDK success/failure Logs, numeric queries/dashboard, environment/release/privacy/quotas on API34; separately actual >=5 external-participant data interpretation and limitations |
| T-BATCH-01 | Confirmed order/title numbering/removal, partial failures, interruption and receipt reconciliation; retry only unsaved; no resurrection after deletion |
| T-OCR-01 | Same `ProcessOcr` with fake and alternate engine: text, whitespace/no-text, unsupported input and native failure |
| T-OCR-02 | Atomic claims, repeated Retry, deleted/replaced image guard, stale attempt, metadata edit during OCR and failed result persistence |
| T-OCR-03 | API33 force-stop/restart and foreground pause recovery; image persists and job recovers without claimed terminated-app execution |
| T-SEARCH-01 | Title-only documents with pending/failed/no-text OCR remain searchable; one hit per UUID across title/text |
| T-SEARCH-02 | Global/scoped/Uncategorized queries, independent clear operations, draft Apply/Cancel, date/timezone boundaries and sort/cursor |
| T-SEARCH-03 | Vietnamese marks/đ, literal quotes/operators, punctuation, multi-token prefixes, snippet original offsets and stale query results |
| T-SEARCH-04 | Declared 1,000-document/10 MB fixture, p50/p95 query timing/heap on chosen API33 device; engineering target evaluated separately from usability |
| T-LIB-01 | Library/Subject counts, name/created sort, date grouping and thumbnail/title/ID consistency after save/delete/edit |
| T-SUB-01 | Blank/duplicate names, create-from-Save, rename/cancel, delete -> Uncategorized; no image/OCR deletion |
| T-META-01 | Edit/cancel/revision conflict; title index/count updates atomic; no OCR rerun or lost draft on failure |
| T-DEL-01 | Confirm/cancel, DB delete/index/receipt/GC consistency, native read in flight and cleanup retry |
| T-UI-01 | Library/Subject/global and scoped Search -> Preview -> Zoom -> Back; retain context, criteria and nearest surviving scroll anchor; copy/expand are real interactions |
| T-CAT-01 | Exact subject GET envelope, malformed/oversized/error/timeout/offline response; all core offline flows still work |
| T-CAT-02 | Selected imports persist offline with new local UUIDs, derived counts, origin dedup and no overwrite of local names |
| T-ARCH-01 | Domain framework independence, public entry boundaries and acyclic module graph |
| T-EXT-01 | Inject another engine/fake without edits to `ProcessOcr`, Library Domain, Search or Preview; compare contract suite |
| T-EXT-02 | Future Auth provider/HTTP binding added at shell; static absence of Auth imports in offline modules and unchanged guest-flow tests |
| T-EXT-03 | Add a recording/failing change subscriber at composition; Save remains correct; explicitly simulate dropped notifications and durable OCR recovery |
| T-AUTH-01 (future) | Restore/guest/expiry/refresh single-flight, origin restriction, logout/account switch and late response suppression |
| T-SYNC-01 (future) | Crash between mutation and upload; outbox atomicity, duplicate/lost acknowledgement and idempotent replay |
| T-SYNC-02 (future) | Consent, workspace isolation, guest transfer, deletion conflict, interrupted asset transfer and multi-device restore |

### 19.3. Practical architecture enforcement

Start with ESLint `no-restricted-imports` patterns/overrides for Domain and feature
boundaries, import review and a small TypeScript/Node graph check once source exists.
Explicitly disallow Domain platform/React/Sentry imports, deep cross-feature
imports, Domain-to-`ui.ts`/`module.ts`, Core-to-feature edges and cycles. Type-only
public contracts are allowed. Check direct native imports are confined to Data,
infrastructure and justified camera Presentation adapters. Use contract tests for
replaced repositories/engines because a matching interface alone does not prove
transaction/cancellation/error semantics. Add a dependency-analysis tool only if
these checks become insufficient; none is installed here.

Architecture extensibility tests can compose an extra observer or fake token
provider in a test harness without implementing Auth/Sync. They demonstrate
injection boundaries, not a finished authentication/synchronization engine. Future
real modules must rerun all offline journeys, scope switching and persistence tests.

### 19.4. Android build and runtime constraints

Use the existing npm/Expo CNG/Gradle pipeline. After the real lockfile/dependencies
and approved native adapters are available, reproduce on a supported build host:

```sh
# From mobile/; these are future verification commands, not executed results.
npm ci --include=dev
npm run typecheck
npm run lint
npx --yes expo-doctor@1.21.9
npm run config
export SENTRY_DISABLE_AUTO_UPLOAD=true
npx --no-install expo prebuild --platform android --no-install
cd android
./gradlew assembleRelease --no-daemon
```

Run configured tests non-interactively before build (add an approved `test:ci`
script when testing is implemented; existing CI already detects it). On Windows
use the generated `gradlew.bat` with the equivalent configured toolchain. CI's
Node 22/Java 17 and resolved Gradle/AGP/NDK versions must be checked against the
installed SDK/native adapter; no Gradle version is invented while no wrapper exists.

Retain Expo-supported minimum/target/compile levels (expected 24/36/37); inspect
merged manifests for changes from native dependencies. Minimum must be <=33.
Existing CI verifies nonempty release APK, `aapt` min/target metadata, signature
and embedded JS, with Sentry uploads disabled and output cleanup. It does not run
an emulator or retain APK artifacts. Do not change it in this task or make a paid
cloud service a prerequisite. New native dependencies must pass actual Gradle
release builds, not only TS/Expo Go checks.

Separate device protocol: install a standalone release APK on an API33 device,
stop Metro, launch offline immediately after fresh install, test Gallery/Camera
permissions, saved-file persistence across restarts, real SQLite/FTS and OCR, then
all FLOW-01–FLOW-09 as applicable. Include force-stop during Save/OCR/batch, low disk,
deleted/corrupt image recovery, process restart, safe areas, zoom/clipboard and
privacy payload inspection. Build metadata alone is not runtime compatibility.
APK compilation/device/OCR/performance evidence is pending, not produced here.

## 20. Security and Monitoring

### 20.1. Storage, network and ownership security

- Keep images/DB under private application storage, not public Gallery exports.
  Validate size/MIME/decode, bound native work and reject arbitrary path traversal
  or remote URIs. Domain contains generated keys; adapters resolve permitted roots.
- App-private SQLite is not automatically application-level encrypted. OS sandbox/
  device encryption has limits on rooted/shared/unlocked devices. Consider SQLCipher
  and protected per-workspace keys only after a concrete threat model; no new
  encryption framework is assumed or installed.
- Review Android Auto Backup/device-transfer rules before storing real lecture
  data. Existing config has no explicit policy verified here. Propose excluding
  library DB/images/drafts and credentials from uncontrolled OS cloud backup so
  application Sync consent is meaningful. This needs a separate approved native
  configuration change and device verification; no backup/privacy guarantee is claimed.
- Use HTTPS/trusted origins, bounded timeouts and runtime DTO validation. Public
  build URLs/DSNs are configuration, not secrets. Never ship server write keys or
  put tokens in `EXPO_PUBLIC_*`, Expo `extra`, Git, telemetry or route parameters.
- Future credentials belong in secure storage; separate account datasets, scoped
  repositories, session epochs, route resets and authorization checks protect
  against cross-account use. Server authorization is required even with local filters.
- Delete records/index and schedule private-file cleanup consistently; disclose
  OS backup/remote retention limits and never promise secure flash erasure.

### 20.2. Monitoring boundaries and privacy

**Approved amendment / H-MONITOR resolved:** Assignment 3 §4.3 requires independently
countable user interaction and technical reliability, relevance, interpretation of
actual data and limitations. Error reporting alone is insufficient. §4.2 requires
at least five actual participants outside the team. [monitoring.md](monitoring.md)
owns the exact catalog, types, attributes, timing, formulas, privacy and evaluation
procedure; do not invent feature-specific event variants elsewhere.

Existing `index.ts` still has logs/automatic sessions/tracing/requests/breadcrumbs
disabled and conditional no-DSN startup. This documentation does not change it.
PR-07 may narrowly enable **manual structured JS logs**, subject to resolved SDK
and account/privacy gates, with automatic console/native logs disabled and a
fail-closed beforeSendLog allowlist. All unrelated privacy defaults stay off.
Domain never imports Sentry or Telemetry; the SDK remains at infrastructure/root.

| Boundary / implementation owner | Approved signal and authoritative point |
| --- | --- |
| Library application Save wrapper, PR-09 | document.saved after new durable commit; document.save_failed only for accepted conclusive operational failure; receipt replay and unresolved acknowledgement excluded |
| Capture Camera/batch, PR-10/15 | Reuse the same Save boundary, stable camera/gallery source; no second UI/batch success event |
| OCR application observer, PR-11/16 | ocr.started at actual engine invocation; completed/failed only after accepted current terminal persistence; retried only after accepted explicit requeue |
| Search application/model, PR-12 | search.performed once for latest accepted nonempty completed initial query, with numeric duration/page result count/global-or-subject scope; no raw query or automatic refresh counts |
| Remote Catalog application wrapper, PR-17 | Included optional catalog.import_completed/import_failed for actual selected local import commit/failure; loading GET failures and no-change reimports excluded |
| Existing root/Data ErrorReporter and native SDK | Safe genuine application/native diagnostics/crashes, separate from usage Logs; no routine success error issues |

Preview, subject-created and batch-summary events are deferred: current Save/Search/
Retry counts plus observed tasks provide enough value. No automatic taps, Replay,
profiling, new provider/backend/analytics module or persistent event queue.

### 20.3. Typed port, injection and transition correctness

PR-07 adds the application-only `core/contracts/telemetry.ts` union/Telemetry port,
SentryTelemetry, NoopTelemetry and test-only FakeTelemetry; section 8 composition
supplies one adapter and the core monotonic clock to narrow feature factories.
Application wrappers/observers are created in module.ts, without screen-level SDK
calls or injecting telemetry into Domain use cases. The composition pseudocode
abbreviates those internal wrappers; it does not authorize passing telemetry to
createDocumentUseCases/ProcessOcr/RetryOcr Domain code.

Save's internal commit acknowledgement distinguishes created/receipt_replayed/
not_committed/unresolved; the public DocumentCommands.save result can remain
unchanged. Do not infer newness from a pre-save read. Preserve the public
OcrWorkPort.requeue Result<void> contract: Library's existing committed
OcrStateChanged notification with reason=explicit_retry observes an accepted
transition; unchanged/rejected requeues publish no such notification. Register one
bounded retry observer at composition. finish/fail retain applied/stale and must
CAS the current processing state; repeated acknowledgements are not new applied
transitions. Internal commit facts are neutral, not telemetry database columns.
No storage migration/event outbox
is introduced for monitoring. Internal IDs guard local emissions only and never
enter telemetry payloads.

OCR timing starts immediately before engine.recognize and ends after the accepted
terminal persistence acknowledgement, excluding pending queue/claim/preprocessing;
no-text is completed with outcome=no_text. Stale/deleted/cancelled results and
interrupted recovery are not technical OCR failures. Search timing spans initial
query/mapping/latest-intent acceptance, excluding typing/debounce/render/pagination.
Use verified monotonic intervals, not epoch timestamps across process restarts.
Detailed edge cases and numeric ranges are normative in monitoring.md §§3–4.

emit never throws, blocks business operations or awaits network/flush; adapter
failure cannot change a durable result. No DSN/consent/approved runtime means Noop;
all automated/Fake-OCR compositions use Fake/Noop even with an inherited DSN.
The root selects this policy before JS/native SDK initialization and verifies
native auto-initialization gates; choosing Noop after SDK initialization is not
sufficient to prevent independent native crash/log transmissions.
Deduplication uses bounded active-execution state plus existing receipts/CAS,
not a global unbounded set, persisted analytics ledger or in-memory reliable queue.
Post-commit process death can lose samples; SDK retries may duplicate them.
Exactly-once telemetry is not promised and historical records are not backfilled.

### 20.4. Metrics, verification and actual evaluation

Interaction metrics: save/search counts, no-result rate and accepted OCR retries.
Reliability: observed terminal Save success rate; OCR starts/completion/failure/
no-text ratios; OCR/search average/P50/P95 durations; actual application crashes.
Use explicit denominators, exact environment/release/window and real engine
filters. OCR completion is not recognition accuracy. Start/terminal aggregate
ratios can be distorted by interruption/window/delivery loss; report limitations.
Crash-free sessions are Not configured while autoSessionTracking remains false;
do not silently enable sessions or claim 100% crash-free users.

Proposed transport is one manual structured Log per approved event. Numeric Logs
queries/dashboard or supported saved-query/report views must be proven in the
actual account. No lockfile/resolved SDK/account proof exists yet: PR-01 resolves
versions, PR-07 checks types/filter behavior, PR-18 proves SDK success/failure
receipt, safe final payloads, aggregation, release/environment filters and quota/
sampling. An unsupported capability remains Blocked, not a fabricated chart.

Instrumentation belongs to delivering feature PRs, not a late PR-18 sweep. PR-19
conducts >=5 non-team participant tests with production OCR, records actual counts/
tasks/denominators and interprets findings with observations, limitations and
improvement recommendations. Synthetic verification and real evaluation use
separate environments/windows; Fake tests never transmit. PR-21 reviews that
evidence and independently checks the final production artifact/configuration.

### 20.5. Payload and automatically collected metadata gate

Never transmit images, OCR text, titles, keywords, subject names, local paths,
document/personal identifiers, tokens, bodies or unsafe original error causes.
Strictly allowlist manual attributes and inspect final SDK/native envelopes,
scope, automatic console/native/network fields, trace/session/install identifiers,
stack strings, attachments and server-side IP retention/scrubbing. Current JS
beforeSend and sendDefaultPii=false do not prove native/log/server privacy.
Keep remote collection off until the required metadata policy can be verified.
Do not send sentinel secrets/private values to test remote scrubbing.

No new analytics persistence is authorized. Offline operations stay independent;
SDK buffering/drops, query/retention limits, sampling/quotas and incomplete delivery
must be measured/documented. Participant/consent observation records remain in
approved restricted team storage outside Sentry/Git, without telemetry identities.

## 21. Architecture Decision Records

ADRs 01–13 remain **Proposed**, not independently approved. ADR-14's narrow scope
is explicitly approved by this task; implementation/transport gates remain pending.
Technical source findings do not change other approval or verification status.

### ADR-01 — Feature-based Modular Clean Architecture

**Context:** F1–F5 have overlapping screens but different acquisition, storage,
processing and query lifetimes. **Alternatives:** screen-based folders; a global
layer-only tree; one module per feature ID. **Selected approach:** five cohesive
modules, layered internally where useful, combining Documents/Subjects in Library.
**Rationale:** atomic organization operations and a small student-team dependency
graph. **Consequences:** public APIs/ownership must be maintained. **Trade-offs:**
Library is larger but avoids a premature cross-module transaction protocol.
**Validation:** T-ARCH-01, transaction/flow tests. **Status:** Proposed.

### ADR-02 — Manual dependency injection

**Context:** OCR/native/files/HTTP must be replaceable and testable. **Alternatives:**
DI framework, service locator, module singletons. **Selected approach:** explicit
factory/constructor injection at bootstrap. **Rationale:** dependencies visible in
types/tests, no reflection/setup overhead. **Consequences:** composition is edited
when new providers are registered. **Trade-offs:** some explicit wiring boilerplate.
**Validation:** fake-adapter composition, startup/disposal and T-EXT-01.
**Status:** Proposed.

### ADR-03 — Module factories and separate public entry surfaces

**Context:** developers must work independently without deep imports. **Alternatives:**
export every internal class; build everything in a giant App file. **Selected
approach:** `module.ts` constructs internals, pure `index.ts` exports contracts,
`ui.ts` exposes Presentation. **Rationale:** React/native code cannot leak through
a Domain barrel. **Consequences:** module public changes are reviewable integration
points. **Trade-offs:** more entry files only where those surfaces exist.
**Validation:** import restrictions, graph checks and factory contract tests.
**Status:** Proposed.

### ADR-04 — Local-first source of truth

**Context:** US-01–US-06 must work offline and without login. **Alternatives:** remote
CRUD as primary; HTTP cache as source; global React object store. **Selected
approach:** local persistent Library, optional explicit catalog integration.
**Rationale:** backend/OCR failures cannot prevent image retrieval.
**Consequences:** Sync later needs an explicit reconciliation protocol.
**Trade-offs:** local migrations/recovery are necessary. **Validation:** offline
FLOW-01–FLOW-09, T-CAT-01 and device restart tests. **Status:** Proposed.

### ADR-05 — Replaceable OCR contract and persistent processing state

**Context:** F2 is enrichment and ML Kit may need replacement. **Alternatives:**
call ML Kit from Preview; synchronous OCR before Save; generic image-AI framework.
**Selected approach:** text-focused `OcrEngine`, `ProcessOcr`, durable per-document
claims, guarded result commit. **Rationale:** preserves documents, tests and engine
independence. **Consequences:** empty results/failures are first-class; foreground
worker needs startup recovery. **Trade-offs:** no guaranteed work after termination.
**Validation:** T-OCR-01–03, T-EXT-01. **Status:** Proposed.

### ADR-06 — Bundled Latin ML Kit with spike-gated native vehicle

**Context:** offline OCR immediately after install, English/Vietnamese, Expo 58
New Architecture. **Alternatives:** downloaded Play-Services model, cloud OCR,
Tesseract first, local Expo Module. **Selected approach:** bundled Latin ML Kit;
first verify Infinite Red wrapper, local Expo Module fallback if incompatible.
**Rationale:** immediate model availability and a narrow on-device adapter.
**Consequences:** real native development/release builds required; no Expo Go proof.
**Trade-offs:** APK size and native maintenance; accuracy varies by image class.
**Validation:** section 11.5 spike and >=30-image benchmark. **Status:** Proposed,
native vehicle Spike-gated.

### ADR-07 — SQLite plus private image files

**Context:** relations/filtering, durable originals and manageable student scope.
**Alternatives:** key-value JSON, image blobs in SQLite, Realm/ORM, remote storage.
**Selected approach:** Expo SQLite with explicit repositories/migrations and private
files with reconciliation/GC. **Rationale:** transactions and bounded file memory
without another persistence framework. **Consequences:** file/DB saves cannot be
one ACID operation; receipts and recovery required. **Trade-offs:** explicit SQL
and consistency code. **Validation:** T-SAVE-01, T-DEL-01, migrations and native FTS/
filesystem tests. **Status:** Proposed, device behavior Spike-gated.

### ADR-08 — Local FTS5 title/OCR projection

**Context:** F3 needs local searchable OCR, metadata fallback and <1 s target.
**Alternatives:** LIKE scans, JavaScript full-document scans, remote search.
**Selected approach:** transactional FTS5 projection, safely quoted AND token-prefix
queries, Vietnamese normalization, filtered date sort. **Rationale:** practical
full-text indexing while retaining one DB authority. **Consequences:** query
semantics/normalization and index rebuilds are versioned. **Trade-offs:** token
prefix is not arbitrary substring/fuzzy search; snippets need original offsets.
**Validation:** T-SEARCH-01–04 and actual APK FTS probe. **Status:** Proposed;
semantics approval and performance spike pending.

### ADR-09 — Scoped React state and thin Expo Router shell

**Context:** nine main screens, filter restoration and future app-wide session.
**Alternatives:** one global store; add Zustand/Redux now; hand-rolled navigation.
**Selected approach:** route-local reducers/state, narrow shell Context, SQLite
invalidation; proposed Expo Router/native stack/tabs. **Rationale:** existing React
is sufficient; navigator handles history instead of business code.
**Consequences:** entry/config/dependencies change once during approved foundation;
preserve conditional Sentry registration. **Trade-offs:** query invalidation and
restoration need explicit lifecycle tests. **Validation:** T-UI-01, no-DSN startup,
large-text/back/keyboard tests. **Status:** Proposed, navigation adoption review.

### ADR-10 — Direct calls plus best-effort committed notifications

**Context:** Save requires a result; UI/worker can independently react to changes.
**Alternatives:** Event Bus for all commands; event sourcing; direct feature imports.
**Selected approach:** direct public operations and small typed change feed after
commit. **Rationale:** clear control flow with extensible observers.
**Consequences:** consumers handle missed/duplicate hints and unsubscribe.
**Trade-offs:** no durable delivery/history; Sync needs more later.
**Validation:** T-EXT-03, subscriber failure/dropped-hint tests.
**Status:** Proposed.

### ADR-11 — Read/select/import existing backend subjects

**Context:** meaningful Assignment 3 online workflow without offline dependency.
**Alternatives:** upload all documents; invent catalog endpoints; only health ping;
download classification keywords. **Selected approach:** real `GET /api/subjects`,
DTO validation, selection and transactional local subject/provenance import.
**Rationale:** useful persisted data, no secret or image upload requirement.
**Consequences:** new reviewed catalog UI and deployed contract tests needed.
**Trade-offs:** current endpoint is unpaginated and not guaranteed curated.
**Validation:** T-CAT-01/02, airplane use after import. **Status:** Proposed;
workflow/design approval pending.

### ADR-12 — Auth as an optional online module

**Context:** future login/session must not gate offline use. **Alternatives:**
Auth imports/redirects in all features; shared API key as a session; global token
singleton. **Selected approach:** layered Auth + secure storage/session provider
at shell, trusted-origin HTTP token supplier. **Rationale:** offline modules remain
independent. **Consequences:** backend session contract and ownership policy required.
**Trade-offs:** session restore/refresh/account lifecycle adds real complexity.
**Validation:** T-AUTH-01, T-EXT-02 and all existing offline flows.
**Status:** Proposed future capability; not MVP implementation.

### ADR-13 — Workspace-scoped Sync with transactional outbox

**Context:** future cloud changes must survive process death and respect ownership.
**Alternatives:** in-memory event upload; last-write-wins by device clock; full
database replacement on login. **Selected approach:** consented workspace isolation,
atomic outbox/version/tombstone persistence and reconciliation; snapshot manifests
for backup/restore. **Rationale:** durable intent/idempotency and account safety.
**Consequences:** explicit Library Data/API/migration changes are unavoidable.
**Trade-offs:** server contracts, conflict UX and transfer recovery are significant;
defer implementation. **Validation:** T-SYNC-01/02, migration/ownership/offline
regressions. **Status:** Proposed future capability; team/API approval required.

### ADR-14 — Minimal allowlisted telemetry and actual product evaluation

**Context:** Assignment 3 §4.3 requires interaction and technical-reliability data,
interpretation and collection limits; §4.2 requires >=5 non-team participants.
**Alternatives:** error issues alone, breadcrumbs, automatic tap tracking, new
provider/backend, custom persistent analytics queue, dual Metrics/Logs transport.
**Selected approach:** application-only typed port/manual DI, Noop/Fake/Sentry
adapters; feature-owned committed/accepted event boundaries and one proposed
manual Structured Logs dataset; monitoring.md is normative.
**Rationale:** existing SDK can potentially provide independently countable
events/numeric aggregates with minimal configuration change and no content/identity.
**Consequences:** PR-07 foundation, instrumentation in feature slices, PR-18 actual
account/delivery/query/privacy validation, PR-19 real participant study, PR-21
production evidence. Domain ownership/business behavior remains independent.
**Trade-offs:** manual allowlist maintenance, lossy offline telemetry, no reliable
cohort joins/exactly-once/user funnels, no automatic crash-free-session metric.
**Validation requirements:** resolved SDK API/options, account Logs/aggregations,
final JS/native metadata, deterministic dedup/failure isolation, actual API34
success/failure receipt and >=5 external-participant analysis. No gate is passed.
**Status:** narrow scope approved by task owner; proposed transport is conditional
on technical/account evidence; implementation and student review pending.

## 22. Implementation Roadmap

No step below is executed or authorized as source implementation by this document.
Obtain review of major pending decisions, then use separate scoped development tasks.

| Increment | Deliverable / dependency | Parallel development and gate |
| --- | --- | --- |
| 0. Review + native/data spikes | Approve C01–C10 policies, module contracts and ADRs; restore registry access, resolve real lockfile; verify ML Kit vehicle, FTS/files/API33 and picker order | Native/OCR spike and local persistence/search spike can proceed independently with shared fixture definitions; do not promise compatibility beforehand |
| 1. Architecture foundation | Compatible test stack, manual bootstrap/lifecycle, typed telemetry/Noop/Fake/Sentry foundation, explicit module/public boundaries, approved Router adoption, SQLite migrations/files, privacy/backup policy | Agree public contracts and migration ownership before dividing work; no empty full-tree generation; telemetry SDK/types/privacy gates remain explicit |
| 2. Library + single Gallery path (T23–T25) | Subjects, Uncategorized, durable Save/receipts, title index, Library/Subject/Preview; Gallery review/metadata | Library persistence and Capture UI/adapters can work against contract fakes; merge a meaningful offline vertical slice first |
| 3. Camera + OCR (T26–T27) | Camera permission/retake, review transformations; native engine, foreground worker/claims/recovery and persisted text/index | Camera and OCR work independently once draft/save/work contracts stabilize; native release/API33 gate |
| 4. Retrieval + management (T28–T30) | Global/scoped search, independent filters/clears, snippets, metadata editing, deletion/GC, subject management, zoom/clipboard and context restoration | Search Presentation, Library management and accessibility can run in parallel against agreed query models; atomic integration tests required |
| 5. Designed extensions / backend (T31–T33 adjusted) | Optional F1.4 ordered batch/restart recovery; approved Remote Catalog GET/select/local import | Catalog is independent of native OCR; batch depends on proven single-save/receipt protocol. Confirm timeline and scope before including |
| 6. Hardening/evidence (T34–T38) | Feature instrumentation already landed with slices; real Sentry delivery/dashboard/query checks, unit/integration/device/offline/privacy tests, APK verification, independent OCR benchmark and >=5 external-participant usage analysis | All module owners supply actual command/device/count/denominator evidence and findings/improvements; no fabricated results |
| Future A | Auth module/session/provider and protected online capability | Requires real auth backend contract; no forced change to guest flows |
| Future B | Workspace migration, explicit consent and one-way backup/restore | Depends on ownership/security policy and remote asset/snapshot contract |
| Future C | Transactional Sync outbox, remote versions, conflict handling and multi-device recovery | Depends on stable local transactions, workspace isolation and approved server protocol; substantial separate project work |

Lockfile/build prerequisites are existing infrastructure debt, not a reason to
modify them in this architecture-only task. Student assignments and milestone
dates must be confirmed by the team; this plan does not fabricate who implemented
or reviewed any feature. Public contracts, error codes, identity/date semantics
and transaction ownership are the coordination points for parallel developers.

## 23. Requirements Traceability Matrix

Scenario IDs refer to section 19; they are planned tests, not passed results.

| Requirement / story | Feature | Module | Use case / public operation | Data contract | Test scenario |
| --- | --- | --- | --- | --- | --- |
| Existing image without camera permission; US-01 | F1.1 | Capture -> Library | PickImages, PrepareDraft, SaveCapture | AcquisitionPort, DraftImageRef, DocumentCommands.save | T-CAP-01, T-SAVE-01 |
| Intent-based permission/capture/retake; US-02 | F1.2 | Capture | Capture/PrepareDraft | Camera adapter, CaptureSession | T-CAP-02 |
| Review/change/rotate/crop; US-01/02 | F1.3 | Capture | PrepareDraft/EditDraft/CancelDraft | DraftStore, image editor port | T-CAP-03 |
| Ordered per-image batch, shared metadata, remove/retry | F1.4 extension | Capture -> Library | ImportBatch, reconcileDrafts | Batch manifest/item IDs, save receipts, DocumentCommands | T-BATCH-01, T-OCR-02 |
| Validate metadata/create subject/durable save, preserve failed draft | F1.5, F4 / US-01/02/05 | Capture, Library | SaveCapture, SaveDocument, CreateSubject | ImageStore, Document/Subject repositories, transaction | T-SAVE-01, T-SUB-01 |
| Offline per-document state; save survives failure; US-03 | F2.1 | OCR -> Library | ProcessOcr, recoverInterrupted | OcrEngine, OcrWorkPort, current imageRevision and FTS projection | T-OCR-01/02/03 |
| Explicit Retry, no-text, copy/expand without fake success | F2.2 | OCR + Library Presentation | RetryOcr, get document; clipboard adapter | Persisted OcrRecord; injected retry callback | T-OCR-01/02, T-UI-01 |
| Global title/OCR query, unique hits, fallback browse; US-04 | F3.1 | Search -> Library | SearchDocuments | LibraryQueries.search, FTS title/current text | T-SEARCH-01/03/04 |
| Subject-scoped query and restored context; US-04/06 | F3.2 | Search, shell | SearchDocuments with exact scope | SearchCriteria, route-instance state | T-SEARCH-02, T-UI-01 |
| Keyword/subject/date Apply and independent Clear behavior | F3.3 | Search | Validate criteria, query | Bound filter criteria, UTC interval, query generation | T-SEARCH-02/03 |
| Library/date browse and real thumbnail/ID, navigation; US-05 | F4.1 | Library, shell | queries.list | DocumentPage, original image reference | T-LIB-01, T-UI-01 |
| Subject counts, Name/Created sort, add/search origin, Uncategorized | F4.2 | Library, Search, Capture | subjects.list, queries.list, start capture/scoped search | Derived counts, nullable subjectId, origin descriptor | T-LIB-01, T-SEARCH-02, T-UI-01 |
| Create/edit/delete Subject, blank/duplicate/cancel; manual tagging | F4.3 / US-05 | Library | CreateSubject/RenameSubject/DeleteSubject | SubjectRepository; atomic unassignment; no file deletion | T-SUB-01 |
| Metadata edit/cancel; update counts/index without OCR rerun | F4.4 | Library | UpdateDocumentMetadata | expected revision, document + title projection transaction | T-META-01, T-LIB-01 |
| Confirmed document removal and consistent files/DB/index | F4.5 | Library | DeleteDocument | DocumentRepository, receipt, file_gc, stale OCR guard | T-DEL-01, T-OCR-02 |
| Readable original, zoom and return context; US-06 | F5.1 | Library, shell | queries.get, Preview/Zoom | StoredImageRef, DocumentDetail, route/scroll context | T-UI-01 |
| Core independent of network/account; error recovery | F1–F5; task constraint | All offline modules | Local operations without catalog/session | Local repositories + fake HTTP/Auth boundaries | T-CAT-01, T-EXT-02 |
| Actual interaction plus technical reliability and interpretation | Assignment 3 §4.3 | Application wrappers/bootstrap, existing SDK | Approved Save/OCR/Search/Catalog event boundaries | Typed Telemetry; internal commit/CAS acknowledgement, safe Logs | monitoring.md MON-FOUNDATION/SAVE/OCR/SEARCH/CATALOG/SDK-QUERY/PRIVACY |
| Actual application tests with >=5 participants outside development team | Assignment 3 §4.2 | Product evaluation across MVP | Observed tasks and received metrics, separate synthetic traffic | Release/window/tasks/counts/denominators and restricted consent records | MON-EVALUATION; plan PR-19; not automated-test participants |
| Meaningful backend data import, selected data available offline | Assignment 3 proposed online workflow | Remote Catalog -> Library | LoadCatalog, ImportSelection | Existing GET envelope; CatalogProvider; catalog_origins | T-CAT-01/02 |
| OCR quality/native framework risk R1/R6 | F2, T26–T27 | OCR/Data/native | Inject engine, benchmark | Exact locked wrapper/native model and image fixtures | T-OCR-01/03, section 11.5 spike |
| Browse vs Search value / R2; organization effort R3 | F3/F4, US-04/05 | Search, Library | Search/browse workflows | Same consented fixture/task set | T-SEARCH-04 + actual usability protocol; >=30 OCR images is separate |
| Camera friction R4, Preview complexity R5 | F1/F5, US-01/02/06 | Capture, Library | Equal entry paths, simple Preview | Shared image/draft model and route contract | FLOW-01/02/04, T-UI-01, user task study |
| Engine replaceability, pure Domain, manual DI | Architecture constraints | OCR, bootstrap, all Domain | Same ProcessOcr with replacement adapter | OcrEngine, public module contracts | T-ARCH-01, T-EXT-01 |
| No lost jobs/deletion races or inconsistent index | F1/F2/F4 | Capture, Library, OCR | Save/recover/claim/finish/delete | Receipts, per-image claims, transactional projection | T-SAVE-01, T-BATCH-01, T-OCR-02/03, T-DEL-01 |
| Future export/backup/multi-device; US-07, X3/X6 | Future only | Auth, Sync | RestoreSession/SyncWorkspace/RestoreWorkspace | Scoped repositories, outbox, remote versions/assets | T-AUTH-01, T-SYNC-01/02 |
| Android13 standalone operation, privacy/accessibility | Build/non-functional | Shell, Data/native, all Presentation | Release build, offline device journeys | Resolved min SDK, bundled model, private paths, allowlisted diagnostics | Section 19.4 device protocol and section 20 payload review |

FLOW coverage: FLOW-01/02/03 map to section 12.1/12.2/12.3; FLOW-04 uses the same
Capture path with a Subject origin; FLOW-05/06 use 12.6; FLOW-07 uses 12.7;
FLOW-08 combines subject management policy and 12.8; FLOW-09 uses 12.4/12.5.
No future US-07/X capability is silently included in current MVP acceptance.

## 24. Risks and Open Questions

| ID | Risk / decision | Owner for review / required evidence |
| --- | --- | --- |
| Q01 | Exact wrapper release may not compile/run on Expo58/RN0.88 New Architecture | Native/OCR implementer: section 11.5 spike; approve wrapper vs local Expo Module |
| Q02 | OCR quality on Vietnamese/code/formulas/handwriting may be inadequate | Product/OCR: >=30 consented images, defined metric/category reports; preserve browse regardless |
| Q03 | API33 FTS/filesystem/native behavior, ABI/toolchain and memory unverified | Mobile maintainers: standalone release build/install, interruption/storage/memory tests |
| Q04 | Subject deletion/unassignment, Uncategorized, form limits and duplicate naming need approval | Product/design team: approve C01/C04 and limits before implementation |
| Q05 | Batch is designed but not minimal Wiki scope; native picker order may differ | Product/design/native: approve scope/order UX and tested batch limit; no silent dropping |
| Q06 | Captured vs saved date, timezone handling, prefix/accent semantics and sort unclear | Product/Search: approve C08/C09 with query fixtures and usability study |
| Q07 | Catalog GET exists but deployed contract/curated seed data/response scale not verified | Backend/mobile: confirm actual deployment and import UX; no invented pagination/endpoint |
| Q08 | Backend auto-classification/cascade/keyword docs differ from mobile/product/source | Team: keep remote writes out of MVP; reconcile contracts before any additional integration |
| Q09 | Guest/account ownership, transfer consent and logout retention are sensitive future decisions | Product/security: approve workspace policy before account-scoped download/upload |
| Q10 | No actual auth/session/upload/sync-version/change-feed contract exists in inspected source | Backend/Auth/Sync teams: design/review protocol separately; API-key CRUD is insufficient |
| Q11 | Files and DB are not one transaction; full disk/power interruption can leave artifacts | Library: fault injection and startup reconciliation, no false success or unsafe cleanup |
| Q12 | Current missing mobile lockfile/dependencies prevent reproducible CI/native evidence | Maintainers: resolve registry on authorized host, install/pin and run required checks separately |
| Q13 | Router adoption changes root registration around existing Sentry | Foundation maintainer: single-root/no-DSN/initialization/privacy regression verification |
| Q14 | Only representative Figma context verified; assets/fonts/licensing/other variants and menus pending | Design/mobile: verify needed nodes/assets and Android adaptation; no fake iOS system chrome |
| Q15 | Local privacy/Android Auto Backup and native Sentry exception strings not guaranteed by current config | Maintainers/security: backup exclusions and actual payload inspection before real user data |
| Q16 | Snapshot/outbox/ownership migrations may exceed current student timeline | Team: deliver offline vertical slice first; keep Auth/Sync outside current implementation scope |
| Q17 | H-MONITOR scope resolved, but resolved SDK/Logs/account queries/privacy/delivery and participant data remain unverified | PR-01/07/18 owners verify SDK/metadata/account/aggregations; PR-19 recruits >=5 external participants and interprets actual data; no paid service or persistent queue assumed |

Required spikes are narrowly scoped: **S-NATIVE-OCR** (wrapper/model/New Architecture/
API33/first-launch offline/resources), **S-LOCAL-DATA** (Expo SQLite FTS, migrations,
transaction/file failure/restart), **S-ACQUISITION** (Camera/Gallery permissions,
order/orientation/crop/private staging), **S-SEARCH** (semantics/normalization/
snippets/declared latency), and **S-CATALOG** (deployed GET validation/import/offline).
**S-MONITOR-TRANSPORT** in PR-07/18 verifies actual resolved SDK options, safe
envelope enrichment, account numeric Logs aggregation and delivery/isolation;
this is a technical gate, not an unresolved authorization for success events.
Future **S-OWNERSHIP-SYNC** evaluates consent/isolation/version/idempotency protocols
before Cloud Backup/Sync. These are required future experiments, not completed POCs.

Major approval points are module/contract ownership, navigation adoption, native
vehicle, deletion/date/search policies, batch inclusion, catalog UX and future
ownership/security semantics. Architecture design can complete while these remain
explicit; major implementation should not proceed on contradictory assumptions.

## 25. Architecture Acceptance Checklist

Use this checklist for **subsequent implementations**; unchecked items below do not
claim implemented functionality. A reviewer can trace each to sections/tests above.

- [ ] Approved requirements and F1.1–F5.1 scope/US mappings are recorded, including batch decisions.
- [ ] Camera and Gallery share one durable-save model; cancel creates no empty document.
- [ ] Documents/subjects/files/OCR/index have explicit ownership and consistent transaction boundaries.
- [ ] Domain imports only approved pure TypeScript/public contracts; no React/native/SQL/HTTP/Sentry dependencies.
- [ ] Module public boundaries are enforced and import graph is acyclic.
- [ ] Composition creates scoped dependencies once, wires factories explicitly and disposes resources/subscriptions.
- [ ] No service locator, hidden singleton, DI framework or speculative plugin infrastructure.
- [ ] Save commits validated permanent files and metadata/title index before success, independent of OCR/network/auth.
- [ ] OCR is replaceable via OcrEngine; fake and alternate adapters pass the same contract suite.
- [ ] Bundled model/native vehicle passes release/API33/first-launch offline verification; Expo Go is not used as native proof.
- [ ] OCR lifecycle/claim/retry/deletion/image-revision guards and restart recovery are persisted and tested.
- [ ] No claim of OCR execution after termination without a verified native mechanism.
- [ ] File/DB compensation, receipts, safe GC, missing-file handling and non-destructive migrations are verified.
- [ ] Subject deletion policy, Uncategorized, metadata edits and title/OCR index consistency match approved UX.
- [ ] Local search includes title-only records, filters/clear semantics, Unicode-safe snippets and measured performance.
- [ ] Navigation preserves Library/Subject/Search origin, applied filters/query and appropriate scroll context.
- [ ] UI handles loading/empty/error/content, retained drafts, safe areas, keyboard, accessibility and real clipboard/zoom behavior.
- [ ] Catalog uses the real reviewed API, validates data, imports selected records locally and fails independently of core flows.
- [ ] Auth extension remains at shell/HTTP boundaries with guest offline access and no direct offline-feature Auth dependency.
- [ ] Sync design includes consent, workspace isolation, atomic durable intent, versions/conflicts/tombstones and device-independent asset identity.
- [ ] File-level impact matrix and unavoidable ownership/Data/migration changes are reviewed before future extension work.
- [ ] Tests identify real/mocked boundaries; APK compilation, metadata inspection and API33 runtime checks are reported separately.
- [ ] No credentials/private document content enters Git, network workflows or Sentry; backup/native payload policy verified.
- [ ] Typed allowlisted success/failure events follow monitoring.md, authoritative commits/CAS and monotonic timing; no duplicates from replay/UI/batch/stale work.
- [ ] Fake/Noop tests prove payload privacy/failure isolation; actual API34 SDK receipt, numeric queries, environment/release/traffic separation and account limits are verified separately.
- [ ] At least five external participants actually tested the app; usage/reliability counts, denominators, interpretations, limitations and evidence-based improvements are recorded.
- [ ] Applicable typecheck/lint/test/Expo/Android checks have real results and documented blockers.
- [ ] Student review, AI contribution disclosure and understanding are recorded; proposal approval is explicit before major implementation.

### Original design-task verification record

This task is documentation only. Source reading, selected-skill consultation,
official-document/library inspection and representative read-only Figma inspection
were performed. The proposed dependency graph is reviewed in topological order;
all current F1–F5 groups and 16 detailed sub-features are mapped to modules/contracts/
planned tests. Auth/Sync future impacts and constraints remain proposals.

Document structure, links, Mermaid syntax where a parser is available, requirement
coverage and repository scope are checked before final handoff; final outcomes
are reported with the deliverable. No application unit/integration/runtime tests,
APK/native build, FTS device probe, OCR benchmark, backend live contract test or
rendered UI verification is claimed by this document.

AI assistance: OpenAI Codex authored this proposal and illustrative pseudocode
(L3, predominantly AI-generated). External product/source authorship remains with
the supplied materials and their authors. Independent student architectural
review/approval is pending. The original task restricted modifications to this file, so
`AI_ASSISTANCE.md` and all instructions/source/configuration files remain untouched.

The subsequent authorized monitoring amendment updates only this document,
monitoring.md and tmp/plan.md. It records approved scope and future validation;
no SDK change/event/dashboard/user study, implementation test or successful
delivery is claimed. Codex authored the documentation amendment (L3); no student
review/contribution is fabricated. Actual document validation is recorded in plan.md.
