import type { Telemetry, TelemetryEvent } from '../../contracts/telemetry';
import { validateTelemetryEvent } from './validateTelemetryEvent';

export interface ManualLogger {
  info(message: string, attributes: Record<string,string | number>): unknown;
  warn(message: string, attributes: Record<string,string | number>): unknown;
}
/** The SDK logger is explicitly supplied only by the approved app boundary. */
export class SentryTelemetry implements Telemetry {
  constructor(private readonly logger: ManualLogger) {}
  emit(event: TelemetryEvent): void {
    try {
      const valid=validateTelemetryEvent(event);
      if (!valid) return;
      const result=this.logger[valid.severity](valid.name,{ ...valid.attributes });
      // Some adapters can reject asynchronously; never let this affect an operation.
      if (result && typeof result==='object' && 'then' in result) void Promise.resolve(result).catch(() => undefined);
    } catch { /* No recursive reporting and no business-operation failure. */ }
  }
}
