import type { OcrClaim, OcrFailureCode, OcrWorkPort, TextOutcome, LibraryError } from '../../src/features/library';
import { err, ok, type Result } from '../../src/core/contracts/result';

type Row = { claim: OcrClaim; state: 'pending' | 'processing' | 'completed' | 'no_text' | 'failed'; owner?: string; outcome?: TextOutcome; failure?: OcrFailureCode };

/** Contract fixture, not production persistence or proof of SQLite/native behavior. */
export class InMemoryOcrWork implements OcrWorkPort {
  readonly rows = new Map<string, Row>();
  private attempts = 0;
  constructor(claims: readonly OcrClaim[]) {
    for (const claim of claims) this.rows.set(claim.documentId, { claim, state: 'pending' });
  }
  async claimNext(owner: string): Promise<Result<OcrClaim | null, LibraryError>> {
    const row = [...this.rows.values()].find((item) => item.state === 'pending');
    if (!row) return ok(null);
    this.attempts += 1;
    row.claim = { ...row.claim, attemptId: `00000000-0000-4000-8000-${String(this.attempts).padStart(12, '0')}` };
    row.state = 'processing';
    row.owner = owner;
    return ok(row.claim);
  }
  private current(claim: OcrClaim) {
    const row = this.rows.get(claim.documentId);
    return row?.state === 'processing' && row.claim.attemptId === claim.attemptId && row.claim.imageRevision === claim.imageRevision ? row : null;
  }
  async finish(claim: OcrClaim, outcome: TextOutcome): Promise<'applied' | 'stale'> {
    const row = this.current(claim);
    if (!row) return 'stale';
    row.outcome = outcome;
    row.state = outcome.text.trim() ? 'completed' : 'no_text';
    return 'applied';
  }
  async fail(claim: OcrClaim, code: OcrFailureCode): Promise<'applied' | 'stale'> {
    const row = this.current(claim);
    if (!row) return 'stale';
    row.failure = code;
    row.state = 'failed';
    return 'applied';
  }
  async requeue(id: string): Promise<Result<void, LibraryError>> {
    const row = this.rows.get(id);
    if (!row) return err({ code: 'NotFound' });
    if (row.state === 'completed') return err({ code: 'Conflict' });
    if (row.state === 'failed' || row.state === 'no_text') row.state = 'pending';
    return ok(undefined);
  }
  async recoverInterrupted(owner: string): Promise<Result<number, LibraryError>> {
    let count = 0;
    for (const row of this.rows.values()) {
      if (row.state === 'processing' && row.owner !== owner) { row.state = 'pending'; count += 1; }
    }
    return ok(count);
  }
}
