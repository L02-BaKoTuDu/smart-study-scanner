import type { DraftImageRef, StoredImageRef } from '../../core/contracts/images';
import type { Result } from '../../core/contracts/result';
/** URI is a transient view binding, never a Domain field or route parameter. */
export interface ReadableImages {
  lease(image: StoredImageRef | DraftImageRef): Promise<Result<{ readonly uri:string; readonly release:() => void },{ readonly code:'FileUnavailable' }>>;
}
