# PR-06 — public local document persistence

SaveDocument validates UUIDs, immutable image metadata, a trimmed1–200 codepoint
NFC title, source and safe UTC timestamps. Canonical version1 receipt identity
includes every frozen save field and the draft identity, excluding attempt time.
Uncategorized is explicit null; a deleted/missing selected subject is rejected.

The shared WriteCoordinator serializes saves. A matching saved receipt returns
the current document before reading the old draft; changed frozen input conflicts,
and deleted receipts prevent resurrection. The image finalizes first, with its
promotion lease held through acknowledgement. One SQL transaction inserts the
document, pending OCR, title projection/FTS and receipt; it performs no file/HTTP
work. Observer failures cannot change a durable result or block other listeners.

Commit failures reconcile receipts before compensation. An unreadable outcome
preserves final bytes and the draft for a same-ID retry. Confirmed absent outcomes
permit only reference-checked removal of this final; unsuccessful cleanup records
file_gc intent. Drafts/Gallery sources are never deleted by Save. This protocol
does not claim filesystem/SQLite ACID or physical power-loss durability.

The public factory accepts a migrated DB, shared write coordinator, private files
and clock; bootstrap owns their lifetime. Public queries return immutable read
models, keyset pages of1–100 documents or subjects, derived counts and distinct
all/uncategorized/subject scopes. Browse ordering is capturedAt ?? createdAt with
UUID tie-breaking. Search query interpretation is deferred to PR-12; this change
only writes the version1 folded-title projection. Subject mutations remain PR-08.
OCR records stay pending until the later worker integration.

## Executed checks

The22 focused tests passed using real Node SQLite and controlled image-store
doubles. They cover validation/Unicode/frozen identity, concurrent same-ID saves,
conflicts/deleted receipts, each transactional insert failing, FTS rollback,
missing subject, failed file promotion/cleanup intent, ambiguous acknowledgement,
unknown outcome preservation, lease ordering, observer isolation, file-backed
close/reopen, effective-date pagination and derived subject counts/scopes.

Strict typechecking, ESLint, all125 tests in15 suites, architecture checking
(25 production source files) and the production-entry/Fake guard passed. Hosted
CI and independent human review remain separate gates.

Native API34 public Save probe passed **7/7** through the real module factory and
Expo SQLite/filesystem: durable document/pending OCR/title FTS/receipt, same-ID
retry, readable private image, finalized orphan with injected transaction failure
and compensation while draft/source remain, lost acknowledgement after real
commit, and same image/metadata after actual DB close/reopen. Probe data is a
synthetic1x1 PNG in a separate verification DB/root, with no production user data
or telemetry. Compatible PR04 debug APK was reused; native fingerprint is unchanged.
The [Save screenshot](evidence/pr06-api34-public-save.png) was immediately viewed.

After force-stop and a COLD launch into a new process, the separate restart action
passed **3/3**: saved metadata/pending state, the same readable permanent image and
same-ID receipt retry. The [restart screenshot](evidence/pr06-api34-save-restart.png)
was immediately viewed. No database reset or data clear was used.

Product Gallery/Camera UI, OCR
processing, subject CRUD, physical low storage/power loss and API33 execution are
separate later gates. The private-file layer's missing-image/reader behavior was
verified in PR05; metadata queries do not silently delete missing-file records.
