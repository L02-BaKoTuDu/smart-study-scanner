import type { StoredImageRef } from '../../../core/contracts/images';
import type { Result } from '../../../core/contracts/result';

export type OcrEngineError = { readonly code: 'Unavailable' | 'UnsupportedInput' | 'RecognitionFailed' };
export type OcrControl = { isCancelled(): boolean };
export interface OcrEngine {
  readonly descriptor: { readonly id: string; readonly version?: string };
  recognize(input: { readonly image: StoredImageRef; readonly script: 'latin' }, control: OcrControl): Promise<Result<{ readonly text: string }, OcrEngineError>>;
}
