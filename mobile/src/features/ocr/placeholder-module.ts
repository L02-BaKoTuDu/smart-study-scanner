import { PlaceholderOcrEngine } from './data/PlaceholderOcrEngine';
import type { OcrEngine } from './domain/OcrEngine';

/** Historical M6 fixture only; normal composition imports module.ts. */
export function createOcrModule(): { readonly engine: OcrEngine } {
  return Object.freeze({ engine:new PlaceholderOcrEngine() });
}
