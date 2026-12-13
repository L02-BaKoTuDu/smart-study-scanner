import { isUuid } from '../../../core/contracts/ids';
import { isImageRef } from '../../../core/contracts/images';
import type { OcrWorkPort, OcrFailureCode } from '../../library';
import type { OcrControl, OcrEngine } from './OcrEngine';

export type ProcessOcrResult =
  | { readonly kind: 'idle' | 'cancelled' | 'stale' | 'invalid_claim' | 'storage_error' }
  | { readonly kind: 'completed'; readonly outcome: 'recognized' | 'no_text' }
  | { readonly kind: 'failed'; readonly code: OcrFailureCode };

/** One foreground attempt. Scheduling/recovery and telemetry belong outside Domain. */
export class ProcessOcr {
  constructor(private readonly engine: OcrEngine, private readonly work: OcrWorkPort) {}

  async runOnce(owner: string, control: OcrControl): Promise<ProcessOcrResult> {
    if (!isUuid(owner)) return { kind: 'invalid_claim' };
    if (control.isCancelled()) return { kind: 'cancelled' };
    try {
      const next = await this.work.claimNext(owner);
      if (!next.ok) return { kind: 'storage_error' };
      const claim = next.value;
      if (!claim) return { kind: 'idle' };
      if (!isUuid(claim.documentId) || !isUuid(claim.attemptId) || !Number.isSafeInteger(claim.imageRevision) ||
        claim.imageRevision < 1 || !isImageRef(claim.image, 'stored')) return { kind: 'invalid_claim' };
      if (control.isCancelled()) return { kind: 'cancelled' };
      let result;
      try {
        result = await this.engine.recognize({ image: claim.image, script: 'latin' }, control);
      } catch {
        // Do not retain or expose an adapter exception's path/content/cause.
        result = { ok: false as const, error: { code: 'RecognitionFailed' as const } };
      }
      if (control.isCancelled()) return { kind: 'cancelled' };
      if (!result.ok) {
        const code = ['Unavailable', 'UnsupportedInput', 'RecognitionFailed'].includes(result.error.code)
          ? result.error.code : 'RecognitionFailed';
        const applied = await this.work.fail(claim, code);
        return applied === 'applied' ? { kind: 'failed', code } : { kind: 'stale' };
      }
      if (typeof result.value.text !== 'string') {
        const applied = await this.work.fail(claim, 'RecognitionFailed');
        return applied === 'applied' ? { kind: 'failed', code: 'RecognitionFailed' } : { kind: 'stale' };
      }
      const hasText = result.value.text.trim().length > 0;
      const applied = await this.work.finish(claim, {
        text: hasText ? result.value.text : '', engineId: this.engine.descriptor.id,
        ...(this.engine.descriptor.version ? { engineVersion: this.engine.descriptor.version } : {}),
      });
      return applied === 'stale' ? { kind: 'stale' } : { kind: 'completed', outcome: hasText ? 'recognized' : 'no_text' };
    } catch {
      // No fabricated terminal state if claiming or persistence fails.
      return { kind: 'storage_error' };
    }
  }
}
