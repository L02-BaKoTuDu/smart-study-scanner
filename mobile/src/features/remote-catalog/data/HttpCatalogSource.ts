import { err, ok, type Result } from '../../../core/contracts/result';
import { validCatalogSubject, type CatalogSubject } from '../../library';
import type { CatalogError, CatalogSource } from '../domain/Catalog';

export function parseCatalog(raw: unknown): readonly CatalogSubject[] | null {
  if (!raw || typeof raw !== 'object') return null;
  const envelope = raw as {success?:unknown;data?:unknown};
  if (envelope.success !== true || !Array.isArray(envelope.data) || envelope.data.length > 100) return null;
  const items: CatalogSubject[] = [];
  for (const row of envelope.data) {
    if (!row || typeof row !== 'object') return null;
    const item = {externalId:typeof row.id==='string'?row.id.toLowerCase():row.id,name:row.name,code:row.code,color:row.color,description:row.description};
    if (!validCatalogSubject(item)) return null;
    items.push(Object.freeze(item));
  }
  return new Set(items.map(item=>item.externalId)).size === items.length ? Object.freeze(items) : null;
}
export class HttpCatalogSource implements CatalogSource {
  constructor(private readonly baseUrl: string, private readonly request: typeof fetch = fetch, private readonly timeoutMs = 15000) {}
  async load(signal: AbortSignal): Promise<Result<readonly CatalogSubject[], CatalogError>> {
    if (signal.aborted) return err('Cancelled');
    if (!/^https:\/\/[^/?#@]+(?:\/[^?#]*)?$/.test(this.baseUrl)) return err('Unavailable');
    const controller = new AbortController();
    let timedOut = false;
    let rejectDeadline: () => void = () => undefined;
    const deadline = new Promise<never>((_resolve,reject) => {rejectDeadline=()=>reject(new Error('Request stopped'));});
    const abort = () => { controller.abort(); rejectDeadline(); };
    signal.addEventListener('abort',abort,{once:true});
    const timer = setTimeout(()=>{timedOut=true;abort();},this.timeoutMs);
    try {
      const response = await Promise.race([deadline,this.request(this.baseUrl.replace(/\/$/,'')+'/api/subjects',{method:'GET',signal:controller.signal,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'})]);
      if (signal.aborted) return err('Cancelled');
      if (timedOut) return err('Timeout');
      if (!response.ok) return err('Server');
      const text = await Promise.race([deadline,response.text()]);
      if (signal.aborted) return err('Cancelled');
      if (timedOut) return err('Timeout');
      if (text.length > 256000) return err('InvalidResponse');
      let data: unknown;
      try {data=JSON.parse(text);} catch {return err('InvalidResponse');}
      const items=parseCatalog(data);
      return items ? ok(items) : err('InvalidResponse');
    } catch {return err(signal.aborted?'Cancelled':timedOut?'Timeout':'Offline');}
    finally {controller.abort();clearTimeout(timer);signal.removeEventListener('abort',abort);}
  }
}
