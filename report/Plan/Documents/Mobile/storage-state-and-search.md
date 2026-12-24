# Local data, state and Search

Sources: `migrations/001-library.ts`, `002-batch.ts`, `WriteCoordinator.ts`, `PrivateImageFiles.ts`, Library `SaveDocument`, `SqliteLibrary`, `SqliteOcrWork`, `SqliteDocumentManagement`, `SqliteSubjectImporter`; Search `useSearchModel`, `SearchCriteria`, `searchQuery`, `foldText`. These are code facts at the indexed integration snapshot.

SQLite schema v1 includes subjects, documents, ocr_records, search_projection, external-content FTS5 document_search with insert/update/delete triggers, save_receipts, file_gc and catalog_origins. V2 adds singleton capture_batch with a durable manifest. Image bytes remain in app-private files, referenced by validated opaque keys; URIs are resolved behind reader leases.

Save validates input, promotes an owned draft and commits metadata/OCR-pending/search projection/receipt through the shared protocol. Receipt replay prevents duplicate documents on retries or uncertain acknowledgements. File/DB work cannot be one filesystem transaction; durable receipts, reconciliation and deferred GC handle failures. Writes are serialized; revision/CAS guards reject stale metadata and OCR results. Delete queues GC; an active reader prevents premature deletion. Subject deletion sets document association to null; it does not delete local documents. Backend subject deletion is different (cascade).

Title accepts 1–200 Unicode codepoints. Subject names accept 1–120, NFC and collapsed whitespace; identity ignores case and retains accents. Browse date uses capturedAt, otherwise createdAt. Subject counts come from local assignments, not imported server counts.

State uses React hooks/ref state and feature objects with explicit subscriptions. `useSearchModel` separates draft/applied criteria, suppresses stale async responses and retains loaded pages across refresh. Search runs on keyboard submission or explicit filter intent; it is not real-time as-you-type. The Clear button checks applied.query, explaining UF-02. Filter sheet drafts reset/cancel; returning from Preview retains query/scope.

Search is local SQLite FTS5 over title plus committed OCR text. foldText normalizes case/diacritics; queryTerms permits at most ten literal word/number terms; matchExpression quotes token-prefix terms and ANDs them. Punctuation/operators cannot inject FTS syntax; punctuation-only input browses and is not a search-intent metric. Scope supports global, subject and Uncategorized; date bounds use local calendar-day arithmetic and an exclusive next-day upper bound; sort/pagination is deterministic newest/oldest with cursors. Snippets are constructed from returned content. Search over OCR text depends on the actual recognized result, so OCR mistakes must not be recast as search defects.

No account, cloud document synchronization or server OCR participates in local Save/Search. Offline capability does not prove hardware/quality or latency targets; use the exact device records in SRC-TEST-06.
