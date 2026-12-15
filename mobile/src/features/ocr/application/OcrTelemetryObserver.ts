import type { MonotonicClock } from '../../../core/contracts/clock';
import type { Telemetry } from '../../../core/contracts/telemetry';
import type { LibraryError, OcrFailureCode, OcrWorkPort, TextOutcome } from '../../library';
import type { OcrControl, OcrEngine, OcrEngineError } from '../domain/OcrEngine';

export type OcrEngineLabel = 'mlkit_latin' | 'placeholder' | 'fake';

/** Fixed classification from the engine descriptor; arbitrary descriptor text is never transmitted. */
export function ocrEngineLabel(engine: OcrEngine): OcrEngineLabel {
  const id = engine.descriptor?.id;
  if (id === 'fake') return 'fake';
  if (typeof id === 'string' && id.startsWith('placeholder')) return 'placeholder';
  return 'mlkit_latin';
}
export function ocrErrorCode(code: OcrEngineError['code'] | OcrFailureCode): 'engine_unavailable' | 'unsupported_image' | 'recognition_failed' {
  if (code === 'Unavailable') return 'engine_unavailable';
  if (code === 'UnsupportedInput') return 'unsupported_image';
  return 'recognition_failed';
}

/**
 * Application observer around the injected ports, per monitoring §4.2.
 * It sees engine invocation and applied/stale acknowledgement without owning
 * claim, retry or persistence rules. Stale, cancelled, deleted or superseded
 * work is never reported as a failure or completion.
 */
export function observeOcrPorts(input: { engine: OcrEngine; work: OcrWorkPort; telemetry?: Telemetry; monotonic: MonotonicClock }) {
  const label = ocrEngineLabel(input.engine);
  let startedAt: number | null = null;
  const engine: OcrEngine = {
    descriptor: input.engine.descriptor,
    async recognize(request, control) {
      // t0 immediately before the actual invocation, after claim/validation.
      startedAt = input.monotonic.nowMs();
      try { input.telemetry?.emit({ name: 'ocr.started', attributes: { engine: label } }); } catch { /* Isolated. */ }
      const result = await input.engine.recognize(request, control);
      return result;
    },
  };
  // t1 immediately after the accepted terminal commit acknowledgement.
  const elapsed = () => {
    const t0 = startedAt; startedAt = null;
    if (t0 === null) return null;
    const duration = input.monotonic.nowMs() - t0;
    return Number.isFinite(duration) && duration >= 0 ? duration : null;
  };
  const work: OcrWorkPort = {
    claimNext: (owner) => input.work.claimNext(owner),
    finish: async (claim, outcome: TextOutcome) => {
      const applied = await input.work.finish(claim, outcome);
      if (applied === 'applied') {
        const duration = elapsed();
        if (duration !== null) {
          try {
            input.telemetry?.emit({ name: 'ocr.completed', attributes: { engine: label, duration_ms: duration,
              outcome: outcome.text.trim().length ? 'recognized' : 'no_text' } });
          } catch { /* Isolated. */ }
        }
      }
      return applied;
    },
    fail: async (claim, code: OcrFailureCode) => {
      const applied = await input.work.fail(claim, code);
      if (applied === 'applied') {
        const duration = elapsed();
        if (duration !== null) {
          try { input.telemetry?.emit({ name: 'ocr.failed', attributes: { engine: label, duration_ms: duration, error_code: ocrErrorCode(code) } }); }
          catch { /* Isolated. */ }
        }
      }
      return applied;
    },
    requeue: (id: string): Promise<import('../../../core/contracts/result').Result<void, LibraryError>> => input.work.requeue(id),
    recoverInterrupted: (owner) => input.work.recoverInterrupted(owner),
  };
  return { engine, work };
}

/** Cooperative control shared by one attempt; cancellation never fabricates a terminal state. */
export function ocrControl(cancelled: () => boolean): OcrControl {
  return { isCancelled: cancelled };
}
