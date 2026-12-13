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
