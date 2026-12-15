import type { StoredImageRef } from '../../../core/contracts/images';
import type { Result } from '../../../core/contracts/result';

export type LibraryError =
  | { readonly code: 'Validation'; readonly field: 'title' | 'subject' | 'image' | 'id' | 'source' | 'capturedAt' | 'query' }
  | { readonly code: 'DuplicateSubject' | 'NotFound' | 'AlreadyDeleted' | 'Conflict' | 'StorageFull' | 'FileUnavailable' | 'DatabaseUnavailable' };
export type OcrFailureCode = 'Unavailable' | 'UnsupportedInput' | 'RecognitionFailed' | 'Interrupted';
export type OcrClaim = {
  readonly documentId: string;
  readonly imageRevision: number;
  readonly attemptId: string;
  readonly image: StoredImageRef;
};
export type TextOutcome = { readonly text: string; readonly engineId: string; readonly engineVersion?: string };
export interface OcrWorkPort {
  claimNext(owner: string): Promise<Result<OcrClaim | null, LibraryError>>;
  finish(claim: OcrClaim, outcome: TextOutcome): Promise<'applied' | 'stale'>;
  fail(claim: OcrClaim, safeCode: OcrFailureCode): Promise<'applied' | 'stale'>;
  requeue(id: string): Promise<Result<void, LibraryError>>;
  recoverInterrupted(owner: string): Promise<Result<number, LibraryError>>;
}

/**
 * A poison image must not loop on every launch. After this many recoveries of the
 * same durable row, new-process recovery stops and persists Interrupted instead.
 */
export const MAX_OCR_RECOVERIES = 3;

/** OcrStateChanged reasons a consumer may act on; no title, text or path is carried. */
export type OcrChangeReason = 'saved' | 'explicit_retry' | 'terminal' | 'recovered';
export type OcrChange = { readonly documentId: string; readonly reason: OcrChangeReason };
/** Post-commit OCR facts for invalidation, worker wake-up and accepted-retry telemetry. */
export interface OcrChangeFeed {
  subscribe(listener: (change: OcrChange) => void): () => void;
}
