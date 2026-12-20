import { parseEnvelope,serializeEnvelope,type Envelope } from '@sentry/core';
import { sanitizeLogEnvelope } from '../src/core/infrastructure/monitoring/privateLogTransport';
import type { LogContext } from '../src/core/infrastructure/monitoring/filterManualLog';

/** Inspect the exact serialized body immediately before HTTP. No SDK init/network. */
export function inspectWireBody(body:string,context:LogContext):Envelope|null{
  try{
    const actual=parseEnvelope(body),canonical=sanitizeLogEnvelope(actual,context);
    if(!canonical || serializeEnvelope(canonical)!==body)return null;
    return actual;
  }catch{return null;}
}
