import type { DraftImageRef, StoredImageRef } from '../../../core/contracts/images';
import type { Result } from '../../../core/contracts/result';
import type { LibraryError } from './ocrWork';

export type SaveInput = {
  readonly id: string; readonly image: DraftImageRef; readonly title: string;
  readonly subjectId: string | null; readonly source: 'gallery' | 'camera'; readonly capturedAt?: number;
};
export type Document = {
  readonly id: string; readonly title: string; readonly subjectId: string | null;
  readonly image: StoredImageRef; readonly imageBytes: number; readonly imageRevision: number;
  readonly source: 'gallery' | 'camera'; readonly capturedAt: number | null;
  readonly createdAt: number; readonly updatedAt: number; readonly revision: number;
};
export type DocumentDetail = Document & {
  readonly subjectName: string | null;
  readonly ocrState: 'pending' | 'processing' | 'completed' | 'no_text' | 'failed';
  readonly ocrText: string | null;
};
export type SaveResult = { readonly document: Document; readonly disposition: 'created' | 'replayed' };
export type SaveReceipt = { readonly identity: string; readonly disposition: 'saved' | 'deleted' };
export interface DocumentCommands {
  save(input: SaveInput): Promise<Result<SaveResult, LibraryError>>;
  getSaveOutcome(id: string): Promise<Result<'absent' | 'saved' | 'deleted', LibraryError>>;
}
export type DocumentVersion = { readonly id: string; readonly revision: number };
export type DocumentEdit = DocumentVersion & { readonly title: string; readonly subjectId: string | null };
export interface DocumentManagement {
  edit(input: DocumentEdit): Promise<Result<void, LibraryError>>;
  delete(input: DocumentVersion): Promise<Result<void, LibraryError>>;
}

export function normalizeDocumentTitle(raw: unknown) {
  if (typeof raw !== 'string') return null;
  const title = raw.normalize('NFC').trim();
  return title && [...title].length <= 200 && !title.includes('\0') ? title : null;
}
export type DocumentScope = { readonly kind: 'all' | 'uncategorized' } | { readonly kind: 'subject'; readonly id: string };
export type DocumentCursor = { readonly date: number; readonly id: string };
export type DocumentPage = { readonly items: readonly DocumentDetail[]; readonly next: DocumentCursor | null };
/** Physical search input. Query interpretation/snippets belong to the Search feature. */
export type LibrarySearchInput = {
  readonly scope: DocumentScope;
  /** FTS5 expression built by the shared literal tokenizer, or null/absent for a filtered browse. */
  readonly match?: string | null;
  /** Inclusive lower and exclusive upper bounds on the effective date, in UTC milliseconds. */
  readonly from?: number;
  readonly to?: number;
  readonly order?: 'newest' | 'oldest';
  readonly limit?: number;
  readonly after?: DocumentCursor;
};
export type SubjectSummary = { readonly id: string; readonly displayName: string; readonly count: number; readonly revision: number };
export type SubjectSort = 'name-asc' | 'name-desc' | 'created-asc' | 'created-desc';
export type SubjectCursor = { readonly name: string; readonly id: string } | { readonly sort:Exclude<SubjectSort,'name-asc'>; readonly value:string | number; readonly id:string };
export interface LibraryQueries {
  get(id: string): Promise<Result<DocumentDetail, LibraryError>>;
  list(input: { readonly scope: DocumentScope; readonly limit?: number; readonly after?: DocumentCursor }): Promise<Result<DocumentPage, LibraryError>>;
  search(input: LibrarySearchInput): Promise<Result<DocumentPage, LibraryError>>;
  subjects(input?: { readonly limit?: number; readonly after?: SubjectCursor; readonly sort?:SubjectSort }): Promise<Result<{ readonly items: readonly SubjectSummary[]; readonly next: SubjectCursor | null }, LibraryError>>;
  uncategorizedCount(): Promise<Result<number, LibraryError>>;
}
export interface SaveRepository {
  serialize<T>(work: () => Promise<T>): Promise<T>;
  receipt(id: string): Promise<SaveReceipt | null>;
  document(id: string): Promise<Document | null>;
  commit(document: Document, identity: string): Promise<Result<void, LibraryError>>;
  isImageReferenced(key: string): Promise<boolean>;
  queueCleanup(key: string, now: number): Promise<void>;
  publish(): void;
}
