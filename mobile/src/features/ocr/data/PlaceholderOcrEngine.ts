import { err } from '../../../core/contracts/result';
import type { OcrEngine } from '../domain/OcrEngine';

/** Capture remains usable while the separately owned engine is unavailable. */
export class PlaceholderOcrEngine implements OcrEngine {
  readonly descriptor = Object.freeze({ id: 'placeholder-unavailable' });
  readonly recognize: OcrEngine['recognize'] = async () => err({ code: 'Unavailable' });
}
