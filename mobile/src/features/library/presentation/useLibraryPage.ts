import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { Result } from '../../../core/contracts/result';
import type { LibraryError } from '../domain/ocrWork';

type Page<T,C>={ readonly items:readonly T[]; readonly next:C | null };
type State<T,C>={ kind:'loading' } | { kind:'error' } | { kind:'ready'; items:readonly T[]; next:C | null; moreBusy:boolean; moreError:boolean };
/** Bounded pages; new scopes, refreshes and unmounts invalidate older responses. */
export function useLibraryPage<T extends { readonly id:string },C>(load:(after:C | null) => Promise<Result<Page<T,C>,LibraryError>>,subscribe:(listener:() => void) => () => void) {
  const [snapshot,setSnapshot]=useState<{ load:typeof load; state:State<T,C> }>({ load,state:{ kind:'loading' } });
  const actions=useRef<{ refresh:() => void; more:() => void } | null>(null);
  useEffect(() => {
    let alive=true, generation=0, busy=false, items:readonly T[]=[], next:C | null=null, depth=0;
    const update=(state:State<T,C>) => { if (alive) setSnapshot({ load,state }); };
    async function request(append:boolean) {
      if (!alive || (append && (busy || next===null))) return;
      const token=++generation, cursor=append ? next : null; busy=true;
      if (append) update({ kind:'ready',items,next,moreBusy:true,moreError:false });
      else if (!depth) update({ kind:'loading' });
      try {
        const loaded = append ? [...items] : [];
        const ids = new Set(loaded.map(item => item.id));
        const count = append ? 1 : Math.max(depth, 1);
        let after = cursor;
        let fetched = 0;
        do {
          const result = await load(after);
          if (!alive || generation !== token) return;
          if (!result.ok) throw new Error('Library page unavailable');
          for (const item of result.value.items) if (!ids.has(item.id)) { ids.add(item.id); loaded.push(item); }
          after = result.value.next;
          fetched += 1;
        } while (after !== null && fetched < count);
        depth = append ? depth + fetched : fetched;
        items = loaded;
        next = after;
        update({ kind:'ready',items,next,moreBusy:false,moreError:false });
      } catch { if (alive && generation===token) update(append ? { kind:'ready',items,next,moreBusy:false,moreError:true } : { kind:'error' }); }
      finally { if (generation===token) busy=false; }
    }
    const refresh=() => { void request(false); };
    actions.current={ refresh,more:() => { void request(true); } };
    const unsubscribe=subscribe(refresh);
    const lifecycle=AppState.addEventListener('change',(state) => { if (state==='active') refresh(); });
    refresh();
    return () => { alive=false; generation++; actions.current=null; unsubscribe(); lifecycle.remove(); };
  },[load,subscribe]);
  return { state:snapshot.load===load ? snapshot.state : { kind:'loading' as const },retry:useCallback(() => actions.current?.refresh(),[]),more:useCallback(() => actions.current?.more(),[]) };
}
