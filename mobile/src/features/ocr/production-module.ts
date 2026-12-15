import { GoogleMlKitOcrEngine, type OcrImageReader } from './data/GoogleMlKitOcrEngine';
import type { OcrEngine } from './domain/OcrEngine';

/**
 * Explicit real-engine factory for the M7 production binding. It is intentionally
 * not referenced by the normal bootstrap yet: PlaceholderOcrEngine stays the
 * normal composition until the external engine delivery is accepted at M7.
 *
 * The caller injects the reader of the same application graph, so the engine
 * leases only app-owned private images. Disposal is idempotent and waits for an
 * in-flight recognition to release its lease.
 */
export function createMlKitOcrModule(images: OcrImageReader): { engine: OcrEngine; dispose(): Promise<void> } {
  const engine = new GoogleMlKitOcrEngine(images);
  return Object.freeze({ engine, dispose: () => engine.dispose() });
}
