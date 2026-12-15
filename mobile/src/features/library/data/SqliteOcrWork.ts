import { isUuid, type IdGenerator } from '../../../core/contracts/ids';
import { foldText } from '../../../core/text/foldText';
import { err, ok, type Result } from '../../../core/contracts/result';
import type { SqlDatabase } from '../../../core/infrastructure/database/SqlDatabase';
import type { WriteCoordinator } from '../../../core/infrastructure/database/WriteCoordinator';
import { MAX_OCR_RECOVERIES, type OcrChange, type OcrChangeFeed, type OcrClaim, type OcrFailureCode, type OcrWorkPort, type TextOutcome } from '../domain/ocrWork';
import type { LibraryError } from '../domain/ocrWork';
import { safeDatabaseFailure } from './SqliteLibrary';

/** Upper bound for one recognized text; a larger value is rejected rather than silently truncated. */
export const MAX_OCR_TEXT = 1_000_000;
const engineName = (value: unknown): value is string => typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/.test(value);

type ClaimRow = {
  readonly image_key: string; readonly image_width: number; readonly image_height: number;
  readonly image_mime: 'image/jpeg' | 'image/png'; readonly image_revision: number;
};

/**
 * Library-owned durable OCR work. Claims and terminal writes are conditional
 * transactions; no transaction is held across recognition. Post-commit changes
 * carry only a document ID and a reason.
 */
export class SqliteOcrWork implements OcrWorkPort, OcrChangeFeed {
  private readonly listeners = new Set<(change: OcrChange) => void>();
  constructor(private readonly database: SqlDatabase, private readonly writes: WriteCoordinator,
    private readonly ids: IdGenerator, private readonly now: () => number, private readonly notify: () => void) {}

  private time(): number {
    const value = this.now();
    if (!Number.isSafeInteger(value) || value < 0) throw new Error('Invalid clock');
    return value;
  }
  subscribe(listener: (change: OcrChange) => void) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
  saved(documentId: string) { this.publish({ documentId, reason: 'saved' }, false); }
  private publish(change: OcrChange, invalidate = true) {
    for (const listener of [...this.listeners]) { try { listener(change); } catch { /* Hints are isolated. */ } }
    if (invalidate) try { this.notify(); } catch { /* Hints never change a durable result. */ }
  }

  async claimNext(owner: string): Promise<Result<OcrClaim | null, LibraryError>> {
    if (!isUuid(owner)) return err({ code: 'Validation', field: 'id' });
    const attemptId = this.ids.next();
    if (!isUuid(attemptId)) return err({ code: 'Validation', field: 'id' });
    let startedAt: number;
    try { startedAt = this.time(); } catch { return err({ code: 'DatabaseUnavailable' }); }
    try {
      return await this.writes.run(() => this.database.exclusive(async (tx): Promise<Result<OcrClaim | null, LibraryError>> => {
        // Oldest saved document first; the image must still be the current revision.
        const candidate = await tx.get<{ id: string }>(`SELECT d.id FROM ocr_records o JOIN documents d ON d.id=o.document_id
          WHERE o.state='pending' AND o.image_revision=d.image_revision ORDER BY d.created_at,d.id LIMIT 1`);
        if (!candidate) return ok(null);
        const claimed = await tx.run(`UPDATE ocr_records SET state='processing',attempt_id=?,processing_owner=?,started_at=?,
          attempt_count=attempt_count+1,failure_code=NULL
          WHERE document_id=? AND state='pending' AND image_revision=(SELECT image_revision FROM documents WHERE id=?)`,
        [attemptId, owner, startedAt, candidate.id, candidate.id]);
        if (claimed.changes !== 1) return ok(null);
        const row = await tx.get<ClaimRow>('SELECT image_key,image_width,image_height,image_mime,image_revision FROM documents WHERE id=?', [candidate.id]);
        if (!row) throw new Error('Claimed document unavailable');
        return ok(Object.freeze({ documentId: candidate.id, imageRevision: row.image_revision, attemptId,
          image: Object.freeze({ kind: 'stored' as const, key: row.image_key, width: row.image_width, height: row.image_height, mimeType: row.image_mime }) }));
      }));
    } catch (error) { return err(safeDatabaseFailure(error)); }
  }

  private guarded(claim: OcrClaim) {
    return [claim.documentId, claim.attemptId, claim.imageRevision];
  }
  private validClaim(claim: OcrClaim) {
    return !!claim && isUuid(claim.documentId) && isUuid(claim.attemptId) && Number.isSafeInteger(claim.imageRevision) && claim.imageRevision >= 1;
  }

  async finish(claim: OcrClaim, outcome: TextOutcome): Promise<'applied' | 'stale'> {
    if (!this.validClaim(claim) || !outcome || typeof outcome.text !== 'string' || outcome.text.length > MAX_OCR_TEXT ||
      !engineName(outcome.engineId) || (outcome.engineVersion !== undefined && !engineName(outcome.engineVersion))) return 'stale';
    const text = outcome.text.trim().length > 0 ? outcome.text : '';
    const state = text ? 'completed' : 'no_text';
    const finishedAt = this.time();
    const applied = await this.writes.run(() => this.database.exclusive(async (tx) => {
      const updated = await tx.run(`UPDATE ocr_records SET state=?,text=?,engine_id=?,engine_version=?,finished_at=?,
        ocr_revision=ocr_revision+1,attempt_id=NULL,processing_owner=NULL,failure_code=NULL
        WHERE document_id=? AND state='processing' AND attempt_id=? AND image_revision=?
        AND image_revision=(SELECT image_revision FROM documents WHERE id=?)`,
      [state, text, outcome.engineId, outcome.engineVersion ?? null, finishedAt, ...this.guarded(claim), claim.documentId]);
      if (updated.changes !== 1) return 'stale' as const;
      // Same transaction as the status/text write; the FTS triggers follow the projection.
      await tx.run('UPDATE search_projection SET ocr_folded=? WHERE document_id=?', [text ? foldText(text) : '', claim.documentId]);
      return 'applied' as const;
    }));
    if (applied === 'applied') this.publish({ documentId: claim.documentId, reason: 'terminal' });
    return applied;
  }

  async fail(claim: OcrClaim, safeCode: OcrFailureCode): Promise<'applied' | 'stale'> {
    if (!this.validClaim(claim) || !['Unavailable', 'UnsupportedInput', 'RecognitionFailed', 'Interrupted'].includes(safeCode)) return 'stale';
    const finishedAt = this.time();
    const applied = await this.writes.run(() => this.database.exclusive(async (tx) => {
      const updated = await tx.run(`UPDATE ocr_records SET state='failed',failure_code=?,finished_at=?,text=NULL,engine_id=NULL,engine_version=NULL,
        ocr_revision=ocr_revision+1,attempt_id=NULL,processing_owner=NULL
        WHERE document_id=? AND state='processing' AND attempt_id=? AND image_revision=?
        AND image_revision=(SELECT image_revision FROM documents WHERE id=?)`,
      [safeCode, finishedAt, ...this.guarded(claim), claim.documentId]);
      if (updated.changes !== 1) return 'stale' as const;
      await tx.run("UPDATE search_projection SET ocr_folded='' WHERE document_id=?", [claim.documentId]);
      return 'applied' as const;
    }));
    if (applied === 'applied') this.publish({ documentId: claim.documentId, reason: 'terminal' });
    return applied;
  }

  async requeue(id: string): Promise<Result<void, LibraryError>> {
    if (!isUuid(id)) return err({ code: 'Validation', field: 'id' });
    try {
      const outcome = await this.writes.run(() => this.database.exclusive(async (tx) => {
        // Only a terminal retryable state moves back; pending/processing/completed taps are idempotent rejects.
        const updated = await tx.run(`UPDATE ocr_records SET state='pending',failure_code=NULL,attempt_id=NULL,processing_owner=NULL,
          started_at=NULL,finished_at=NULL WHERE document_id=? AND state IN ('failed','no_text')`, [id]);
        if (updated.changes === 1) return 'accepted' as const;
        return await tx.get('SELECT document_id FROM ocr_records WHERE document_id=?', [id]) ? 'rejected' as const : 'missing' as const;
      }));
      if (outcome === 'accepted') { this.publish({ documentId: id, reason: 'explicit_retry' }); return ok(undefined); }
      return err(outcome === 'missing' ? { code: 'NotFound' } : { code: 'Conflict' });
    } catch (error) { return err(safeDatabaseFailure(error)); }
  }

  async recoverInterrupted(owner: string): Promise<Result<number, LibraryError>> {
    if (!isUuid(owner)) return err({ code: 'Validation', field: 'id' });
    let recoveredAt: number;
    try { recoveredAt = this.time(); } catch { return err({ code: 'DatabaseUnavailable' }); }
    try {
      const handled = await this.writes.run(() => this.database.exclusive(async (tx) => {
        // Only another process's claims; a live in-flight task of this owner is never expired.
        const rows = await tx.all<{ document_id: string; recovery_count: number }>(
          "SELECT document_id,recovery_count FROM ocr_records WHERE state='processing' AND processing_owner<>? ORDER BY document_id", [owner]);
        const handled: string[] = [];
        for (const row of rows) {
          const next = row.recovery_count + 1;
          const exhausted = next >= MAX_OCR_RECOVERIES;
          const updated = await tx.run(exhausted
            ? "UPDATE ocr_records SET state='failed',failure_code='Interrupted',finished_at=?,recovery_count=?,attempt_id=NULL,processing_owner=NULL WHERE document_id=? AND state='processing' AND processing_owner<>?"
            // Keep the original image and text columns; only the OCR status changes.
            : "UPDATE ocr_records SET state='pending',recovery_count=?,attempt_id=NULL,processing_owner=NULL,started_at=NULL WHERE document_id=? AND state='processing' AND processing_owner<>?",
          exhausted ? [recoveredAt, next, row.document_id, owner] : [next, row.document_id, owner]);
          if (updated.changes === 1) handled.push(row.document_id);
        }
        return handled;
      }));
      for (const documentId of handled) this.publish({ documentId, reason: 'recovered' });
      return ok(handled.length);
    } catch (error) { return err(safeDatabaseFailure(error)); }
  }
}
