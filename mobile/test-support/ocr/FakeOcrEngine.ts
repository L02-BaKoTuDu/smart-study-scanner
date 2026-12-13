import { isImageRef } from '../../src/core/contracts/images';
import { err, ok, type Result } from '../../src/core/contracts/result';
import type { OcrControl, OcrEngine, OcrEngineError } from '../../src/features/ocr';

export type FakeStep =
  | { readonly kind: 'success'; readonly text: string }
  | { readonly kind: 'failure'; readonly code: OcrEngineError['code'] }
  | { readonly kind: 'deferred'; readonly result: Promise<Result<{ text: string }, OcrEngineError>>; started?(): void };

/** Test-only scripted engine. No native module, network, timer or user-title lookup. */
export class FakeOcrEngine implements OcrEngine {
  readonly descriptor = { id: 'fake', version: '1' } as const;
  readonly calls: string[] = [];
  private readonly positions = new Map<string, number>();
  constructor(private readonly scripts: ReadonlyMap<string, readonly FakeStep[]>) {}

  async recognize(input: Parameters<OcrEngine['recognize']>[0], control: OcrControl): ReturnType<OcrEngine['recognize']> {
    if (control.isCancelled()) return err({ code: 'Unavailable' });
    if (input.script !== 'latin' || !isImageRef(input.image, 'stored')) return err({ code: 'UnsupportedInput' });
    const key = input.image.key;
    const position = this.positions.get(key) ?? 0;
    const step = this.scripts.get(key)?.[position];
    this.calls.push(key);
    if (!step) return err({ code: 'Unavailable' });
    this.positions.set(key, position + 1);
    if (step.kind === 'deferred') step.started?.();
    const result = step.kind === 'deferred' ? await step.result :
      step.kind === 'failure' ? err({ code: step.code }) : ok({ text: step.text });
    return control.isCancelled() ? err({ code: 'Unavailable' }) : result;
  }
}
