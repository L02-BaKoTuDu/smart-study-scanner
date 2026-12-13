/** Static schema only. Business operations belong to Library Data. */
export const librarySchema = `
CREATE TABLE schema_meta (key TEXT PRIMARY KEY NOT NULL, value INTEGER NOT NULL);
INSERT INTO schema_meta VALUES ('text_normalization', 1);
CREATE TABLE subjects (
  id TEXT PRIMARY KEY NOT NULL,
  display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 120),
  normalized_name TEXT UNIQUE NOT NULL CHECK(length(normalized_name)>0),
  code TEXT, color TEXT, description TEXT,
  created_at INTEGER NOT NULL CHECK(created_at>=0),
  updated_at INTEGER NOT NULL CHECK(updated_at>=created_at),
  revision INTEGER NOT NULL CHECK(revision>=1)
);
CREATE TABLE documents (
  id TEXT PRIMARY KEY NOT NULL, title TEXT NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 200),
  subject_id TEXT REFERENCES subjects(id) ON DELETE SET NULL,
  image_key TEXT UNIQUE NOT NULL CHECK(length(image_key) BETWEEN 1 AND 128),
  image_width INTEGER NOT NULL CHECK(image_width>0), image_height INTEGER NOT NULL CHECK(image_height>0),
  image_mime TEXT NOT NULL CHECK(image_mime IN ('image/jpeg','image/png')),
  image_bytes INTEGER NOT NULL CHECK(image_bytes>0),
  image_revision INTEGER NOT NULL CHECK(image_revision>=1),
  source TEXT NOT NULL CHECK(source IN ('gallery','camera')),
  captured_at INTEGER CHECK(captured_at>=0),
  created_at INTEGER NOT NULL CHECK(created_at>=0),
  updated_at INTEGER NOT NULL CHECK(updated_at>=created_at),
  revision INTEGER NOT NULL CHECK(revision>=1)
);
CREATE INDEX documents_browse ON documents(COALESCE(captured_at,created_at) DESC,id DESC);
CREATE INDEX documents_subject ON documents(subject_id);
CREATE TABLE ocr_records (
  document_id TEXT PRIMARY KEY NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  image_revision INTEGER NOT NULL CHECK(image_revision>=1), ocr_revision INTEGER NOT NULL DEFAULT 0 CHECK(ocr_revision>=0),
  state TEXT NOT NULL CHECK(state IN ('pending','processing','completed','no_text','failed')),
  text TEXT, engine_id TEXT, engine_version TEXT,
  attempt_id TEXT, processing_owner TEXT, attempt_count INTEGER NOT NULL DEFAULT 0 CHECK(attempt_count>=0),
  recovery_count INTEGER NOT NULL DEFAULT 0 CHECK(recovery_count>=0),
  started_at INTEGER, finished_at INTEGER,
  failure_code TEXT CHECK(failure_code IN ('Unavailable','UnsupportedInput','RecognitionFailed','Interrupted')),
  CHECK(state!='processing' OR (attempt_id IS NOT NULL AND processing_owner IS NOT NULL AND started_at IS NOT NULL)),
  CHECK(state!='completed' OR (text IS NOT NULL AND length(trim(text))>0 AND engine_id IS NOT NULL AND finished_at IS NOT NULL)),
  CHECK(state!='no_text' OR (text='' AND engine_id IS NOT NULL AND finished_at IS NOT NULL)),
  CHECK(state!='failed' OR (failure_code IS NOT NULL AND finished_at IS NOT NULL))
);
CREATE INDEX ocr_pending ON ocr_records(state,document_id);
CREATE TABLE search_projection (
  rowid INTEGER PRIMARY KEY,
  document_id TEXT UNIQUE NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  title_folded TEXT NOT NULL, ocr_folded TEXT NOT NULL DEFAULT ''
);
CREATE VIRTUAL TABLE document_search USING fts5(title_folded,ocr_folded,
  content='search_projection',content_rowid='rowid',tokenize='unicode61 remove_diacritics 0');
CREATE TRIGGER search_insert AFTER INSERT ON search_projection BEGIN
  INSERT INTO document_search(rowid,title_folded,ocr_folded) VALUES(new.rowid,new.title_folded,new.ocr_folded);
END;
CREATE TRIGGER search_delete AFTER DELETE ON search_projection BEGIN
  INSERT INTO document_search(document_search,rowid,title_folded,ocr_folded) VALUES('delete',old.rowid,old.title_folded,old.ocr_folded);
END;
CREATE TRIGGER search_update AFTER UPDATE ON search_projection BEGIN
  INSERT INTO document_search(document_search,rowid,title_folded,ocr_folded) VALUES('delete',old.rowid,old.title_folded,old.ocr_folded);
  INSERT INTO document_search(rowid,title_folded,ocr_folded) VALUES(new.rowid,new.title_folded,new.ocr_folded);
END;
CREATE TABLE save_receipts (
  id TEXT PRIMARY KEY NOT NULL, input_identity TEXT NOT NULL,
  disposition TEXT NOT NULL CHECK(disposition IN ('saved','deleted')),
  created_at INTEGER NOT NULL CHECK(created_at>=0)
);
CREATE TABLE file_gc (
  image_key TEXT PRIMARY KEY NOT NULL CHECK(length(image_key) BETWEEN 1 AND 128),
  queued_at INTEGER NOT NULL CHECK(queued_at>=0), attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts>=0)
);
CREATE TABLE catalog_origins (
  provider_id TEXT NOT NULL, external_id TEXT NOT NULL,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  PRIMARY KEY(provider_id,external_id)
);
`;
