import { isUuid } from '../../../core/contracts/ids';
import { isImageRef } from '../../../core/contracts/images';
import { err, ok, type Result } from '../../../core/contracts/result';
import type { ImageStore } from './ImageStore';
import type { Document, SaveInput, SaveRepository, SaveResult } from './documents';
import type { LibraryError } from './ocrWork';

export function validateSave(input: SaveInput): Result<SaveInput, LibraryError> {
  if (!input || !isUuid(input.id)) return err({ code: 'Validation', field: 'id' });
  if (!isImageRef(input.image, 'draft')) return err({ code: 'Validation', field: 'image' });
  if (input.subjectId !== null && !isUuid(input.subjectId)) return err({ code: 'Validation', field: 'subject' });
  if (typeof input.title !== 'string') return err({ code: 'Validation', field: 'title' });
  const title = input.title.normalize('NFC').trim();
  if (!title || [...title].length > 200 || title.includes('\0')) return err({ code: 'Validation', field: 'title' });
  if (input.source !== 'gallery' && input.source !== 'camera') return err({ code: 'Validation', field: 'source' });
  if (input.capturedAt !== undefined && (!Number.isSafeInteger(input.capturedAt) || input.capturedAt < 0)) return err({ code: 'Validation', field: 'capturedAt' });
  const image = Object.freeze({ kind: 'draft' as const, key: input.image.key, width: input.image.width, height: input.image.height, mimeType: input.image.mimeType });
  return ok(Object.freeze({ id: input.id, image, title, subjectId: input.subjectId, source: input.source, capturedAt: input.capturedAt }));
}
export function saveIdentity(input: SaveInput): string {
  return JSON.stringify([1, input.id, input.image.key, input.image.width, input.image.height,
    input.image.mimeType, input.title, input.subjectId, input.source, input.capturedAt ?? null]);
}

export type SaveExecution = {
  readonly result: Result<SaveResult, LibraryError>;
  readonly disposition: 'created' | 'receipt_replayed' | 'not_committed' | 'unresolved' | 'rejected';
};

/** Files finalize before SQL; ambiguous acknowledgements reconcile before compensation. */
export class SaveDocument {
  constructor(private readonly repository: SaveRepository, private readonly images: ImageStore, private readonly now: () => number) {}
  async execute(raw: SaveInput): Promise<Result<SaveResult, LibraryError>> {
    return (await this.executeWithDisposition(raw)).result;
  }
  /** Evidence comes from inside the serialized write, never a racy pre-read. */
  async executeWithDisposition(raw: SaveInput): Promise<SaveExecution> {
    const valid = validateSave(raw);
    if (!valid.ok) return { result: valid, disposition: 'rejected' };
    const input = valid.value, identity = saveIdentity(input);
    let disposition: SaveExecution['disposition'] = 'unresolved';
    try { const result = await this.repository.serialize(async (): Promise<Result<SaveResult, LibraryError>> => {
      const existing = await this.outcome(input.id, identity);
      if (existing) { disposition = 'receipt_replayed'; return existing; }
      disposition = 'not_committed';
      const timestamp = this.now();
      if (!Number.isSafeInteger(timestamp) || timestamp < 0) return err({ code: 'DatabaseUnavailable' });
      const promotion = await this.images.finalize(input.image, input.id, 1);
      if (!promotion.ok) return promotion;
      let released = false;
      const release = () => { if (!released) { released = true; promotion.value.release(); } };
      try {
        const document: Document = Object.freeze({ id: input.id, title: input.title, subjectId: input.subjectId,
          image: promotion.value.image, imageBytes: promotion.value.bytes, imageRevision: 1,
          source: input.source, capturedAt: input.capturedAt ?? null, createdAt: timestamp, updatedAt: timestamp, revision: 1 });
        let failure: LibraryError;
        try {
          disposition = 'unresolved';
          const committed = await this.repository.commit(document, identity);
          if (committed.ok) { disposition = 'created'; this.publish(); return ok({ document, disposition: 'created' }); }
          failure = committed.error;
        } catch { failure = { code: 'DatabaseUnavailable' }; }
        // A read failure exits through finally without removing potentially committed bytes.
        const reconciled = await this.outcome(input.id, identity);
        if (reconciled) { disposition = 'receipt_replayed'; if (reconciled.ok) this.publish(); return reconciled; }
        disposition = 'not_committed';
        release();
        try {
          const removed = await this.images.removeUnreferenced(promotion.value.image, () => this.repository.isImageReferenced(promotion.value.image.key));
          if (!removed.ok || !removed.value) await this.repository.queueCleanup(promotion.value.image.key, timestamp);
        } catch { /* Preserve original failure and draft; bounded orphan reconciliation may retry. */ }
        return err(failure);
      } finally { release(); }
    }); return { result, disposition }; }
    catch { return { result: err({ code: 'DatabaseUnavailable' }), disposition }; }
  }
  private publish() { try { this.repository.publish(); } catch { /* Hints never change a durable result. */ } }
  private async outcome(id: string, identity: string): Promise<Result<SaveResult, LibraryError> | null> {
    const receipt = await this.repository.receipt(id);
    if (!receipt) return null;
    if (receipt.identity !== identity) return err({ code: 'Conflict' });
    if (receipt.disposition === 'deleted') return err({ code: 'AlreadyDeleted' });
    const document = await this.repository.document(id);
    return document ? ok({ document, disposition: 'replayed' }) : err({ code: 'DatabaseUnavailable' });
  }
}
