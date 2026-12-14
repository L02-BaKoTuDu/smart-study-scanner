import { GoogleMlKitOcrEngine, type OcrImageReader } from './data/GoogleMlKitOcrEngine';
import type { OcrEngine } from './domain/OcrEngine';

/** Frozen PR-04 verification composition; never imported by normal bootstrap. */
export function createNativeOcrModule(images: OcrImageReader): { engine: OcrEngine; dispose(): Promise<void> } {
  const engine = new GoogleMlKitOcrEngine(images);
  return { engine, dispose: () => engine.dispose() };
}
