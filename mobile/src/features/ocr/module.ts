import { PlaceholderOcrEngine } from './data/PlaceholderOcrEngine';
import type { OcrEngine } from './domain/OcrEngine';

/** Normal composition has no transitive native or Fake engine import. */
export function createOcrModule(): { readonly engine: OcrEngine } {
  return Object.freeze({ engine: new PlaceholderOcrEngine() });
}
