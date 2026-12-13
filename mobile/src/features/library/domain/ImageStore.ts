import type { DraftImageRef, StoredImageRef } from '../../../core/contracts/images';
import type { Result } from '../../../core/contracts/result';
import type { LibraryError } from './ocrWork';

export type ImagePromotion = {
  readonly image: StoredImageRef;
  readonly bytes: number;
  /** Hold until durable acknowledgement is reconciled. */
  readonly release: () => void;
};
export interface ImageStore {
  finalize(draft: DraftImageRef, id: string, imageRevision: number): Promise<Result<ImagePromotion, LibraryError>>;
  discardDraft(draft: DraftImageRef): Promise<Result<boolean, LibraryError>>;
  removeUnreferenced(image: StoredImageRef, referenced: () => Promise<boolean>): Promise<Result<boolean, LibraryError>>;
}
