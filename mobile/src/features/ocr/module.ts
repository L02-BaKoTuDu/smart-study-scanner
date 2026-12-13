import { GoogleMlKitOcrEngine, type OcrImageReader } from './data/GoogleMlKitOcrEngine';
import type { OcrEngine } from './domain/OcrEngine';

/** Composition-only factory. Ordinary product composition is not activated yet. */
export function createNativeOcrModule(images: OcrImageReader): { engine: OcrEngine; dispose(): Promise<void> } {
  const engine = new GoogleMlKitOcrEngine(images);
  return { engine, dispose: () => engine.dispose() };
}
