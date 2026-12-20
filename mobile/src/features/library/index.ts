export type { LibraryError, OcrFailureCode, OcrClaim, TextOutcome, OcrWorkPort, OcrChange, OcrChangeFeed, OcrChangeReason } from './domain/ocrWork';
export { MAX_OCR_RECOVERIES } from './domain/ocrWork';
export type { ImageStore, ImagePromotion } from './domain/ImageStore';
export type { Subject, SubjectCommands, SubjectQueries } from './domain/subjects';
export type { SubjectSort, LibrarySearchInput } from './domain/documents';
export type { DocumentManagement } from './domain/documents';
export type { SaveInput, SaveResult, Document, DocumentDetail, DocumentCommands, DocumentScope, DocumentCursor, DocumentPage, SubjectSummary, SubjectCursor, LibraryQueries } from './domain/documents';
export { SUBJECT_PROVIDER, validCatalogSubject } from './domain/catalog';
export type { CatalogSubject, SubjectImporter } from './domain/catalog';
