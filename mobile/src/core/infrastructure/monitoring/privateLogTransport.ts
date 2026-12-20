import { createTransport, type BaseTransportOptions, type Envelope, type Transport } from '@sentry/core';
import { filterManualLog, type LogContext } from './filterManualLog';

/** Relay requires trace_id. A fixed protocol sentinel carries no SDK/user correlation. */
export const uncorrelatedLogTrace = '00000000000000000000000000000001';

/** Final SDK boundary, after enrichment. No original scope/trace/native payload survives. */
export function sanitizeLogEnvelope(envelope: Envelope, context: LogContext): Envelope | null {
  try {
    const logs = [];
    for (const [header, payload] of envelope[1]) {
      if (header.type !== 'log' || !payload || typeof payload !== 'object' || !('items' in payload) || !Array.isArray(payload.items)) continue;
      for (const row of payload.items) {
        if (!row || typeof row !== 'object' || !('timestamp' in row) || !('body' in row) || !('level' in row) || typeof row.timestamp !== 'number' || !Number.isFinite(row.timestamp) || row.timestamp < 0 || !row.attributes) continue;
        const raw: Record<string, unknown> = {};
        // SDK enrichment can add identifiers after beforeSendLog. Rebuild the
        // approved event keys only, then validate exact values/severity again.
        for (const key of ['source','error_code','engine','duration_ms','outcome','result_count','scope','imported_count',
          'sentry.environment','sentry.release','sentry.sdk.name','sentry.sdk.version']) {
          const entry = row.attributes[key];
          if (entry) {
            if (entry.type !== (typeof entry.value === 'string' ? 'string' : Number.isInteger(entry.value) ? 'integer' : 'double')) return null;
            raw[key] = entry.value;
          }
        }
        const approved = filterManualLog({ message:row.body,level:row.level,attributes:raw }, context);
        if (!approved) continue;
        const attributes: Record<string,{type:'string';value:string}|{type:'integer'|'double';value:number}> = {};
        for (const [key,value] of Object.entries(approved.attributes ?? {})) {
          if (typeof value === 'string') attributes[key]={type:'string',value};
          else if (typeof value === 'number') attributes[key]={type:Number.isInteger(value)?'integer':'double',value};
        }
        logs.push({timestamp:row.timestamp,trace_id:uncorrelatedLogTrace,level:approved.level,body:approved.message,attributes});
      }
    }
    return logs.length ? [{sdk:{name:context.sdkName,version:context.sdkVersion}}, [[
      {type:'log',item_count:logs.length,content_type:'application/vnd.sentry.items.log+json'},
      {version:2,ingest_settings:{infer_ip:'never',infer_user_agent:'never'},items:logs},
    ]]] : null;
  } catch { return null; }
}

/** Memory-only bounded SDK buffer. Offline sends are dropped, never persisted. */
export function makePrivateLogTransport(options: BaseTransportOptions, context: () => LogContext | null,
  request: typeof fetch = fetch): Transport {
  const transport = createTransport({...options,bufferSize:16}, async ({body}) => {
    if (typeof body !== 'string') throw new Error('Unsupported log envelope');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(),10000);
    try {
      const response = await request(options.url,{method:'POST',body,signal:controller.signal,
        credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/x-sentry-envelope'}});
      return {statusCode:response.status,headers:{'x-sentry-rate-limits':response.headers.get('x-sentry-rate-limits'),'retry-after':response.headers.get('retry-after')}};
    } finally {clearTimeout(timer);}
  });
  return {
    send(envelope) {
      let current: LogContext | null;
      try { current=context(); } catch { return Promise.resolve({statusCode:200}); }
      const safe=current && sanitizeLogEnvelope(envelope,current);
      return safe ? transport.send(safe) : Promise.resolve({statusCode:200});
    },
    flush: timeout => transport.flush(timeout),
  };
}
