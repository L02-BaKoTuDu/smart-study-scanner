import { monotonicClock } from '../../core/infrastructure/monitoring/monotonicClock';
import type { Telemetry } from '../../core/contracts/telemetry';
import type { OcrChangeFeed, OcrWorkPort } from '../library';
import { ForegroundOcrRunner } from './application/ForegroundOcrRunner';
import { observeOcrPorts } from './application/OcrTelemetryObserver';
import { ProcessOcr } from './domain/ProcessOcr';
import { PlaceholderOcrEngine } from './data/PlaceholderOcrEngine';
import type { OcrEngine } from './domain/OcrEngine';

/** Normal composition has no transitive native or Fake engine import. */
export function createOcrModule(): { readonly engine: OcrEngine } {
  return Object.freeze({ engine: new PlaceholderOcrEngine() });
}

/**
 * Composition for the single foreground OCR worker. The engine is supplied by
 * bootstrap (Placeholder in the normal app, Fake only in the isolated test app).
 * Nothing here is constructed by a render or screen mount.
 */
export function createOcrWorker(input: { engine: OcrEngine; work: OcrWorkPort; changes: OcrChangeFeed; owner: string; telemetry?: Telemetry }) {
  const observed = observeOcrPorts({ engine: input.engine, work: input.work, telemetry: input.telemetry, monotonic: monotonicClock });
  const process = new ProcessOcr(observed.engine, observed.work);
  const runner = new ForegroundOcrRunner(process, input.work, input.changes, input.owner);
  return Object.freeze({ process, runner });
}
