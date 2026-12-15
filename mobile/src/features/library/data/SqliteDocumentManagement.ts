import { isUuid } from '../../../core/contracts/ids';
import { err, ok, type Result } from '../../../core/contracts/result';
import { foldText } from '../../../core/text/foldText';
import { normalizeDocumentTitle, type DocumentEdit, type DocumentManagement, type DocumentVersion } from '../domain/documents';
import type { LibraryError } from '../domain/ocrWork';
import { safeDatabaseFailure, type SqliteLibrary } from './SqliteLibrary';

type CollectImage = (key: string, referenced: () => Promise<boolean>) => Promise<boolean>;
type Current = { revision: number; title: string; subject_id: string | null; image_key: string; updated_at: number };

export class SqliteDocumentManagement implements DocumentManagement {
  private cleanup: Promise<void> | null = null;
  private cleanupRequested = false;

  constructor(private readonly library: SqliteLibrary, private readonly now: () => number, private readonly collectImage: CollectImage) {}

  private valid(input: DocumentVersion) {
    return input && isUuid(input.id) && Number.isSafeInteger(input.revision) && input.revision >= 1;
  }

  async edit(input: DocumentEdit): Promise<Result<void, LibraryError>> {
    if (!this.valid(input)) return err({ code: 'Validation', field: 'id' });
    const title = normalizeDocumentTitle(input.title);
    if (!title) return err({ code: 'Validation', field: 'title' });
    const { id, revision, subjectId } = input;
    if (subjectId !== null && !isUuid(subjectId)) return err({ code: 'Validation', field: 'subject' });
    return this.change(async () => this.library.database.exclusive(async (tx): Promise<Result<boolean, LibraryError>> => {
      const row = await tx.get<Current>('SELECT revision,title,subject_id,updated_at FROM documents WHERE id=?', [id]);
      if (!row) return err({ code: 'NotFound' });
      if (row.revision !== revision) return err({ code: 'Conflict' });
      if (row.title === title && row.subject_id === subjectId) return ok(false);
      if (subjectId !== null && !await tx.get('SELECT id FROM subjects WHERE id=?', [subjectId])) return err({ code: 'Validation', field: 'subject' });
      const updated = await tx.run('UPDATE documents SET title=?,subject_id=?,updated_at=?,revision=revision+1 WHERE id=? AND revision=?',
        [title, subjectId, Math.max(row.updated_at, this.timestamp()), id, revision]);
      if (updated.changes !== 1) return err({ code: 'Conflict' });
      if (row.title !== title) {
        const indexed = await tx.run('UPDATE search_projection SET title_folded=? WHERE document_id=?', [foldText(title), id]);
        if (indexed.changes !== 1) throw new Error('Document search projection missing');
      }
      return ok(true);
    }));
  }

  async delete(input: DocumentVersion): Promise<Result<void, LibraryError>> {
    if (!this.valid(input)) return err({ code: 'Validation', field: 'id' });
    const { id, revision } = input;
    const result = await this.change(async () => this.library.database.exclusive(async (tx): Promise<Result<boolean, LibraryError>> => {
      const row = await tx.get<Current>('SELECT revision,image_key FROM documents WHERE id=?', [id]);
      if (!row) {
        const receipt = await tx.get<{ disposition: string }>('SELECT disposition FROM save_receipts WHERE id=?', [id]);
        return receipt?.disposition === 'deleted' ? ok(false) : err({ code: 'NotFound' });
      }
      if (row.revision !== revision) return err({ code: 'Conflict' });
      const receipt = await tx.run("UPDATE save_receipts SET disposition='deleted' WHERE id=? AND disposition='saved'", [id]);
      if (receipt.changes !== 1) throw new Error('Document receipt missing');
      const removed = await tx.run('DELETE FROM documents WHERE id=? AND revision=?', [id, revision]);
      if (removed.changes !== 1) throw new Error('Document revision changed during deletion');
      await tx.run('INSERT OR IGNORE INTO file_gc(image_key,queued_at) VALUES(?,?)', [row.image_key, this.timestamp()]);
      return ok(true);
    }));
    if (result.ok) this.requestCollection();
    return result;
  }

  private timestamp() {
    const now = this.now();
    if (!Number.isSafeInteger(now) || now < 0) throw new Error('Invalid document clock');
    return now;
  }

  private async change(write: () => Promise<Result<boolean, LibraryError>>): Promise<Result<void, LibraryError>> {
    try {
      const result = await this.library.serialize(write);
      if (!result.ok) return result;
      if (result.value) this.library.publish();
      return ok(undefined);
    } catch (error) { return err(safeDatabaseFailure(error)); }
  }

  requestCollection(): void {
    this.cleanupRequested = true;
    void this.collect();
  }

  async collect(): Promise<void> {
    if (!this.cleanup) this.cleanup = this.drainCollection().finally(() => { this.cleanup = null; });
    await this.cleanup;
    if (this.cleanupRequested) await this.collect();
  }

  private async drainCollection() {
    this.cleanupRequested = false;
    await this.library.serialize(async () => {
      const queue = await this.library.database.all<{ image_key: string }>('SELECT image_key FROM file_gc ORDER BY attempts,queued_at,image_key LIMIT 20');
      for (const { image_key: key } of queue) {
        let removed = false;
        try { removed = await this.collectImage(key, () => this.library.isImageReferenced(key)); }
        catch { /* Keep the durable intent for a later pass. */ }
        if (removed) await this.library.database.run('DELETE FROM file_gc WHERE image_key=?', [key]);
        else await this.library.database.run('UPDATE file_gc SET attempts=attempts+1 WHERE image_key=?', [key]);
      }
    }).catch(() => { /* Startup, resume or a later lease release can retry. */ });
  }
}
