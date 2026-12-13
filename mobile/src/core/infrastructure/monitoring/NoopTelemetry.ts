import type { Telemetry } from '../../contracts/telemetry';
export const noopTelemetry: Telemetry = Object.freeze({ emit: () => undefined });
