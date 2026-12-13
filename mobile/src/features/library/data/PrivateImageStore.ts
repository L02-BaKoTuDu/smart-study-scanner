import { err, ok } from '../../../core/contracts/result';
import { safeFileFailure, type PrivateImageFiles } from '../../../core/infrastructure/files/PrivateImageFiles';
import type { ImageStore } from '../domain/ImageStore';
import type { LibraryError } from '../domain/ocrWork';

function failure(error: unknown): LibraryError {
  const { code } = safeFileFailure(error);
  if (code === 'InvalidImage') return { code: 'Validation', field: 'image' };
  return { code: code === 'Busy' ? 'Conflict' : code };
}
export function createPrivateImageStore(files: PrivateImageFiles): ImageStore {
  return {
    async finalize(draft, id, imageRevision) {
      try { return ok(await files.promote(draft, id, imageRevision)); } catch (error) { return err(failure(error)); }
    },
    async discardDraft(draft) {
      try { return ok(files.discardDraft(draft)); } catch (error) { return err(failure(error)); }
    },
    async removeUnreferenced(image, referenced) {
      try { return ok(await files.removeStored(image, referenced)); } catch (error) { return err(failure(error)); }
    },
  };
}
