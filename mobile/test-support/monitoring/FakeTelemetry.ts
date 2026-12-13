import type { Telemetry, TelemetryEvent } from '../../src/core/contracts/telemetry';
import { validateTelemetryEvent, type ValidatedEvent } from '../../src/core/infrastructure/monitoring/validateTelemetryEvent';
/** Test-only recorder, no SDK/client/transport access. */
export class FakeTelemetry implements Telemetry {
  readonly events: ValidatedEvent[]=[];
  emit(event: TelemetryEvent) { const valid=validateTelemetryEvent(event,true); if (valid) this.events.push(valid); }
}
