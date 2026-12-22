import { monotonicClock } from '../../core/infrastructure/monitoring/monotonicClock';
import type { Telemetry } from '../../core/contracts/telemetry';
import type { OcrChangeFeed, OcrWorkPort } from '../library';
import { ForegroundOcrRunner } from './application/ForegroundOcrRunner';
import { observeOcrPorts } from './application/OcrTelemetryObserver';
import { ProcessOcr } from './domain/ProcessOcr';
import type { OcrEngine } from './domain/OcrEngine';

/** Engine-neutral composition; no Placeholder/Fake is bundled by the normal app. */
export function createOcrWorker(input: { engine: OcrEngine; work: OcrWorkPort; changes: OcrChangeFeed; owner: string; telemetry?: Telemetry }) {
  const observed=observeOcrPorts({ engine:input.engine,work:input.work,telemetry:input.telemetry,monotonic:monotonicClock });
  const process=new ProcessOcr(observed.engine,observed.work);
  const runner=new ForegroundOcrRunner(process,input.work,input.changes,input.owner);
  return Object.freeze({ process,runner });
}
