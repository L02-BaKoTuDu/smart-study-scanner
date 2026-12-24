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
