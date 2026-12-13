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
    let alive=true, generation=0, busy=false, items:readonly T[]=[], next:C | null=null;
    const update=(state:State<T,C>) => { if (alive) setSnapshot({ load,state }); };
    async function request(append:boolean) {
      if (!alive || (append && (busy || next===null))) return;
      const token=++generation, cursor=append ? next : null; busy=true;
      update(append ? { kind:'ready',items,next,moreBusy:true,moreError:false } : { kind:'loading' });
      try {
        const result=await load(cursor);
        if (!alive || generation!==token) return;
        if (!result.ok) { update(append ? { kind:'ready',items,next,moreBusy:false,moreError:true } : { kind:'error' }); return; }
        const existingIds=new Set(items.map((item) => item.id));
        items=append ? [...items,...result.value.items.filter((item) => !existingIds.has(item.id))] : result.value.items;
        next=result.value.next; update({ kind:'ready',items,next,moreBusy:false,moreError:false });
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
