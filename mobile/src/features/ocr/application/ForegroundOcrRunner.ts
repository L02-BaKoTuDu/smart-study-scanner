import type { OcrChangeFeed, OcrWorkPort } from '../../library';
import type { ProcessOcr, ProcessOcrResult } from '../domain/ProcessOcr';
import type { OcrControl } from '../domain/OcrEngine';

/** One wake drains at most this many claims; a huge queue resumes on the next hint or foreground. */
export const MAX_ATTEMPTS_PER_WAKE = 25;

/**
 * One application-scoped foreground worker. It is created once by the graph,
 * never by a render, screen mount or effect replay. Claims are sequential, so a
 * single in-flight recognition is possible by construction.
 *
 * After a terminal engine failure it stops instead of busy-retrying: an engine
 * that is always unavailable must not spin. Explicit Retry (a change fact) wakes it.
 */
export class ForegroundOcrRunner {
  private active = false;
  private stopped = false;
  private cancelled = false;
  private draining = false;
  private wakePending = false;
  private running: Promise<void> | null = null;
  private unsubscribe: (() => void) | null = null;
  private readonly control: OcrControl = { isCancelled: () => this.cancelled };

  constructor(private readonly process: ProcessOcr, private readonly work: OcrWorkPort,
    private readonly changes: OcrChangeFeed, private readonly owner: string) {}

  /** Recovers this process's view of abandoned claims, then begins draining if active. */
  async start(options: { initiallyActive: boolean }): Promise<void> {
    if (this.stopped) return;
    this.unsubscribe ??= this.changes.subscribe(change => { if (change.reason !== 'terminal') this.wake(); });
    try { await this.work.recoverInterrupted(this.owner); } catch { /* Bounded recovery retries on the next launch. */ }
    this.active = options.initiallyActive;
    if (this.active) this.wake();
  }
  wake() {
    if (this.stopped || !this.active) return;
    if (this.draining) { this.wakePending = true; return; }
    this.wakePending = false;
    this.cancelled = false;
    this.draining = true;
    this.running = this.drain().finally(() => {
      this.draining = false;
      this.running = null;
      if (this.wakePending) this.wake();
    });
  }
  pause() { this.active = false; }
  resume() { if (this.stopped) return; this.active = true; this.wake(); }
  /** Awaits the current drain without cancelling it; resolves immediately when idle. */
  async settled(): Promise<void> { while (this.running) await this.running; }
  /**
   * Continue after per-document outcomes, but stop when the engine itself is
   * unavailable so an always-failing engine cannot spin through the queue.
   */
  private eligible(result: ProcessOcrResult) {
    return result.kind === 'completed' || result.kind === 'stale' || (result.kind === 'failed' && result.code !== 'Unavailable');
  }
  private async drain() {
    let attempts = 0;
    try {
      while (this.active && !this.cancelled && attempts < MAX_ATTEMPTS_PER_WAKE) {
        attempts += 1;
        const result = await this.process.runOnce(this.owner, this.control);
        if (!this.eligible(result)) return;
      }
    } catch { /* A storage/engine fault leaves durable state for recovery; no fabricated terminal. */ }
  }
  /** Idempotent: stops claims, cooperatively cancels the in-flight call and awaits it. */
  async stop(): Promise<void> {
    this.stopped = true;
    this.active = false;
    this.cancelled = true;
    this.unsubscribe?.();
    this.unsubscribe = null;
    await this.running;
  }
}
