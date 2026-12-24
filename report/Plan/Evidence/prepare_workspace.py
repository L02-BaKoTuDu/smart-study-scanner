"""Reproducible, local-only report source collection. Never checks out or changes app files."""
from pathlib import Path
import subprocess, hashlib, json, re

ROOT = Path(__file__).resolve().parents[3]
BASE = ROOT / 'report/Plan'
def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT)
HEAD = git('rev-parse', 'HEAD').decode().strip()
REF = git('rev-parse', 'origin/main').decode().strip()
def blob(path):
    return git('show', f'{REF}:{path}')
def text(path):
    return blob(path).decode('utf-8-sig')
def sha(data):
    return hashlib.sha256(data).hexdigest()
def write(path, content):
    dest = BASE / path
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(content.strip() + '\n', encoding='utf-8')
def link(path):
    return '<' + path + '>' if ' ' in path else path

# Record user inputs before creating derived materials. Plan.md was empty and is the requested output.
protected = {str(p.relative_to(ROOT)).replace('\\','/'):sha(p.read_bytes())
             for p in (ROOT/'report').rglob('*') if p.is_file()
             and 'Evidence' not in p.parts and p != BASE/'Plan.md'}
if not (BASE/'Evidence/preserved-inputs.json').exists():
    write('Evidence/preserved-inputs.json', json.dumps(protected, ensure_ascii=False, indent=2))
sources = []
def add(sid, path, origin, section, kind, status, data=None, category='generated'):
    if data is not None:
        dest=BASE/path; dest.parent.mkdir(parents=True, exist_ok=True); dest.write_bytes(data)
    row=dict(id=sid,path=path,original=origin,section=section,type=kind,status=status,category=category)
    row['sha256']=sha((BASE/path).read_bytes())
    sources.append(row)
def copy(sid, origin, path, section, note='Snapshot; historical assertions require reconciliation'):
    if origin == 'mobile/AI_ASSISTANCE.md':
        add(sid,path,f'{origin} @ {HEAD[:12]} (historical; replaced by root statement on main)',section,'Original documentation',note,git('show',f'{HEAD}:{origin}'),'original')
    else:
        add(sid,path,f'{origin} @ {REF[:12]}',section,'Original documentation',note,blob(origin),'original')
def generated(sid,path,section,content,origin='Implementation inspected at '+REF[:12],kind='Implementation-derived documentation',status='Static inspection; no fresh app execution'):
    write(path,content)
    add(sid,path,origin,section,kind,status)

for d in ['Assignment','Documents/Product','Documents/Architecture','Documents/Mobile','Documents/Backend',
          'Documents/Testing','Documents/CI_CD','Documents/Release','Documents/Monitoring',
          'Documents/Project_Management','Documents/AI_Assistance','Images/Architecture',
          'Images/Application','Images/Testing','Images/Monitoring','Images/Deployment',
          'Images/Product_Showcase','Usability Survey','Evidence']:
    (BASE/d).mkdir(parents=True, exist_ok=True)

copies = [
 ('SRC-PROD-01','README.md','Documents/Product/current-readme.md','1; 5.8–5.9'),
 ('SRC-PROD-02','docs/01-project-direction.md','Documents/Product/assignment1-direction.md','1.1–1.4; 1.6'),
 ('SRC-PROD-03','docs/02-research-evidence.md','Documents/Product/assignment1-research.md','1.2–1.4; 6.1'),
 ('SRC-PROD-04','mobile/docs/specifications/mvp-scope.md','Documents/Product/mvp-specification.md','1.5; 2; 7'),
 ('SRC-ARCH-01','mobile/docs/architecture.md','Documents/Architecture/architecture-specification.md','2'),
 ('SRC-ARCH-02','mobile/docs/implementation-decisions.md','Documents/Architecture/implementation-decisions.md','2.10; 4.5'),
 ('SRC-MOB-01','mobile/README.md','Documents/Mobile/current-readme.md','2; 5.8'),
 ('SRC-BE-01','backend/README.md','Documents/Backend/backend-readme.md','2.4; 5.7'),
 ('SRC-BE-02','docs/05-api-documentation.md','Documents/Backend/api-documentation.md','2.4; Appendix B'),
 ('SRC-TEST-01','docs/06-api-testing-guide.md','Documents/Testing/api-testing-guide.md','5.1–5.3; Appendix C'),
 ('SRC-TEST-02','mobile/docs/test-foundation.md','Documents/Testing/test-foundation.md','5.1–5.2'),
 ('SRC-TEST-03','mobile/docs/m5-catalog-monitoring-verification.md','Documents/Testing/m5-verification.md','2.4; 5.3; 6.4–6.5'),
 ('SRC-TEST-04','mobile/docs/m6-verification.md','Documents/Testing/m6-verification.md','5.3–5.5'),
 ('SRC-REL-01','mobile/docs/v10-apk-validation.md','Documents/Release/v10-validation.md','5.4; 5.8; 7.4'),
 ('SRC-REL-02','mobile/docs/m7-integration.md','Documents/Release/m7-integration.md','2.7; 5.8'),
 ('SRC-MON-01','mobile/docs/monitoring.md','Documents/Monitoring/monitoring-specification.md','2.9; 6.4'),
 ('SRC-MON-02','mobile/docs/m7-monitoring-release.md','Documents/Monitoring/m7-monitoring-release.md','5.5; 6.4–6.5; 7.3–7.4'),
 ('SRC-UX-02','mobile/docs/m7-participant-protocol.md','Usability Survey/participant-protocol.md','6.1–6.3; Appendix D'),
 ('SRC-UX-03','mobile/docs/post-m7-feedback.md','Usability Survey/post-m7-improvements.md','3.5; 4.2; 7'),
 ('SRC-UX-04','mobile/docs/redmi-self-test.md','Documents/Testing/redmi-checklist.md','5.3–5.4; Appendix C'),
 ('SRC-PM-01','mobile/tmp/plans/WORKFLOW.md','Documents/Project_Management/development-workflow.md','4.1–4.3'),
 ('SRC-PM-02','mobile/tmp/plans/PROGRESS.md','Documents/Project_Management/progress-history.md','4; 5; 7'),
 ('SRC-PM-03','mobile/HANDOFF.md','Documents/Project_Management/mobile-handoff.md','4; 5; 7'),
 ('SRC-AI-01','AI_ASSISTANCE.md','Documents/AI_Assistance/root-statement.md','8'),
 ('SRC-AI-02','mobile/AI_ASSISTANCE.md','Documents/AI_Assistance/mobile-contribution-history.md','8; Appendix H'),
 ('SRC-AI-03','mobile/assets/brand/README.md','Documents/AI_Assistance/logo-provenance.md','3.1; 8.1; 8.5'),
 ('SRC-TEST-05','mobile/tmp/plans/VERIFICATION.md','Documents/Testing/verification-policy.md','5.1; 5.4; 5.8'),
]
for args in copies:
    copy(*args)
add('SRC-UX-01','Usability Survey/survey.md','Existing untracked report/Plan/Usability Survey/survey.md','6.3; 7.1–7.2','User feedback','Four feedback records; participant count unknown',category='preserved')
add('SRC-PLAN-01','Sections.md','Existing report/Plan/Sections.md','All','Original documentation','Owner-supplied outline; preserved',category='preserved')
add('SRC-TASK-01','Task.md','Existing report/Plan/Task.md','Preparation scope','Original documentation','Owner instructions; preserved',category='preserved')

config_paths = ['mobile/package.json','backend/package.json','mobile/app.config.js','mobile/eas.json',
                '.github/workflows/android-ci.yml','.github/workflows/backend.yml','backend/render.yaml',
                'mobile/jest.config.js','backend/jest.config.js']
for i,path in enumerate(config_paths,1):
    dest='Evidence/Configuration/'+path.replace('/','__')
    add(f'CFG-{i:02}',dest,f'{path} @ {REF[:12]}','2.2; 5.1; 5.6–5.8','Configuration evidence','Exact Git blob; not execution evidence',blob(path),'configuration')

# A portable provenance ledger covers code inspected without copying the source tree.
code_paths = [
 'mobile/src/bootstrap/createApplication.ts','mobile/src/bootstrap/disposeApplication.ts',
 'mobile/src/bootstrap/monitoring.ts','mobile/src/bootstrap/ConsentMonitoring.ts',
 'mobile/src/bootstrap/integratedMonitoringTarget.ts','mobile/src/bootstrap/createEntryMonitoring.ts',
 'mobile/src/features/ocr/module.ts','mobile/src/features/ocr/production-module.ts',
 'mobile/src/features/ocr/data/GoogleMlKitOcrEngine.ts','mobile/src/features/ocr/domain/OcrEngine.ts',
 'mobile/src/features/ocr/domain/ProcessOcr.ts','mobile/src/features/ocr/application/ForegroundOcrRunner.ts',
 'mobile/modules/scanner-ocr/android/src/main/java/expo/modules/scannerocr/ScannerOcrModule.kt',
 'mobile/modules/scanner-ocr/android/build.gradle','mobile/src/features/library/data/SqliteOcrWork.ts',
 'mobile/src/features/library/domain/SaveDocument.ts','mobile/src/features/library/data/SqliteLibrary.ts',
 'mobile/src/features/library/data/SqliteDocumentManagement.ts','mobile/src/features/library/data/SqliteSubjectImporter.ts',
 'mobile/src/core/infrastructure/database/migrations/001-library.ts',
 'mobile/src/core/infrastructure/database/migrations/002-batch.ts',
 'mobile/src/core/infrastructure/files/PrivateImageFiles.ts','mobile/src/features/library/domain/subjects.ts',
 'mobile/src/core/text/searchQuery.ts','mobile/src/core/text/foldText.ts',
 'mobile/src/features/search/domain/SearchCriteria.ts','mobile/src/features/search/presentation/useSearchModel.ts',
 'mobile/src/features/search/presentation/SearchScreen.tsx','mobile/src/features/capture/domain/BatchImport.ts',
 'mobile/src/features/capture/data/ExpoCaptureMedia.ts','mobile/src/features/capture/presentation/CameraPanel.tsx',
 'mobile/src/features/settings/presentation/SettingsScreen.tsx','mobile/src/features/settings/presentation/InstructionsScreen.tsx',
 'mobile/src/features/remote-catalog/data/HttpCatalogSource.ts','mobile/src/features/remote-catalog/module.ts',
 'mobile/src/core/contracts/telemetry.ts','mobile/src/core/infrastructure/monitoring/privateLogTransport.ts',
 'mobile/src/core/infrastructure/monitoring/validateTelemetryEvent.ts',
 'backend/src/app.ts','backend/src/routes/index.ts','backend/src/services/search.service.ts',
 'backend/src/services/subject.service.ts','backend/src/services/slide.service.ts',
 'backend/src/models/Subject.model.ts','backend/src/models/Slide.model.ts','backend/src/models/Keyword.model.ts',
 'backend/src/middlewares/requireApiKey.ts','backend/src/middlewares/validate.ts','backend/src/middlewares/errorHandler.ts',
 'mobile/scripts/build-integrated.mjs','mobile/scripts/build-candidate.mjs']
all_paths=git('ls-tree','-r','--name-only',REF).decode().splitlines()
code_paths=[p for p in code_paths if p in all_paths]
ledger=[]
for p in code_paths:
    b=blob(p); s=b.decode('utf-8-sig')
    names=re.findall(r'(?:export\s+)?(?:async\s+)?(?:class|function|interface|type)\s+([A-Za-z_$][\w$]*)',s)
    ledger.append(dict(path=p,commit=REF,sha256=sha(b),lines=len(s.splitlines()),symbols=names[:22]))
write('Evidence/inspected-code.json',json.dumps(ledger,indent=2))
add('EVD-CODE-01','Evidence/inspected-code.json','Git blobs @ '+REF,'2; 3; 5; 6','Configuration evidence','Hashed source/symbol ledger; summaries below supply portable content',category='evidence')
history=git('log','-35','--format=%H|%ad|%an|%s','--date=iso-strict',REF).decode('utf-8')
write('Evidence/git-history.txt',history)
add('EVD-GIT-01','Evidence/git-history.txt','Local cached origin/main history','4.2–4.4','Configuration evidence','Local history only; no live GitHub query',category='evidence')

generated('SRC-STATE-01','Documents/Project_Management/repository-state.md','All',f'''
# Repository snapshot and source authority

Inspected 2026-12-24 (Asia/Saigon). This is report preparation, not a new app verification run.

| Context | Exact identity | Interpretation |
|---|---|---|
| Current checkout | branch `report`, `{HEAD}` | Report skeleton based on M4; app files in this working tree are older. |
| Latest locally available integration snapshot | cached `origin/main`, `{REF}` | Primary implementation source; includes M5, M6, M7, v10 and root AI statement. Not a live remote freshness claim. |
| v10 feature | `95fa1a3`, merge `56ede6a` / PR #23 | Branding/Settings source is present; older text saying awaiting push is superseded by local ancestry. |
| Latest merge | `7f0fdf2`, PR #24 | Root AI disclosure integrated. |

M4 merged in PR #19 (`de2b7a2`); M5 PR #20 (`2496c80`); M6 PR #21 (`4c3fb76`); M7 PR #22 (`b1b9fba`). Original plan IDs PR-15/17/18/19–21 are feature scope IDs, **not GitHub PR numbers**. Git author identities and merge titles establish commit attribution, not independently audited individual effort.

Use the current implementation references before normative specifications and checkpoint narratives. `mobile/AGENTS.md` and old plan statements about Placeholder ownership are workflow/history, not the current engine binding. The current snapshot binds ML Kit, has Catalog, session consent, four tabs and v10 Settings. Earlier M4 build/screenshot in this checkout is historical only.

Sources were extracted with `git show` without checkout, fetch, merge, builds, installs or source edits. External URLs are recorded from documentation and were not requested live. Snapshot links in exact original copies retain original repository-relative destinations; use `Source_Index.md` for portable navigation instead of following those legacy links.

Evidence strength: code/config inspected; historical results reported in checkpoint documents; emulator results attributed to the original agent session; Redmi v10 results explicitly owner-reported. Raw private audit exports, current CI status, independent study and publication assets have not been independently verified here.
''',origin='Local Git refs/history; current checkout; current source blobs')

generated('SRC-ARCH-03','Documents/Architecture/implemented-system.md','2.1–2.3; 2.10','''
# Implemented system and boundaries

Primary snapshot: cached origin/main (exact commit in repository-state). Historical architecture specification is normative; this note describes code.

- Android-only Expo 58.1.3 / React Native 0.88.2 / React 19.3 / TypeScript; native modules require a native build, not Expo Go. Package ranges are in CFG-01, not proof every installed patch equals the range floor.
- Expo Router files under `mobile/app/` are thin routes. Features: capture, library, OCR, search, remote-catalog, settings. Shared UI uses React Native StyleSheet, Inter fonts, theme tokens, gesture/reanimated zoom. No installed Zustand, Redux, Room, Firebase Analytics or Detox is evidenced by the manifest. Earlier root/design proposals listing them are historical.
- Presentation uses injected Domain-facing contracts; pure Domain owns rules; Data implements SQLite/files/HTTP/native ports. `check-architecture.mjs` enforces prohibited directions and cycles. Manual factories compose dependencies; no global service locator.
- `createApplication(telemetry)` opens one database/WriteCoordinator, private image service, Library, real ML Kit, Capture, Search and Catalog graph. Startup does not await Catalog network or require diagnostics.
- `applicationDisposer` orders lifecycle unsubscribe → worker stop → engine dispose → capture dispose → garbage collection → writer idle → DB close. This protects in-flight native reads and file leases.
- Main product data lives on-device. Backend is a public sample-subject Catalog only in the app. Sentry manual logs are optional session consent; they are separate from product data and backend APIs.

Original paths: `mobile/src/bootstrap/{createApplication,disposeApplication,ApplicationRuntime,AppBindings}.ts[x]`, feature `module.ts`/public `index.ts`, `mobile/app/(tabs)/_layout.tsx`, `mobile/scripts/check-architecture.mjs`. See EVD-CODE-01 for hashes/symbols; SRC-MOB-02–04 for flows and SRC-BE-03/SRC-MON-03 for remote boundaries. Missing: up-to-date approved architecture diagram image. A later writer may render a clearly labelled code-derived diagram from these boundaries; never label it an original design export.
''')

generated('SRC-MOB-02','Documents/Mobile/storage-state-and-search.md','2.5–2.6; 2.9; 3.4','''
# Local data, state and Search

Sources: `migrations/001-library.ts`, `002-batch.ts`, `WriteCoordinator.ts`, `PrivateImageFiles.ts`, Library `SaveDocument`, `SqliteLibrary`, `SqliteOcrWork`, `SqliteDocumentManagement`, `SqliteSubjectImporter`; Search `useSearchModel`, `SearchCriteria`, `searchQuery`, `foldText`. These are code facts at the indexed integration snapshot.

SQLite schema v1 includes subjects, documents, ocr_records, search_projection, external-content FTS5 document_search with insert/update/delete triggers, save_receipts, file_gc and catalog_origins. V2 adds singleton capture_batch with a durable manifest. Image bytes remain in app-private files, referenced by validated opaque keys; URIs are resolved behind reader leases.

Save validates input, promotes an owned draft and commits metadata/OCR-pending/search projection/receipt through the shared protocol. Receipt replay prevents duplicate documents on retries or uncertain acknowledgements. File/DB work cannot be one filesystem transaction; durable receipts, reconciliation and deferred GC handle failures. Writes are serialized; revision/CAS guards reject stale metadata and OCR results. Delete queues GC; an active reader prevents premature deletion. Subject deletion sets document association to null; it does not delete local documents. Backend subject deletion is different (cascade).

Title accepts 1–200 Unicode codepoints. Subject names accept 1–120, NFC and collapsed whitespace; identity ignores case and retains accents. Browse date uses capturedAt, otherwise createdAt. Subject counts come from local assignments, not imported server counts.

State uses React hooks/ref state and feature objects with explicit subscriptions. `useSearchModel` separates draft/applied criteria, suppresses stale async responses and retains loaded pages across refresh. Search runs on keyboard submission or explicit filter intent; it is not real-time as-you-type. The Clear button checks applied.query, explaining UF-02. Filter sheet drafts reset/cancel; returning from Preview retains query/scope.

Search is local SQLite FTS5 over title plus committed OCR text. foldText normalizes case/diacritics; queryTerms permits at most ten literal word/number terms; matchExpression quotes token-prefix terms and ANDs them. Punctuation/operators cannot inject FTS syntax; punctuation-only input browses and is not a search-intent metric. Scope supports global, subject and Uncategorized; date bounds use local calendar-day arithmetic and an exclusive next-day upper bound; sort/pagination is deterministic newest/oldest with cursors. Snippets are constructed from returned content. Search over OCR text depends on the actual recognized result, so OCR mistakes must not be recast as search defects.

No account, cloud document synchronization or server OCR participates in local Save/Search. Offline capability does not prove hardware/quality or latency targets; use the exact device records in SRC-TEST-06.
''')

generated('SRC-MOB-03','Documents/Mobile/ocr-integration.md','2.7; 5.5; 6.6','''
# OCR contract, real integration and evidence limits

Current origin/main code: `createApplication.ts` calls `createMlKitOcrModule(files)` via `features/ocr/module.ts`. That module exports the real factory and worker. Placeholder moved to `placeholder-module.ts`; Fake is isolated under test-support. The current integrated app is **not** the M4 Placeholder build.

`OcrEngine.recognize({image: StoredImageRef, script:'latin'}, control)` returns a Result containing text or Unavailable/UnsupportedInput/RecognitionFailed; descriptor identifies engine/version. `GoogleMlKitOcrEngine` lazily requires ScannerOcr, validates app-owned stored image and 16,000,000-pixel bound, allows one active request, holds an image lease until native settlement, respects cooperative cancellation and idempotent disposal. Native `ScannerOcrModule.kt` uses bundled `com.google.mlkit:text-recognition:16.0.1`, app-private file restrictions and background processing; recognizer resources are closed. This is on-device recognition, not a backend upload. Latin-model availability does not establish high-quality Vietnamese diacritics.

`ProcessOcr` and `ForegroundOcrRunner` claim pending work, pause new claims when backgrounded, settle completed/no_text/failed, use owner/attempt/image revision guards, recover interrupted claims on restart and expose explicit Retry. Persisted states are pending, processing, completed, no_text and failed. A blank real result is no_text; an unavailable Placeholder cannot fabricate a successful result. Work notifications wake an idle worker; bounded recovery avoids runaway loops.

Historical benchmark: corrected API34 isolated real-engine run processed 110, scored 109, excluded one blank reference, zero exact; mean CER 0.448, mean WER 0.607, keyword recall 0.593; median 6,386 ms, p95 25,083 ms under concurrent host workload. Earlier 0.444/0.601 figures use superseded scoring. These are checkpoint-reported, not recomputed, not representative user-study metrics, and do not establish the ordinary-text 80% acceptance target. Raw corpus/labels/run exports are not available inside this report bundle.

Evidence-based fix: Redmi camera initially produced 4640×3472 images (>16M) and OCR rejected them. CameraPanel now selects the largest device-supported size within the bound; it does not weaken the engine guard or rewrite stored masters. Recorded v8 bright/low-light flash tests passed; v9/v10 records retain the real KỸ→KÝ recognition error. Technical regression/owner-reported v10 checks and >=5 external-user evaluation remain distinct.

Sources: SRC-PM-02 (corrected benchmark), SRC-REL-02, SRC-MON-02, SRC-REL-01, EVD-CODE-01. Missing: independently inspectable raw benchmark and timing/resource evidence for general quality claims. Do not reuse historical Fake text as real OCR evidence.
''')

generated('SRC-MOB-04','Documents/Mobile/flows-and-ui.md','3; 7','''
# Implemented flows and UI inventory

Code references: Expo Router `app/(tabs)`, `CaptureScreen`, `CameraPanel`, `BatchScreen`, `BatchImport`, `DocumentPreviewScreen`, `DocumentZoom`, Library/Subjects/Search screens, remote-catalog `CatalogScreen`, SettingsScreen and InstructionsScreen.

| Flow | Implemented behavior | Boundaries / report cautions |
|---|---|---|
| Library/Subjects | Four tabs: Library, Subjects, Search, Settings. Local subject create/rename/delete and counts; Uncategorized retained. | Historical M1/PR08 images show older three-tab UI. |
| Capture | Gallery or camera permission flow, review, crop/rotate, metadata, shared Save, correct private-image Preview. | Gallery does not require camera access. Continuous camera Save-and-capture-next is not implemented. |
| Batch | Ordered Gallery multi-select (up to20); review reorder/remove; numbered per-item titles/IDs frozen at confirm; persistent manifest; shared per-item Save/receipt/OCR; partial retry/cancel/restart and Subject context. | Gallery batch is not continuous camera capture. Test used four selected photos, not proof of the maximum on every picker/device. |
| Search | Submit query, literal AND/prefix, scope/date/sort and retained back-navigation context. | UF-02 real-time/clear-while-typing request remains outstanding. |
| Preview/manage | Same-image zoom/pan, OCR expansion/Copy, title/subject edit, delete confirmation, guarded GC. | no_text/failed are distinct; editing metadata does not repair OCR content. |
| Catalog | Subjects → Import sample subjects → explicit selection → idempotent local import. Error/timeout/offline/empty/retry states. | Network optional; does not sync documents. |
| Settings v10 | Logo; Privacy & diagnostics; Instructions; Notion and Google Docs switches show future-phase alert and remain false. | No Notion/Docs request, export, auth or sync; switches are nonfunctional previews. |

Loading, empty, validation, recoverable error, busy and cancellation states are in individual screen/model contracts; failures retain saved data where applicable. Large-text checks are recorded for specific Android runs, not universal accessibility certification. No Assignment2 Figma/export baseline is present; design/README is a scaffold and cannot prove implemented screen equivalence.

For images use Images/Inventory.md. Latest v10 actual screenshots are missing here; current logo is an asset, not a screen capture. Historical screenshots are suitable only with version/engine/verification captions.
''')

generated('SRC-BE-03','Documents/Backend/implemented-api-and-catalog.md','2.4; 2.9; 5.7','''
# Backend implementation and actual mobile use

`backend/src/app.ts` composes Express4, Helmet, CORS, 2MB JSON parsing, urlencoded input, conditional Morgan, Swagger UI and raw OpenAPI, API routes, notFound and safe error handling. package.json pins Node22.x; Mongoose9 models use MongoDB. Routes validate inputs with Zod. Subject, Slide and Keyword models store server metadata/OCR text; backend contains no on-device OCR adapter or document synchronization protocol.

| Routes | Operations |
|---|---|
| /api/health | GET health and DB state |
| /api/subjects | GET list, POST create |
| /api/subjects/:id | GET, PUT, DELETE |
| /api/slides | GET list, POST create |
| /api/slides/:id | GET, PUT, DELETE |
| /api/search | GET title/OCR/keyword search |
| /api/subjects/:id/keywords | GET, POST |
| /api/keywords/:id | DELETE |
| /api/stats | GET counts/estimated index size |

16 operations across9 paths, plus /, /api-docs, /api-docs.json. Writes use requireApiKey when server API_KEY is set; when unset the write endpoints are open. Reads are public. This is not per-user authentication or authorization. Server Subject deletion cascades dependent slide/keyword records, unlike local unlink behavior. Search service builds escaped case-insensitive regex terms joined with AND over title/ocrText/keywords; normalized text also supports snippet/matchedKeyword handling. Do not describe it as the mobile FTS engine or assert server accent-folded candidate filtering without a specific test. The <1s comment is an intention, not a measured latency guarantee.

Mobile uses only public HTTPS GET /api/subjects through HttpCatalogSource. Envelope: {success:true,data:[...]}; max100 validated unique ObjectId origins, response string cap256000 code units after body read, 15s deadline/abort, no cookies/redirects. Validation rejects invalid names/codes/colors/descriptions and duplicate origins. Catalog factory wraps Library's SqliteSubjectImporter: shared write coordinator, transaction, catalog_origins mapping, UUID local identities, NFC/case duplicate linking, preservation of local edits and counts, uncertain-commit reconciliation. It sends no photos/OCR/query/local content. No backend CRUD sync is connected to app documents.

Deployment configuration: backend/render.yaml, Node web service, Singapore/free plan, backend root, npm ci --include=dev && npm run build, npm start, /api/health, autoDeploy. GitHub backend workflow typechecks/builds/tests before an optional deploy hook; keepalive uses configured health URL. Configuration is not deployment uptime proof. Historical M5 real GET returned HTTP200/four subjects; no live backend request was made for report preparation. Current availability, dashboard deployment revision and external API uptime evidence remain TODO.

Portable detail: SRC-BE-01/02 and SRC-TEST-01; CFG-02/07. Never put real API keys, Mongo credentials or deployment hooks into report materials.
''')

generated('SRC-MON-03','Documents/Monitoring/implemented-monitoring-and-results.md','2.9; 6.4–6.5','''
# Monitoring implementation, recorded observations and limits

Current integrated app uses `ConsentMonitoring`, `integratedMonitoringTarget`, `createEntryMonitoring`, `monitoring.ts`, `privateLogTransport`, validateTelemetryEvent and feature observers. Explicit session consent is default Off each process; allow/refuse/withdraw is in Privacy, reached from Settings in v10. Withdrawal gates new delivery and aborts requests. Fake/automated contexts cannot initialize real collection. Target/release/environment gates are checked in addition to DSN; a configured SDK does not imply unconditional monitoring.

Approved9 event names: document.saved, document.save_failed, ocr.started, ocr.completed, ocr.failed, ocr.retried, search.performed, catalog.import_completed, catalog.import_failed. Attributes are bounded enums/numeric duration/count/source/scope/engine/error fields. Save emits after commit, Search only accepted user intent rather than rerender/browse/stale refresh, Catalog completion only counts newly created local subjects. Application observers isolate telemetry failure from product outcomes.

JS-only manual log transport rebuilds final envelopes after SDK enrichment. It excludes raw images, recognized text, titles, queries, user/document IDs, private URIs, arbitrary exceptions and device/user context; permits bounded technical metadata, environment/release/SDK and an uncorrelated fixed trace sentinel; infer_ip/user_agent never. Native crash/replay/profiling/sessions/automatic console and persistent offline queues are not accepted by this usage transport. Application backend may independently log request URLs through Morgan; do not extend the app telemetry privacy claim to all server logging.

Recorded physical audit7 (2026-12-22, separate signed integrated build, real ML Kit): default-off attempted0; opt-in yielded2 online envelopes containing3 logs (ocr.started, ocr.failed, search.performed), HTTP200 and exact message/timestamp reconciliation with dashboard export. One offline attempted log dropped; withdrawal prevented further sends. flush=true alone is not a received count. This is a small technical diagnostic audit, not user engagement or product-wide reliability rates.

The checkpoint says private raw JSONL/dashboard exports are in Information/m7-audit and must not enter Git. They were not copied. The report bundle contains the checkpoint narrative, not those raw exports or dashboard screenshots. Request a privacy-reviewed aggregate/screenshot if a report figure is needed. M5 audit and early fail-closed Noop statements are historical; later integrated consent/audit supersedes them. V10 document explicitly says it has no evidence of logs received from participants who downloaded v9. Do not extrapolate audit7 receipt to v10 participants.

Metric denominators: attempted vs server-received vs dropped must be separate; offline/consent-off operations are absent from server counts. A benchmark corpus, internal synthetic flows, owner checklist and external participant activity must not be pooled. No crash-free rate, DAU, conversion, success percentage or latency distribution for real users is supported. Missing: anonymized study metrics, deployment-specific aggregate query export, retention/account revalidation where required and exact v10 monitoring receipt if claiming it.

Primary original records: SRC-MON-02, SRC-TEST-03, SRC-REL-01. Original paths are listed in EVD-CODE-01; no secret/DSN values reproduced here.
''')

generated('SRC-TEST-06','Documents/Testing/evidence-summary.md','5; 6.7; 7.4','''
# Testing evidence register — reported vs newly executed

No application test suite, native build, install, device study or remote CI was executed during this documentation task. This bundle preserves existing records; historical pass counts describe their checkpoints, not a fresh test at the report branch.

| Checkpoint | Recorded evidence | Limit |
|---|---|---|
| M4,2026-12-18 | 296/35 suites; typecheck/lint/architecture107/production; API34 actual picker4→remove1→save1→StorageFull→restart→retry2 | .test host, real SQLite/files, Fake OCR; historical. |
| M5 | Catalog GET200/four subjects, import/offline/retry and bounded telemetry/wire audit records | Distinguish .test/fake from real Sentry audit profile; later consent supersedes initial Noop. |
| M6 | Candidate Placeholder/Noop API33/API34, Redmi capture and Search/resource checks | Candidate is pre-integration; cannot establish real OCR acceptance. |
| M7 audit7/v8/v9 | Real engine;3 Sentry logs reconciled, offline drop; >16M camera fix; API33/API34 clean+upgrade of same v9 SHA | Audit versions differ from final v10; original exports not bundled. |
| v9 final source gate | 387 tests/51 suites | Superseded count; historical. |
| v10 source gate | 393 tests/52 suites, typecheck/lint/production, architecture131 | Checkpoint-reported. 391 in feedback note precedes2 build guard tests. |
| v10 emulator | Same APK SHA; clean and v9→v10 upgrade on API33 and API34; offline OCR/Search/Preview/Back/force-stop/Settings | Raw install JSON/screenshots in .verification/v10 are not present in this bundle. |
| v10 Redmi | Owner Công reports entire checklist passed on Redmi Note11T Pro+, Android14, including icon/Settings/font | Owner-reported, not independent study or agent-observed raw run. Earlier timing-sensitive in-flight delete remained open at v9; request explicit case record before strong claims. |

Test implementation: mobile Jest/jest-expo + RNTL unit, presentation, integration suites. SQLite host tests use NodeSqlDatabase; filesystem/engine/HTTP doubles are explicitly isolated from native evidence. Guard suites test architecture, production Fake isolation, privacy and native build ownership/provenance. Backend Jest/ts-jest + Supertest + mongodb-memory-server includes unit text, API and Swagger contract suites; serial worker setup isolates collections. Backend configured coverage thresholds: branches50/functions60/lines70/statements70 percent. Thresholds are configuration, not actual achieved coverage; no current coverage report is bundled.

Testing policies/scenarios are SRC-TEST-02/05 and SRC-UX-04; records are SRC-PM-02, SRC-TEST-03/04, SRC-MON-02 and SRC-REL-01. No automated Detox E2E or broad device matrix is evidenced. Hardware flash, actual timing races, quality targets and >=5 non-team participants require their own records. Historical failure→fix examples: Windows CMake path254 staging, native clipboard absent in old APK, Search idle-worker notification and page refresh, benchmark blank-reference scoring, >16M camera output.
''')

generated('SRC-CI-01','Documents/CI_CD/implemented-pipelines.md','5.6','''
# CI/CD configuration reference

Exact YAML copies: CFG-05 Android and CFG-06 backend. This note records configured behavior, not remote run success. No GitHub CLI/API/CI polling was used.

Android workflow: relevant mobile pull requests to main or manual dispatch; docs/Markdown/text excluded; read-only contents; cancel-in-progress concurrency; Ubuntu24.04/Node22/JDK17. npm ci → typecheck → lint → pinned Expo Doctor → test:ci → Android37 platform/build-tools → Expo prebuild when no tracked Android project → validated Gradle wrapper/cache → standalone release APK → minSdk<=33 and apksigner metadata/signature verification → summary. Generated verification release uses debug signing; workflow does not establish custodian release signing, actual API33 runtime or APK distribution. Sentry DSN/token values are blank and uploads disabled. No APK upload is configured. main-app compilation differs from isolated .test verification host.

Backend workflow: backend source push to main, PR, manual and ten-minute schedule; Node from .node-version; npm ci --include=dev, typecheck, build, coverage tests; coverage artifact7days. Deploy after tests on main push only and only if deploy hook configured. Scheduled keepalive invokes configured health URL; missing secrets warn/skip. Render autoDeploy may also act independently. Secret names in YAML are placeholders, never secret values.

Remote CI status, exact tested merge/ref, failure logs and publication-time run links are missing. Local history contains merged PR titles; merge is not proof CI was green. Independent human review must be described only from actual disclosure/review evidence.
''')

generated('SRC-REL-03','Documents/Release/artifact-and-distribution.md','5.8–5.10; Appendix A','''
# Release identity and distribution evidence

Latest recorded v10: version1.0.0/code10, com.smartstudyscanner.mobile, standalone/nondebuggable, ARM64+x86_64,100616417bytes. APK SHA256: 57b297a65d1b425e996b020843c83ecdbee31849114d55f79c3f31d2b90c6025. Public certificate SHA256: 5ec5c6ad17d3f19cb90e514a9b762f46ddc70aa3d46baabb4254cc5d450eb924. This is a public fingerprint, never a signing secret. No APK/keystore/password copied.

Documented release: https://github.com/L02-BaKoTuDu/smart-study-scanner/releases/tag/v1.0.0-build.10
Documented APK: https://github.com/L02-BaKoTuDu/smart-study-scanner/releases/download/v1.0.0-build.10/Smart-Study-Scanner-1.0.0-10.apk
Public backend/documentation URLs: https://smart-study-scanner.onrender.com/api/health , /api/subjects , /api-docs and /api-docs.json on that origin.

These URLs were collected from current root README and v10 record, not downloaded or checked live. The v10 checkpoint says the release tag initially pointed at the M7 base because v10 source awaited approval. Local merge ancestry now proves v10 source integration in PR23, but does **not** establish that the release tag moved or that the asset has been independently compared with that source. Keep artifact SHA, source commit and tag target separate; obtain a publication-time provenance confirmation.

Historical M4 .cache build log records BUILD SUCCESSFUL,684 tasks,20m22s; normal placeholder x86_64 app ran on Medium_Phone. It is not v10 evidence; only selected build-summary text and one labelled historical screenshot were collected. Current v10 four-case emulator and owner Redmi evidence is in SRC-REL-01; actual raw files not bundled.

Setup/build details: SRC-MOB-01 and SRC-REL-02 describe native integrated-build/provenance/signing helpers; CFG-03/04 preserve Expo identity/EAS profiles. EAS profile existence is not proof EAS was used. App config default metadata may differ from explicit release build overrides; prefer validated artifact identity for v10 claims.

Missing distribution materials: final A0 poster PDF, actual landing-page implementation/deployment and final course report links. design/ and landing-page/ in the inspected tree contain README scaffolds, not the projected app/site assets. Official release availability, latest tag target and final submission package require human/live confirmation; no claim of their current online status is made.
''')

generated('SRC-UX-05','Usability Survey/feedback-traceability.md','6.2–6.7; 7','''
# Feedback synthesis and improvement traceability

Raw source: survey.md, preserved byte-for-byte. Four records UF-01–04 are qualitative feedback, not four known participants. No consent, recruitment record, timestamped task logs, questionnaire responses or satisfaction scores accompany them. Positive themes PF-01 local usefulness, PF-02 compact Capture/Save and PF-03 offline Search are reported perceptions, not measured outcomes. The separate participant protocol is a blank preparation document.

| Feedback → backlog | Proposed priority | Current source/evidence | Status and verification |
|---|---|---|---|
| UF-01 → IMP-01 continuous camera | High | CaptureScreen ends each single-image save; Gallery batch exists separately | Not implemented; no repeat-camera retest. |
| UF-02 → IMP-02 real-time/explicit Search; IMP-03 clear while typing | High | SearchScreen onSubmitEditing=model.apply; clear condition applied.query | Still present; not fixed by v10 Settings tests. Need decision/implementation/retest. |
| UF-03 → IMP-07 cloud sync; IMP-08 Notion/Docs export | Low/future | No auth/sync/export product protocol; Settings switches are fixed false | Deferred; placeholder switches do not count as export. |
| UF-04 → IMP-04 logo | Medium | Brand PNG/Expo adaptive icon; v10 validation | Implemented. Source+automated checks+recorded emulator and owner-reported Redmi; no external-user outcome study. |
| UF-04 → IMP-05 Settings | Medium | SettingsScreen/fourth Router tab; Privacy moved | Implemented; v10 record and tests. |
| UF-04 → IMP-06 user guide | Medium | InstructionsScreen covers capture/batch/OCR/search/local limitations | Implemented; v10 record and tests. |

Additional engineering improvement (not linked to invented survey feedback): audit7 camera >16M unsupported_image → bounded supported picture size → v8 actual physical retest. See SRC-MON-02 and SRC-MOB-03. Keep it separate from usability changes.

Priorities above are proposals from the feedback, not team-approved rankings or statistically derived impact. Recommended next work: resolve high-friction UF01/02; conduct the >=5 external-user study with artifact/device/consent and task outcomes; evaluate implemented branding/help before claiming satisfaction gains. Existing changes do not establish a before/after quantitative improvement.

Evaluation limits: unknown participants, selection bias unknown, no control/baseline/tasks, no numeric denominators, qualitative summaries may not preserve verbatim statements. Do not backfill user identities, completion rates, SUS or causal claims. Privacy-reviewed anonymized raw records should be supplied by the team, with contact/consent details retained privately.
''',origin='Preserved survey; current Settings/Search/Capture code; post-m7-feedback and v10 validation',kind='User feedback',status='Qualitative source mapped to code; no participant study')

generated('SRC-PM-04','Documents/Project_Management/contributions-and-process.md','4; 8.3','''
# Process and contribution evidence

Git evidence is local cached origin/main ancestry in EVD-GIT-01. Feature commits and merge PR titles corroborate implementation sequence; no live PR conversations, approvals, board exports or CI runs were read. Do not equate a commit author/merge operator with exclusive authorship. Historical local Design→Coding→Test→Verify→Review→Merge policy and later owner-authorized GitHub delivery are distinct stages, not a permanent ban retroactively disproving merged PRs.

Root AI statement (SRC-AI-01) declares mobile architecture/code L3 with Codex/Claude Code; backend/API L2 with Claude Code; tests/scripts L3, device guidance L1; edited README L2, draft documentation/logo L3. It reports student decisions on MVP/contracts/review; Nguyên delivered initial app; Công handled backend/Swagger/integration, Sentry setup, custodian/release signing and v10 Redmi self-test. These are team declarations, not independently verified effort percentages. Initial root README roster (on report branch) lists Nguyễn Thành Công, Lữ Quốc Pháp, Nguyễn Lê Nguyên, Đặng Thành Duy Đan, Trần Trọng Nghĩa. Confirm roster/student IDs individually: report/main.tex repeats one ID for several members and must not be used as an authoritative ID list.

post-m7-feedback records17 draft project cards (9Done/1In review/5Ready/2Backlog at that checkpoint), not a live board state. Team responsibilities for report/poster/landing and final assignment participation need member-approved evidence. Git IDs and scope mappings distinguish original PR plan IDs from actual GitHub numbers. Chapter4 owns process/roles; Chapter8 owns AI disclosure/verification, avoiding duplicated narratives.

No student implementation percentage, independent review, >=5 study completion or official marking-policy compliance is inferred. Missing: confirmed member-by-member contributions and review attestations, current Project snapshot, accessible PR review/run records, verified IDs and official AI/assignment policy. AI statement is preserved with its original claims and limitations; writers must attribute it as disclosure rather than self-certifying independent authorship.
''')

generated('SRC-AI-04','Documents/AI_Assistance/report-preparation-disclosure.md','8; Appendix H','''
# This report-preparation session

Tool: OpenAI Codex,2026-12-24. Scope: source inspection/local Git snapshot extraction, copied documentation/evidence inventory, implementation-derived reference notes, feedback traceability, assignment-source gap checklist, master writing plan and document validation under report/Plan. Predominantly AI-generated preparation (L3 for these new reference/plan materials); no final report written, no new product code, no application/CI changes or builds.

The task owner still needs to review technical accuracy, verify missing primary evidence, write/edit the assessed final report and provide truthful student contribution statements. This session does not certify independent student review, course-policy compliance or that any historical application test was rerun. Do not silently reuse these AI drafts as independently student-authored prose. Existing root/mobile disclosures and user inputs remain unchanged.
''',origin='Actual work in this preparation session',kind='Original documentation',status='AI-generated preparation; human review pending')

generated('SRC-ASG-01','Assignment/requirements-and-gaps.md','All','''
# Assignment3 source availability and provisional checklist

**Official assignment sheet is missing in the inspected repository tree.** No Assignment3 PDF/DOCX/official rubric was located. Task.md and Sections.md are owner instructions for preparation/outline, not the official brief. Mobile HANDOFF/participant protocol are secondary team interpretations. The >=5 non-team participant expectation is recorded there; obtain the official sheet to confirm it, the deadline and any weighting/AI rules. No invented rubric points or marks.

| Requirement / provisional deliverable | Source basis | Report/evidence mapping | State |
|---|---|---|---|
| Official requirements, marking criteria, deadline, AI policy | Missing primary; SRC-TASK-01; SRC-PM-03 | All; front matter/8 | BLOCKED primary validation |
| Runnable Android API33+ APK/setup/identity | SRC-PROD-01; SRC-REL-01/03 | 5.4,5.8; Appendix A | Recorded v10 artifact/QA; live link/provenance confirmation needed |
| Implemented MVP/architecture vs prior assignments | SRC-PROD-02/04; SRC-ARCH-03; SRC-MOB-02–04 | 1–3 | Current code summarized; Assignment2 design baseline absent |
| Backend web service/API and deployment | SRC-BE-01–03; CFG-07 | 2.4,5.7; Appendix B | Code/config available; current deploy proof absent |
| Testing and compatibility | SRC-TEST-06; SRC-REL-01 | 5.1–5.5; Appendix C | Historical documented results; raw v10 evidence missing |
| CI/CD | SRC-CI-01; CFG-05/06 | 5.6 | Config available; actual remote runs unverified |
| At least5 external participants and consent/task evidence | SRC-UX-02; SRC-PM-03 | 6.2–6.3; Appendices D/E | BLOCKED; four feedback records are not participant count |
| Interaction/reliability monitoring and analysis | SRC-MON-02/03 | 6.4–6.5; Appendix F | Small technical audit exists; real user aggregates missing |
| Evidence-backed improvement and retest | SRC-UX-05; SRC-REL-01; SRC-MON-02 | 7; Appendix G | Logo/Settings/help and camera fix; no external-user before/after study |
| Promotion: landing, A0 poster, distribution | SRC-REL-03; SRC-PM-03 | 5.9; Appendix A | APK URL recorded; poster/site unavailable here |
| Team contributions and GitHub/Project links | SRC-PM-04; EVD-GIT-01 | 4; Appendix A | Team declaration/history available; individual confirmation needed |
| AI Usage statement and code disclosure | SRC-AI-01–04 | 8; Appendix H | Existing disclosure; official policy and human confirmation needed |
| Final L02_BaKoTuDu_report.pdf and references | Task.md outline; secondary handoff | All | Not written in this task |

Official evaluation weighting and exact required submission naming/format remain TODO(ASG-PRIMARY). This mapping is provisional until the owner supplies the primary assignment. Writing supported technical sections may proceed without inventing those requirements.
''',origin='Repository source search; owner Task.md; secondary mobile documentation',kind='Original documentation',status='Official primary source missing; provisional checklist')

# Historical screenshots: exact bytes; separate from current v10 UI evidence.
images=[]
for p in sorted(x for x in all_paths if x.startswith('mobile/docs/evidence/') and x.endswith('.png')):
    name=Path(p).name
    normal='normal-' in name
    dest=('Images/Application/' if normal else 'Images/Testing/')+name
    idx=len(images)+1
    status='Historical M1 normal app; Placeholder' if normal else 'Historical verification screenshot; identify host/engine from checkpoint'
    add(f'IMG-{idx:02}',dest,f'{p} @ {REF[:12]}','3.3; 5.3','Visual evidence',status,blob(p),'image')
    images.append((f'IMG-{idx:02}',dest,p,status))
logo='mobile/assets/brand/app-logo.png'
dest='Images/Product_Showcase/app-logo-v10.png'
add(f'IMG-{len(images)+1:02}',dest,f'{logo} @ {REF[:12]}','3.1; 7.3; 8.1','Visual evidence','Current brand asset; AI-generated; not app screenshot',blob(logo),'image')
images.append((f'IMG-{len(images)+1:02}',dest,logo,'Current v10 brand asset, not a screen capture'))
if (ROOT/'.cache/m4-running.png').exists():
    p='.cache/m4-running.png';dest='Images/Application/m4-local-library.png'
    add(f'IMG-{len(images)+1:02}',dest,p+' (local build session)','3.3; 5.3','Visual evidence','Historical M4 normal Placeholder; shows preserved synthetic M1 docs', (ROOT/p).read_bytes(),'image')
    images.append((f'IMG-{len(images)+1:02}',dest,p,'Historical M4 normal Placeholder, not v10 UI'))
if (ROOT/'.cache/m4-build-emulator.log').exists():
    raw=(ROOT/'.cache/m4-build-emulator.log').read_bytes()
    # Only final summary; do not propagate machine paths or arbitrary full build logs.
    s=raw.decode('utf-8',errors='replace') if not raw.startswith(b'\xff\xfe') else raw.decode('utf-16')
    excerpt='\n'.join(line for line in s.splitlines() if re.search(r'BUILD SUCCESSFUL|actionable tasks:|> Task :app:assembleRelease',line))
    generated('EVD-BUILD-01','Evidence/m4-build-summary.md','5.8',f'# Historical M4 build excerpt\n\nSource .cache/m4-build-emulator.log SHA256 `{sha(raw)}`. Only summary lines retained. This is not v10 evidence.\n\n```text\n{excerpt}\n```',origin='.cache/m4-build-emulator.log',kind='Testing evidence',status='Existing log excerpt; no new build')
write('Images/Inventory.md','# Image inventory\n\nExact files copied; no fabricated diagrams/dashboard/modern UI. Historical verification screenshots are not proof of current v10 behavior. Most were not individually visually audited during this source collection; identify exact host/engine using the copied checkpoint before publishing.\n\n| Source ID | Local filename | Description / implementation status | Original source | Recommended section |\n|---|---|---|---|---|\n'+'\n'.join(f'| {sid} | [{Path(dest).name}]({link(dest.removeprefix("Images/"))}) | {note}; {Path(dest).stem.replace("-"," ")} | `{orig}` | 3.3 / 5.3; logo3.1/7.3 |' for sid,dest,orig,note in images)+'\n\nMissing: latest v10 Settings/Instructions/Camera/Batch/Search/Preview/Catalog screenshots; current architecture diagram; privacy-reviewed Sentry dashboard; CI/deployment screenshots; actual landing page/poster. Logo provenance is SRC-AI-03. Do not substitute PR03/PR04 isolated OCR screenshots for real normal-app v10 OCR. Historical m1-normal-camera-preview/m1-normal-gallery-preview use Placeholder.\n')
add('SRC-IMG-01','Images/Inventory.md','Collected repository assets and historical local screenshot','3; 5; 6','Visual evidence','Inventory; version/engine limitations explicit')

# Local reference bibliography: links are recorded, not accessed in this task.
generated('SRC-REF-01','Documents/Project_Management/links-and-reference-policy.md','References; Appendix A','''
# Link register and citation policy

Recorded from project sources; no live remote verification in this task:

- GitHub organization: https://github.com/L02-BaKoTuDu
- Repository: https://github.com/L02-BaKoTuDu/smart-study-scanner
- Project: https://github.com/orgs/L02-BaKoTuDu/projects/1
- Wiki: https://github.com/L02-BaKoTuDu/smart-study-scanner/wiki
- v10 release and APK: see SRC-REL-03.
- Backend endpoints: see SRC-BE-03/SRC-REL-03.
- Figma/Behance/landing/poster: TODO, no confirmed final URLs in collected material.

Technical references named by source documents include Expo, React Native, SQLite FTS5, Google ML Kit, Sentry SDK, Express, MongoDB/Mongoose, Render and GitHub Actions. A writer must consult and cite the exact official edition/version actually used before including external claims/quotes. These names are not fetched bibliography entries. Use implementation Source IDs for project-specific behavior and distinguish original source documents, configuration, reported results and fresh verification. Never cite a planned stack as actual implementation.
''',origin='Root/product/API documents',kind='External reference',status='Recorded URLs; not accessed or validated live')

# Plan generation follows below. Source index and manifest are emitted last.

# Each row has section-specific writing content and evidence gaps. Shared acceptance
# is expanded per subsection so a writer can pick up one subsection independently.
chapters = [
('1','PRODUCT OVERVIEW','1_overview.tex',[
 ('1.1','Product Introduction','Introduce the Android study-photo organizer, searchable OCR notes and local-first value.','SRC-PROD-01 SRC-MOB-04','Product flow figure; no current screen available','Latest product description/code summary','READY','None for a bounded introduction','2.1'),
 ('1.2','Problem Statement','Explain retrieval and lecture-photo organization problems; separate hypotheses from current evaluation.','SRC-PROD-02 SRC-PROD-03 SRC-UX-01','Problem/evidence table','Historical discovery and four qualitative records','READY','No representative prevalence or time-saving measurements','1.1'),
 ('1.3','Target Users','Describe student target group and study context; avoid treating feedback records as recruited participants.','SRC-PROD-02 SRC-PROD-03','Target-context table','Assignment1 discovery materials','READY','Demographic study evidence unavailable','1.2'),
 ('1.4','Value Proposition','Link offline capture, subject organization and text retrieval to supported needs; qualify OCR quality.','SRC-PROD-01 SRC-PROD-03 SRC-MOB-03','Value/feature/evidence table','Implemented flows plus qualitative positive themes','READY','No validated market or satisfaction uplift','1.2; 1.5'),
 ('1.5','Final MVP Scope','Classify implemented M0–M7/v10 features, known partial gates and future auth/sync/export; switches stay Off.','SRC-PROD-04 SRC-STATE-01 SRC-MOB-04 SRC-REL-01','Implemented/partial/future matrix','Current implementation and recorded v10 validation','READY','Official final acceptance/rubric needs ASG-PRIMARY','2; 5.10'),
 ('1.6','Changes from Assignment 1','Compare discovery/planned stack to current Expo/SQLite/manual-DI/Catalog scope; do not invent original submission contents.','SRC-PROD-02 SRC-PROD-04 SRC-ARCH-03','Before/current/source comparison','Historical discovery and scope specification','PARTIAL','Submitted Assignment1 report/baseline not available','1.5; 2.2'),
]),
('2','SYSTEM ARCHITECTURE AND IMPLEMENTATION','2_architecture.tex',[
 ('2.1','System Architecture Overview','Describe Android local core, optional Catalog backend and consented Sentry boundaries.','SRC-ARCH-03 SRC-BE-03 SRC-MON-03','Code-derived system diagram (to render); boundary table','Inspected graph/source hashes','READY','Architecture diagram image missing; generate later from cited facts','1.5'),
 ('2.2','Technology Stack','List manifest-compatible versions and actual components; exclude planned Room/Zustand/Firebase/Detox.','SRC-ARCH-03 CFG-01 CFG-02','Stack/version/purpose table','Exact package/config copies','READY','Installed patch versions beyond declared ranges not independently captured','2.1'),
 ('2.3','Mobile Application Architecture','Explain Presentation/Domain/Data, public contracts, factories/manual DI and disposal direction.','SRC-ARCH-03 SRC-ARCH-02 EVD-CODE-01','Module/layer diagram (to render)','Current graph and symbol/hash ledger','READY','No original approved architecture diagram export','2.1–2.2'),
 ('2.4','Backend Architecture and Web Services','Explain Express/Mongoose/routes/models, public read/optional key write, Catalog-only app integration.','SRC-BE-01 SRC-BE-02 SRC-BE-03','16-operation API and model table','Code-derived API, original contract and deploy config','READY','Do not claim live availability or full document sync','2.1; Appendix B'),
 ('2.5','Data Flow and State Management','Trace capture draft→receipt Save→OCR/CAS→FTS→Search→Preview; hooks/subscriptions vs applied search criteria.','SRC-MOB-02 SRC-MOB-03 SRC-MOB-04','Flow/state transition table','SQLite/schema/runner/model inspection','READY','No universal latency or correctness proof from static inspection','2.3; 2.6–2.7'),
 ('2.6','Local Storage and Offline-first Strategy','Explain FTS5 schema, v2 batch migration, image leases, write coordination, receipts/GC and optional network.','SRC-MOB-02 SRC-BE-03','Schema and transaction-boundary diagram (to render)','Inspected migrations/storage; recorded restart tests','READY','No cloud backup/sync; local data preservation is limited by uninstall/device loss','2.5'),
 ('2.7','OCR Engine Design and Integration','Describe actual ML Kit factory binding/contract/native lease limits and worker; distinguish Fake/Placeholder history.','SRC-MOB-03 SRC-REL-02 SRC-TEST-06','Engine/lifecycle state table','Current code plus corrected benchmark narrative','READY','Quality target unassessed; raw benchmark absent; explicitly report limitations','2.3; 2.6'),
 ('2.8','Mobile-Specific Considerations','Explain permissions, background pause/recovery, private files, <=16M camera sizes, font/ABI/API33/34 scope.','SRC-MOB-04 SRC-MOB-03 SRC-REL-01 SRC-MON-02','Device/permission/resource handling table','Code and version-specific emulator/owner physical records','READY','No iOS or broad hardware generalization; latest raw screen records missing','2.5–2.7; 5.4'),
 ('2.9','Security and Privacy','Describe private storage/backup policy, bounded input, no content telemetry, session consent, public Catalog and backend API-key limits.','SRC-MOB-02 SRC-BE-03 SRC-MON-03 CFG-03','Data/permission/remote-payload table','Config/code; small recorded final-wire audit','READY','Avoid claiming penetration/security certification or no logging anywhere','2.4; 6.4'),
 ('2.10','Technical Decisions and Architectural Trade-offs','Justify explicit ports/manual DI/offline source-of-truth, receipts/GC, FTS/foreground worker and bounded telemetry using decisions/evidence.','SRC-ARCH-02 SRC-ARCH-03 SRC-MOB-02 SRC-MON-03','Decision/trade-off/limitation table','Decision records and actual structures','READY','Do not invent team rationale beyond existing records','2.3–2.9'),
]),
('3','USER EXPERIENCE','3_UX.tex',[
 ('3.1','UI/UX Design Overview','Describe implemented tokens/four tabs/brand/help; attribute AI logo generation.','SRC-MOB-04 SRC-AI-03 SRC-REL-01 SRC-IMG-01','Current logo; UI principles table','Actual brand asset and inspected screen structure','PARTIAL','Assignment2 Figma/design exports and latest UI screenshots missing','1.3; 3.3'),
 ('3.2','Main User Flows','Walk Capture/Gallery/Review/Save, Batch, Subject, Search, Preview, Catalog, Settings/Privacy with failures.','SRC-MOB-04 SRC-MOB-02 SRC-BE-03','Flow diagram (to render); scenario table','Inspected screen and route behavior','READY','Figures can be generated from code; do not label historical UI as v10','2.5'),
 ('3.3','Implemented User Interfaces','Plan version-labelled captures of all current principal screens; separate historical screenshots and current brand asset.','SRC-MOB-04 SRC-IMG-01 SRC-REL-01','Current v10 screen plate required','Historical M1/PR screenshots, no v10 screen plate','PARTIAL','Fresh or owner-supplied v10 screenshots required','3.1–3.2'),
 ('3.4','Interaction and UI State Handling','Describe loading/empty/error/retry/cancel, stale query suppression, persistent batch and retained Search context.','SRC-MOB-02 SRC-MOB-04 SRC-TEST-06','State/recovery table','Code-derived interaction contracts and tests narratives','READY','No claim all devices/accessibility standards are fully validated','2.5; 3.2'),
 ('3.5','Changes from Assignment 2','Compare only supplied design baseline; separate post-M7 logo/Settings/help changes and unimplemented sync switches.','SRC-UX-03 SRC-UX-05 SRC-MOB-04','Design→implemented→feedback change table','Post-M7 change record/current code','PARTIAL','Actual Assignment2 prototype/report/exports unavailable','3.1; 7.3'),
]),
('4','DEVELOPMENT PROCESS AND TEAM CONTRIBUTIONS','4_development.tex',[
 ('4.1','Development Methodology','Describe actual staged feature workflow, local verification and later authorized Git delivery, without inventing sprint ceremonies.','SRC-PM-01 SRC-PM-02 SRC-PM-04','Workflow and milestone table','Workflow records/local merge ancestry','READY','No validated sprint velocity or meeting records','4.2'),
 ('4.2','Project Management','Map M0–M7 original PR scope IDs and actual merges; attribute17-card board record as historical.','SRC-PM-02 SRC-PM-04 EVD-GIT-01 SRC-STATE-01','Milestone/dependency/status table','Recorded board narrative and local Git history','PARTIAL','Current board snapshot, assignment ownership and exact live status missing','1.5; 4.3'),
 ('4.3','GitHub Collaboration and Development Workflow','Describe feature branches/merge commits and configured CI; do not equate merge titles with successful CI or approval records.','EVD-GIT-01 SRC-CI-01 SRC-PM-04','Feature commit→merge→original scope mapping','Local cached ancestry and YAML','PARTIAL','Live PR discussions/approval/run evidence not collected','4.1; 5.6'),
 ('4.4','Team Responsibilities and Individual Contributions','Use team declaration for named contributions, request confirmation for remaining roles/IDs; separate AI and Git identities.','SRC-PM-04 SRC-AI-01 EVD-GIT-01','Member/scope/evidence/confirmation matrix','Team AI disclosure and commit authors','PARTIAL','Confirmed individual work, IDs and review attestations missing','8.3; front matter'),
 ('4.5','Development Challenges and Solutions','Explain path-length/clipboard/work notifications/blank reference scoring and >16M camera fixes with evidence and limits.','SRC-TEST-06 SRC-MOB-03 SRC-MON-02 SRC-ARCH-02','Defect→cause→fix→check table','Recorded failure/fix histories','READY','Avoid unsupported claims of independent discovery or universal fixes','2.10; 7.3–7.4'),
]),
('5','TESTING, DEPLOYMENT AND RELEASE','5_testing_deploy.tex',[
 ('5.1','Testing Strategy','Explain layered/static/host/native/physical/privacy/build verification and which boundaries are mocked.','SRC-TEST-02 SRC-TEST-05 SRC-TEST-06','Layer/environment/test matrix','Policies/config/tests and checkpoint notes','READY','A policy checklist is not a pass record','2.3; 2.9'),
 ('5.2','Automated Testing','Describe Jest/RNTL/SQLite host/backend Supertest/Mongo and build/privacy guards; report393/52 as recorded v10.','SRC-TEST-06 CFG-08 CFG-09 SRC-REL-01','Suite type→scope→double table','Recorded source gate; exact test configs','READY','Raw v10 Jest and current backend coverage absent; thresholds are not achieved coverage','5.1'),
 ('5.3','Manual and End-to-End Testing','Describe actual picker/consent/Save/OCR/Search/Preview/restart flows; distinguish Fake host, real engine and owner self-test.','SRC-TEST-06 SRC-REL-01 SRC-UX-04 SRC-MON-02','Scenario/result/artifact/method table','Recorded device checkpoints and checklist','PARTIAL','Latest raw JSON/XML/screenshots; precise timing-sensitive delete record missing','5.1; Appendix C'),
 ('5.4','Mobile Compatibility Testing','Present API33/34 clean and upgrade same v10 SHA, ARM64/x86_64 and Redmi owner-reported checks with qualifiers.','SRC-REL-01 SRC-TEST-06','Four-case emulator + physical matrix','Version-specific v10 QA narrative','PARTIAL','Raw install records unavailable; no wider Android/iOS claim','5.3; 5.8'),
 ('5.5','Testing Results and Identified Defects','Report version-specific gates, real diacritic errors, camera fix and residual timing/quality/study limitations.','SRC-TEST-06 SRC-MOB-03 SRC-MON-02 SRC-REL-01','Defect/result/evidence table','Historical documented counts and known defects','READY','No fresh tests in prep; no fabricated coverage/quality target passes','5.2–5.4; 7.1'),
 ('5.6','CI/CD and Build Automation','Explain configured Android verification vs backend test/deploy/keepalive, secret guards and docs filters.','SRC-CI-01 CFG-05 CFG-06','Pipeline diagram (to render)','Exact YAML copies','PARTIAL','Remote run statuses/logs not collected','5.1; 4.3'),
 ('5.7','Backend Deployment','Describe Render manifest/runtime/start/build/health and historical public API GET; do not assert current uptime.','SRC-BE-01 SRC-BE-03 CFG-07','Deployment/config table','Render config and M5 GET record','PARTIAL','Current deployed revision/health/dashboard proof missing','2.4; 5.6'),
 ('5.8','Android Application Build and Release','Document native integrated build, provenance/signing safeguards and exact v10 identity/QA vs old M4 placeholder.','SRC-REL-01 SRC-REL-02 SRC-REL-03 CFG-03 CFG-04','APK metadata/SHA/cert table','Checkpoint-reported release checks and URL','PARTIAL','Live asset/tag/source provenance needs confirmation; no signing secrets','5.4; 5.6'),
 ('5.9','Product Distribution and Promotion','List documented release/APK/setup links; require actual landing/feedback access and A0 poster.','SRC-REL-03 SRC-REF-01 SRC-PROD-01','Deliverable/link/access-state table','Recorded GitHub APK URLs, current product README','PARTIAL','Landing/poster/Behance/Figma and live distribution check missing','Appendix A; 3.3'),
 ('5.10','Known Limitations','Summarize local-only data, deferred exports/continuous capture/Search UX, OCR quality and missing evidence without contradicting current ML Kit integration.','SRC-MOB-03 SRC-UX-05 SRC-TEST-06 SRC-REL-03','Limitation/impact/next-action table','Code and explicit checkpoint caveats','READY','Owner should confirm final acceptance status','1.5; 6.7; 7.5'),
]),
('6','PRODUCT EVALUATION','6_evaluation.tex',[
 ('6.1','Evaluation Objectives','Define usefulness/retrieval/usability/reliability objectives; separate planned metrics from collected evidence.','SRC-UX-02 SRC-UX-05 SRC-MON-03','Objective→metric→available-source table','Protocol, feedback and technical audit','READY','Official rubric requires primary confirmation','1.4; 6.7'),
 ('6.2','Usability Testing Methodology','State protocol as prepared, not executed; require recruitment>=5 non-team, consent, artifact/devices, tasks/assistance and measurement rules.','SRC-UX-02 SRC-UX-01 SRC-ASG-01','Recruitment/task/measurement table','Blank protocol and four qualitative summaries','PARTIAL','Actual participants/consent/dates/tasks/methodology records missing','6.1; Appendix D'),
 ('6.3','Usability Testing Results','Report four qualitative records/positive themes only; numeric completion/time/SUS/satisfaction remain explicitly unavailable.','SRC-UX-01 SRC-UX-05','Feedback theme table; quantitative results TODO','Four record summaries, not participant count','PARTIAL','>=5 external participant raw outcomes and questionnaire responses missing','6.2; Appendix E'),
 ('6.4','Application Monitoring','Describe optional session logs/events/privacy, consent and technical metrics definitions; no general analytics SDK claims.','SRC-MON-03 SRC-MON-02 SRC-TEST-03','Event/attribute/denominator table','Code-derived transport and small recorded physical audit','READY','Privacy-reviewed dashboard image missing; no participant received-log proof','2.9; 6.5'),
 ('6.5','Monitoring Results and Analysis','Analyze3 audit7 received logs/2envelopes and1offline drop with exact build/context; keep real-user reliability/performance metrics TODO.','SRC-MON-02 SRC-MON-03 SRC-REL-01','Audit attempt/receipt/drop table; no unsupported graphs','Technical reconciliation narrative only','PARTIAL','Private exports not copied; anonymized real-user aggregates and v10 receipt absent','6.4; Appendix F'),
 ('6.6','Overall Product Effectiveness','Synthesize supported qualitative benefits/technical capability and limits; no satisfaction or time-saving percentages.','SRC-UX-05 SRC-TEST-06 SRC-MOB-03 SRC-MON-03','Evidence strength/claim matrix','Qualitative feedback, recorded QA, benchmark caveats','PARTIAL','Representative usability and normal-text80% quality evidence missing','6.3; 6.5'),
 ('6.7','Evaluation Limitations','Explicitly discuss unknown sample, bias, absent denominators, device scope, audited internal traffic vs users and unavailable raw evidence.','SRC-UX-05 SRC-TEST-06 SRC-MON-03','Limitation/implication table','Known source gaps','READY','None to write an honest limitations section','6.2–6.6'),
]),
('7','PRODUCT IMPROVEMENT AND FUTURE DEVELOPMENT','7_problems.tex',[
 ('7.1','Identified Problems and Supporting Evidence','Trace UF01–04 and camera unsupported-image failure; retain IDs and distinguish feedback vs engineering finding.','SRC-UX-01 SRC-UX-05 SRC-MON-02','Problem→source→impact table','Qualitative records plus recorded technical incident','READY','No invented frequency/severity counts','6.3; 5.5'),
 ('7.2','Improvement Prioritization','Use proposed high/medium/low backlog with rationale; require team approval before labeling ranking accepted.','SRC-UX-05 SRC-UX-01','Priority/evidence/cost/decision table','Source-proposed priorities','PARTIAL','Team-confirmed priority/cost/ownership not supplied','7.1'),
 ('7.3','Implemented Improvements','Describe logo/Settings/Instructions and camera-size fix, with source/version mapping; cloud exports stay deferred.','SRC-UX-03 SRC-UX-05 SRC-MOB-03 SRC-AI-03','Feedback→commit/version→change table','Current code/post-M7 record and brand asset','READY','Do not attribute unimplemented UF01/02 fixes','7.1; 3.5'),
 ('7.4','Improvement Verification','Use automatic tests, recorded v10 emulator and owner Redmi plus v8 camera retest; separate external-user impact still missing.','SRC-REL-01 SRC-TEST-06 SRC-MON-02 SRC-UX-05','Before/after behavior→check→evidence level table','Recorded technical retest, not user-study uplift','PARTIAL','Raw v10 screens/case results and external-user retest missing','7.3; 5.3–5.4'),
 ('7.5','Remaining Issues','Record continuous capture, Search affordances, export/sync, OCR diacritics and exact remaining evidence gates.','SRC-UX-05 SRC-MOB-03 SRC-TEST-06','Open issue/status/risk table','Code-backed gaps','READY','Final owner disposition on timing-sensitive physical case','5.10; 6.7'),
 ('7.6','Future Development Roadmap','Prioritize open workflows and optional future sync/export/auth with scope/privacy dependencies; do not present roadmap as delivered.','SRC-UX-05 SRC-PROD-04 SRC-PM-04','Near/future/dependency table','Feedback backlog and MVP boundaries','READY','No committed dates/assignees unless supplied','7.2; 7.5'),
 ('7.7','Maintenance Considerations','Cover SQLite migrations/receipt compatibility, API contract/SDK updates, key custody, regression/privacy and local data preservation.','SRC-MOB-02 SRC-BE-03 SRC-MON-03 SRC-REL-03','Risk/maintenance/control table','Current boundaries and recorded safeguards','READY','Operational owners/retention confirmation remain TODO','2.6; 2.9; 5.8'),
]),
('8','AI USAGE AND CONTRIBUTION STATEMENT','8_AI_usage.tex',[
 ('8.1','AI Tools and Usage Scope','Use root Codex/Claude/ChatGPT/image-generation disclosure; include this preparation session.','SRC-AI-01 SRC-AI-02 SRC-AI-03 SRC-AI-04','Tool/activity/scope table','Root declaration/history/logo provenance','READY','No invented prompts or tool use by members','4.4'),
 ('8.2','AI Contribution Classification','Report per-item L0–L3 declarations, especially mobile L3/backend L2; do not convert to percentages.','SRC-AI-01 SRC-AI-02 SRC-AI-04 SRC-ASG-01','Activity/classification/evidence table','Existing team disclosure','PARTIAL','Official AI policy definition/acceptance needs primary brief','8.1'),
 ('8.3','AI Usage and Student Contribution Records','Attribute declared student MVP/contracts/backend/review/custodian/Redmi work separately from AI drafts.','SRC-AI-01 SRC-PM-04 EVD-GIT-01','Member/activity/AI/human evidence table','Declaration and limited commit attribution','PARTIAL','Member attestations and independent review evidence missing','4.4; 8.2'),
 ('8.4','Verification of AI-Assisted Work','Explain test/build/device checks, owner-reported vs directly observed boundaries and human responsibility.','SRC-TEST-06 SRC-AI-01 SRC-AI-04 SRC-REL-01','AI artifact→verification→review-status table','Recorded393/52/QA and declared reviews','PARTIAL','Independent human review and raw artifacts not independently verified','5.2–5.4; 8.3'),
 ('8.5','Source Code AI Disclosure','Point to root statement and historical mobile disclosure, retain L3 attribution for preparation and AI logo.','SRC-AI-01 SRC-AI-02 SRC-AI-03 SRC-AI-04','Disclosure location/scope table','Exact copied statements; current root supersedes historic path','READY','Final student signoff and official submission policy still required','8.1–8.4; Appendix H'),
])]

missing = [
 ('ASG-PRIMARY','P0','Official Assignment3 brief/rubric/AI rules and deadline','All; front matter; 8','Obtain primary assignment sheet; confirm deliverables/weights; do not infer marks from handoff.'),
 ('UX-STUDY','P0','>=5 non-team participant/consent/task/questionnaire records','6.2–6.3,6.6; Appendices D/E','Team runs or supplies actual anonymized study; keep identities/contacts private. Four feedback records do not meet participant requirement.'),
 ('EVAL-METRICS','P0','Real-user interaction/reliability/performance aggregates and meaningful retest','6.5–6.6; 7.4; F/G','Obtain privacy-reviewed aggregate with version/time/denominators and actual retest; distinguish internal audit traffic.'),
 ('CONTRIBUTIONS','P0','Confirmed roster/student IDs/member contributions and review','Front matter; 4.4; 8.3–8.4','Resolve duplicated IDs in main.tex; members confirm work/review without invented effort percentages.'),
 ('LATEST-SCREENS','P1','Actual v10 UI/QA images/install logs','3.3; 5.3–5.4; 7.4','Supply screenshots of real v10/engine/device; preserve privacy; older screenshots only with historical captions.'),
 ('ASSIGNMENT-BASELINES','P1','Submitted Assignment1/2 reports, Figma/prototype/exports','1.6; 3.1; 3.5','Supply exact submitted versions; historical discovery is partial evidence only.'),
 ('MONITORING-EXPORT','P1','Privacy-reviewed Sentry figure/query/export and exact release receipt','6.4–6.5; F','Owner prepares sanitized aggregate/crop; never copy private Information audit raw files or imply v10 participants generated audit7 logs.'),
 ('RELEASE-PROVENANCE','P1','Current asset accessibility, tag target and source↔APK confirmation','5.8–5.9; A','Owner/read-only live check release/tag/asset SHA/build source; cached documentation is not live verification.'),
 ('BACKEND-CI','P1','Deployment revision/current health and actual remote CI/review links','4.3; 5.6–5.7','Collect read-only deploy/run evidence with tested SHA; no inferred green CI from merged PR.'),
 ('PROMOTION','P1','Actual landing page/feedback link/A0 poster PDF/Behance','5.9; A','Team supplies completed public artifacts and access instructions; README scaffolds are not deployment evidence.'),
 ('OCR-QUALITY','P1','Raw corrected benchmark/labels and target-specific quality/resource evidence','2.7; 5.5; 6.6','Supply permitted corpus/aggregate methodology or retain unassessed target; no invented80% result.'),
 ('PHYSICAL-TIMING','P1','Per-case record for timing-sensitive in-flight delete on exact v10','5.3–5.5; 7.4','Ask owner to identify R19 run/version/timing; distinguish later all-pass declaration from earlier unresolved timing evidence.'),
 ('DIAGRAMS','P2','Current architecture/dataflow diagram figures','2.1,2.3,2.5–2.6','Later writer renders code-derived diagram from collected references; label as derived, not design export.'),
 ('BIBLIOGRAPHY','P2','Exact official external reference editions/access dates','References','Verify version-specific official docs when writing; no fabricated source quotes or citation details.'),
]
write('Evidence/missing-evidence.json',json.dumps([dict(id=i,priority=p,missing=m,sections=s,action=a) for i,p,m,s,a in missing],indent=2))
add('EVD-GAPS-01','Evidence/missing-evidence.json','Cross-source gap analysis','All','Original documentation','Explicit outstanding evidence; no fabricated completions',category='evidence')

index_by_id={s['id']:s for s in sources}
def source_links(ids):
    return '; '.join(f"[{sid}]({link(index_by_id[sid]['path'])})" for sid in ids.split())

plan = [f'''# Master report writing plan

Preparation only,2026-12-24. **Do not interpret this plan as the final report.** Start with [Source_Index.md](Source_Index.md), [repository state](Documents/Project_Management/repository-state.md) and the selected work package. Subsequent writers operate entirely inside report/; original code paths in references are provenance, not required reading. Local material is sufficient for supported technical writing except explicit gaps below.

## Baseline and source precedence

Report checkout `{HEAD[:12]}` is M4-based; primary implementation snapshot is cached origin/main `{REF}` (M5–M7/v10). No live remote refresh was performed. Prior Placeholder/Noop/M4 screenshots are historical; current source binds ML Kit, public Catalog and consented manual monitoring. v10 source merge supersedes old pending-push statements, but does not independently verify the release tag/asset relationship.

Sources in Documents are exact snapshots or labelled implementation-derived notes. Use current-code notes → latest artifact/QA checkpoints → historical narrative → normative specification. Never silently convert plans, source inspection, team declarations, internal audit or Fake tests into freshly verified production/user-study results. Official assignment primary source remains missing; [provisional checklist](Assignment/requirements-and-gaps.md) is not a rubric.

## Practical execution order and ownership

No parallel agents were launched for this task. These work packages allow later writers/team members to work independently with disjoint output files; this is a plan, not authorization to outsource assessed student work. Use official course policy once supplied.

| Package | Scope / output relative to report/ | Main inputs (resolve via index) | Dependencies / review |
|---|---|---|---|
| WP0 evidence unblock | Official brief, study, contributor confirmations, private-safe exports; update Plan sources only | Assignment checklist; consolidated gaps; survey/protocol | Owner obtains human/external evidence. Does not block bounded technical drafting. Privacy/source review required. |
| WP1 product | Chapter1 → section/1_overview.tex | SRC-PROD01–04; SRC-STATE01; SRC-UX05 | After scope reconciliation; technical owner checks implemented/partial/future classification. |
| WP2 implementation | Chapter2 → section/2_architecture.tex | SRC-ARCH03; SRC-MOB02–04; SRC-BE03; SRC-MON03; configs | Can parallel WP1/3/4. Own technical mechanisms; no repeated test-results narrative. Architecture reviewer checks all boundaries. |
| WP3 experience | Chapter3 → section/3_UX.tex | SRC-MOB04; SRC-IMG01; SRC-UX03/05; current screens TODO | After UI baseline/screens; owns flow/screens, not subjective evaluation. UX/technical review. |
| WP4 process and disclosure | Chapters4/8 → section/4_development.tex, section/8_AI_usage.tex | SRC-PM04; EVD-GIT01; SRC-AI01–04 | Human contributions/policy gaps must remain TODO. Member confirmation required; no inferred effort. |
| WP5 verification/release | Chapter5 + Appendices A/B/C inputs → section/5_testing_deploy.tex | SRC-TEST06; SRC-CI01; SRC-REL01–03; SRC-BE03 | WP2 identifiers; owns tests/build/device/deploy, not monitoring interpretation. Artifact/QA review. |
| WP6 evaluation/improvement | Chapters6/7 + Appendices D/E/F/G inputs → section/6_evaluation.tex, section/7_problems.tex | SRC-UX01–05; SRC-MON02/03; SRC-TEST06 | Quantitative claims blocked by study/metrics gaps; qualitative/engineering account may proceed. Methods/privacy review. |
| WP7 assembly | main.tex/front matter/conclusion/references; section/9_appendix.tex | All reviewed packages; source index; SRC-REF01 | Last. Single editor owns shared files, labels/references/terminology/PDF assembly. Do not overwrite existing template without writing authorization. |

Each package acceptance: complete owned subsections, indexed traceable sources, explicit unresolved TODOs, qualified evidence/version/engine, no duplicated chapter responsibility, no fabricated values. Review technical facts and privacy before assembly. Final report/PDF creation and app changes are outside this preparation task.

## Common writing and evidence rules

- Formal academic English and consistent technical terminology. Existing Vietnamese source text is evidence; translate faithfully, distinguish paraphrase from verbatim feedback. Avoid generic textbook filler or repeating Assignments1/2.
- Use exact subsection numbering below and existing report/section output filenames. Paths in the plan are relative to report/Plan unless an output explicitly says relative to report/. Do not copy final prose from this plan without student review/disclosure.
- Code/config facts cite indexed sources and the snapshot. Checkpoint results cite version/device/engine/method and whether owner-reported. No claim of fresh393 tests, received participant metrics or independent human review.
- Keep raw detailed records in appendices; no private participant contacts, credentials, keys, DSNs, raw telemetry envelopes or unredacted dashboard exports. Public APK/certificate hashes are identity evidence.
- Explicit markers: TODO(GAP-ID: owner/action). Never turn an unavailable requirement/source into a completed deliverable. READY means enough evidence to write the bounded subsection, not that product/course acceptance passed. PARTIAL means accurate restricted drafting possible; BLOCKED means required primary result cannot be responsibly supplied.
- Figure captions include provenance/date/version/engine and historical/design/actual status. Logo is an asset, not an app screenshot. Use only images in inventory or newly supplied consented evidence; do not fabricate missing visuals/results.
- Chapter2 owns mechanics;3 owns interfaces/flows;4 owns process/roles;5 owns validation and deployment;6 owns evaluation/monitoring analysis;7 owns evidence→priority→change→retest;8 owns AI disclosure. Cross-reference rather than repeat.
- Every subsection must meet its row's acceptance rule: required content present; every factual claim traceable to listed source; figures/tables captioned; missing items remain explicit; dependencies consistent. Completion of a plan row must not certify unrelated acceptance gates.
- Subsection related-section references are editorial cross-references, not hard scheduling prerequisites. Hard writing dependencies are the local source bundle and any explicit missing primary data; WP7 assembly waits for reviewed package outputs. This avoids circular scheduling between mutually explaining architecture, product and results sections.

## Front matter writing plan

''']

specials = [
 ('FM-01','Cover Page','PARTIAL','Use actual product/course/group/title/submission date; confirm all identifiers.','SRC-PROD-01 SRC-PM-04 SRC-ASG-01','Cover/logo; existing report/hcmut.png remains template asset','Current cover skeleton and brand asset','Official brief and verified student IDs','WP0; WP1','main.tex'),
 ('FM-02','Team Members','PARTIAL','List confirmed names/IDs and group; do not repeat placeholder duplicate IDs.','SRC-PM-04 SRC-AI-01','Team table','Roster/declarations','Member-confirmed IDs and individual role review','WP4','main.tex'),
 ('FM-03','Executive Summary','PARTIAL','Summarize delivered scope, methods, qualified findings and remaining evidence; write last.','SRC-STATE-01 SRC-TEST-06 SRC-UX-05 SRC-MON-03','No additional figure','Code and limited findings','Final study/metrics if claimed','WP1–6','main.tex'),
 ('FM-04','Table of Contents','READY','Generate from final reviewed section hierarchy; retain8chapters/appendices.','SRC-PLAN-01','Generated ToC','Provided outline and existing LaTeX structure','None; final writing dependency only','WP7','main.tex'),
 ('FM-05','List of Figures','READY','Generate from actually included captioned figures; exclude missing placeholders.','SRC-IMG-01','Generated list','Historical inventory/current logo','Current UI figures TODO','WP2/3/5/6','main.tex'),
 ('FM-06','List of Tables','READY','Generate from final numbered tables; keep result vs configuration distinction.','SRC-PLAN-01 SRC-TEST-06','Generated list','Planned table inventory','Final tables not written yet','WP1–6','main.tex'),
]
def entry(sid,title,status,content,ids,figures,evidence,missing_,deps,output):
    return f'''### {sid}. {title}

- **Status:** {status}.
- **Writing objective:** Present {title.lower()} accurately within the evidence boundary.
- **Required content:** {content}
- **Sources and local references:** {source_links(ids)}.
- **Required figures/tables:** {figures}.
- **Available evidence:** {evidence}.
- **Missing information/evidence:** {missing_}.
- **Dependencies:** Indexed local sources above; {('the listed missing evidence is required for finalization, but a qualified partial draft can proceed' if status=='PARTIAL' else 'no missing primary input for the bounded scope')}. Follow the work-package order; final assembly waits for package review.
- **Related sections (editorial cross-references, not scheduling edges):** {deps}.
- **Expected output (relative to report/):** `{output}`; planning only, not written here.
- **Acceptance:** Address the specified content; cite every implementation/result claim using these sources; distinguish static/reported/owner evidence; preserve explicit missing-source TODOs; satisfy common privacy/figure/ownership rules. {('Do not mark this partial section complete until its required gaps are resolved.' if status=='PARTIAL' else 'Limit claims to the bounded supported scope.')}

'''
for row in specials:
    plan.append(entry(*row))
for n,title,out,rows in chapters:
    plan.append(f'## CHAPTER {n}. {title}\n\n')
    for sid,stitle,content,ids,fig,evid,status,gap,deps in rows:
        plan.append(entry(sid,stitle,status,content,ids,fig,evid,gap,deps,'section/'+out))

plan.append('## Conclusion and References\n\n')
plan.append(entry('END-01','Conclusion','PARTIAL','Synthesize supported achievements and qualified findings, no new claims or invented study results.','SRC-STATE-01 SRC-TEST-06 SRC-UX-05 SRC-MON-03','No new figure','Technical delivery and qualitative limits','Final evaluation findings if obtained','All reviewed chapters','main.tex (conclusion location to confirm during assembly)'))
plan.append(entry('END-02','References','PARTIAL','Cite project snapshot evidence and verified official technical sources; avoid invented publication/access details.','SRC-REF-01 SRC-STATE-01','Reference list','Recorded project URLs/source IDs','Official external editions/access dates and assignment brief','All citation-bearing sections','main.tex or bibliography file chosen by WP7'))
plan.append('## Appendices\n\n')
app = [
 ('A','Submission Deliverable Links','PARTIAL','Record repo/Project/release/backend and missing final poster/landing/Figma/report links with access status.','SRC-REL-03 SRC-REF-01 SRC-ASG-01','Deliverable/access table','Documented release/API links','Final submission assets and live access/provenance','5.7–5.9'),
 ('B','API Documentation','READY','Summarize16operations9paths and actual Catalog subset; reference schema/validation/auth caveats.','SRC-BE-02 SRC-BE-03','Endpoint/request/response table','Portable original API reference and implementation note','Live availability remains unverified','2.4'),
 ('C','Software Testing Records','PARTIAL','Index exact checkpoints/device/artifact/engine/result and available screenshots; distinguish policies from executed tests.','SRC-TEST-06 SRC-REL-01 SRC-UX-04 SRC-IMG-01','Test evidence matrix','Recorded gates and historical images','Raw latest install/Jest/coverage/per-case device files','5.1–5.5'),
 ('D','Usability Testing Scenarios and Records','PARTIAL','Include prepared protocol distinctly from actual anonymized executed sessions.','SRC-UX-02 SRC-UX-05','Protocol/task/session table','Prepared protocol','Actual>=5participant sessions/consent/task records','6.2'),
 ('E','User Feedback Questionnaire and Responses','PARTIAL','Preserve4qualitative records; add actual questionnaire only if supplied; never invent SUS answers.','SRC-UX-01 SRC-UX-05','UF/PF/IMP traceability table','Existing qualitative summaries','Actual questionnaire/anonymous responses/participant denominators','6.3'),
 ('F','Application Monitoring Evidence','PARTIAL','Document audit7small technical sample and payload/receipt/drop distinctions; use sanitized aggregate only.','SRC-MON-02 SRC-MON-03','Reconciliation/denominator table','Recorded audit narrative','Privacy-approved export/figure and external-user aggregates','6.4–6.5'),
 ('G','Product Improvement Evidence','PARTIAL','Map feedback/finding→decision→source/version→technical check→external retest status.','SRC-UX-05 SRC-UX-03 SRC-REL-01 SRC-MON-02','Improvement traceability matrix','Implemented medium-priority feedback changes and camera fix','Raw new UI and external-user before/after evidence','7.1–7.4'),
 ('H','Additional AI Contribution Records','PARTIAL','Include relevant root/history/logo/preparation disclosure with member review and actual boundaries.','SRC-AI-01 SRC-AI-02 SRC-AI-03 SRC-AI-04 SRC-PM-04','AI activity/classification/review table','Copied disclosure and session note','Member confirmation/independent review and primary policy','8'),
]
for sid,title,status,content,ids,fig,evid,gap,deps in app:
    plan.append(entry('Appendix '+sid,title,status,content,ids,fig,evid,gap,deps,'section/9_appendix.tex'))

plan.append('''## Readiness and explicit blockers

All eight chapters have mapped local evidence. Chapter 2 and bounded technical parts of 1/5 can be drafted from the bundle. Chapters 3/4 need modern screens/baseline/member review; 6/7 need external-user evaluation and retest for broad effectiveness claims; 8 needs policy/member confirmation. None of these summaries certify assignment completion.

| Chapter | READY subsections | PARTIAL subsections | Chapter readiness |
|---|---|---|---|
| 1 Product | 5 | 1 | PARTIAL: original submitted Assignment1 baseline |
| 2 Architecture/implementation | 10 | 0 | READY for bounded technical writing, with explicit product/evidence limitations |
| 3 UX | 2 | 3 | PARTIAL: current screenshots and Assignment2 baseline |
| 4 Process/contributions | 2 | 3 | PARTIAL: confirmed member work and review/board records |
| 5 Testing/release | 4 | 6 | PARTIAL: current raw QA, CI/deployment and publication provenance |
| 6 Evaluation | 3 | 4 | PARTIAL; quantitative external-user results BLOCKED |
| 7 Improvements | 5 | 2 | PARTIAL: team priority confirmation and external-user retest |
| 8 AI statement | 2 | 3 | PARTIAL: primary policy and human attestations |

**BLOCKED deliverable components:** official rubric/AI-policy verification; actual>=5external-participant study results; quantitative user completion/time/satisfaction results; representative real-user monitoring/performance conclusions; actual absent poster/landing deliverables. Technical audit and owner self-test cannot fill these cells. Keep them TODO if evidence is not supplied.

| Gap ID | Priority | Missing source / why needed | Dependent sections | Recommended action |
|---|---|---|---|---|
''')
for i,p,m,s,a in missing:
    plan.append(f'| {i} | {p} | {m} | {s} | {a} |\n')
plan.append('''
## Final writing review and handoff

1. Read selected row/package and its local indexed references; do not explore app folders again by default. All original paths/commits are provided for audit, not a requirement for writing.
2. Write only the authorized package output, with explicit TODO(GAP-ID) for absent mandatory evidence. Use available qualitative evidence responsibly while quantitative results remain blocked.
3. Review each technical statement against current snapshot notes; every test/result must identify checkpoint/artifact/engine and evidence strength. Do not combine393tests with M4APK or audit7monitoring with v10participant data.
4. Assign chapter/editor ownership to avoid shared-file conflicts. Get member confirmation for contributions/IDs, student verification of AI output and official policy review.
5. Before final PDF: ensure all8chapters/front matter/conclusion/references/AppendicesA–H are assembled; caption real images; verify links and submission rubric; check privacy and unresolved TODOs. Compile LaTeX only during separately authorized final writing/assembly, not this preparation task.
6. Keep Source_Index/provenance/missing evidence accurate when new consented artifacts arrive. Retain originals; never manufacture metrics, approvals, participants or source provenance.

Preparation validation and restricted-report reader simulation are recorded in Evidence/validation.md. The final report, APK, new study and live publication checks are deliberately not executed by this preparation plan.
''')
plan_text=''.join(plan)
for family in ['PROD','STATE','UX','ARCH','MOB','BE','MON','PM','TEST','CI','REL','REF','IMG','AI']:
    plan_text=re.sub(r'SRC-'+family+r'(\d{2})',r'SRC-'+family+r'-\1',plan_text)
plan_text=re.sub(r'EVD-GIT(\d{2})',r'EVD-GIT-\1',plan_text)
write('Plan.md',plan_text)

write('Source_Index.md',f'''# Report source index

Preparation checks: [validation and restricted-reader simulation](Evidence/validation.md), [original-input hashes](Evidence/preserved-inputs.json), [concurrent input change](Evidence/concurrent-input-changes.json). Optional maintenance tools: [collector](Evidence/prepare_workspace.py), [validator](Evidence/validate_workspace.py). Writers do not need to read or rerun the collector; it would replace generated drafts with the frozen snapshot.

Primary discovery point. Read [Plan.md](Plan.md) and [repository snapshot](Documents/Project_Management/repository-state.md), then only the selected sources. All Local Path values below resolve relative to report/Plan/. Exact original snapshots preserve legacy repository-relative links; use this index for portable discovery. A source's existence never proves its assertions were independently verified.

Working checkout `{HEAD}` on report; primary current implementation snapshot cached origin/main `{REF}`; inspected2026-12-24. Source extraction was local/read-only with respect to application code. No remote refresh/test/build/study was run. See [manifest](Evidence/source-manifest.json) for exact hashes/categories and [code ledger](Evidence/inspected-code.json) for original symbol paths.

| Source ID | Document | Original Source | Local Path | Report Section | Source Type | Verification Status |
|---|---|---|---|---|---|---|
'''+ '\n'.join(f"| {s['id']} | {Path(s['path']).name} | `{s['original']}` | [{s['path']}]({link(s['path'])}) | {s['section']} | {s['type']} | {s['status']} |" for s in sources)+'''

## Missing primary sources

See Plan.md consolidated gaps and Evidence/missing-evidence.json. In particular: official assignment, actual participant study, safe monitoring aggregates/figures, latest v10 app screenshots/raw QA, prior submitted design reports, final promotion assets, contribution confirmations and live release/CI/deploy verification. Missing evidence is never indexed as present. Historical tracked images do not replace absent current screenshots.
''')
write('Evidence/source-manifest.json',json.dumps(dict(checkout=HEAD,implementation=REF,date='2026-12-24',sources=sources),ensure_ascii=False,indent=2))
print(json.dumps(dict(original_documents=sum(s['category']=='original' for s in sources),generated_references=sum(s['category']=='generated' for s in sources),images=sum(s['category']=='image' for s in sources),configuration_files=sum(s['category']=='configuration' for s in sources),evidence_files=sum(s['category']=='evidence' for s in sources),subsections=sum(len(c[3]) for c in chapters),sources=len(sources)),indent=2))
