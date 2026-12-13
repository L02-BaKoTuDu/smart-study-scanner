import type { Log } from '@sentry/core';
import { validateTelemetryEvent } from './validateTelemetryEvent';

export type LogContext = { environment: string; release: string; sdkName: string; sdkVersion: string };
/** Callback-level allowlist only; final-wire enrichment is a separate PR18 gate. */
export function filterManualLog(log: Log, context: LogContext): Log | null {
  try {
    if (typeof log.message!=='string' || !log.attributes || Object.getPrototypeOf(log.attributes)!==Object.prototype) return null;
    const metadata: Record<string,string> = { 'sentry.environment':context.environment,'sentry.release':context.release,'sentry.sdk.name':context.sdkName,'sentry.sdk.version':context.sdkVersion };
    if (Object.values(metadata).some((value) => typeof value!=='string' || !value)) return null;
    const attributes: Record<string,unknown>={};
    for (const key of Reflect.ownKeys(log.attributes)) {
      if (typeof key!=='string') return null;
      const property=Object.getOwnPropertyDescriptor(log.attributes,key);
      if (!property || !('value' in property)) return null;
      if (Object.hasOwn(metadata,key)) { if (property.value!==metadata[key]) return null; }
      else attributes[key]=property.value;
    }
    const valid=validateTelemetryEvent(log.message==='ocr.retried' && !Object.keys(attributes).length
      ? { name:log.message } : { name:log.message,attributes });
    if (!valid || valid.severity!==log.level) return null;
    return { level:valid.severity,message:valid.name,attributes:{ ...valid.attributes,...metadata } };
  } catch { return null; }
}
