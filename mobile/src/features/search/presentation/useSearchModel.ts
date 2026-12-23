import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { DocumentCursor, DocumentScope, LibraryError, Subject } from '../../library';
import type { Result } from '../../../core/contracts/result';
import type { MonotonicClock } from '../../../core/contracts/clock';
import type { Telemetry } from '../../../core/contracts/telemetry';
import { observeSearch, type SearchToken } from '../application/acceptedSearchTelemetry';
import { emptyCriteria, validCriteria, type SearchCriteria } from '../domain/SearchCriteria';
import type { SearchDocuments, SearchHit } from '../domain/SearchDocuments';

export type SearchState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'ready'; readonly items: readonly SearchHit[]; readonly next: DocumentCursor | null; readonly moreBusy: boolean; readonly moreError: boolean; readonly refreshError: boolean }
  | { readonly kind: 'error' };

export type SearchModel = {
  readonly draft: SearchCriteria;
  readonly applied: SearchCriteria;
  readonly state: SearchState;
  readonly subjectName: string | null;
  readonly subjectError: boolean;
  setQuery(query: string): void;
  /** Filter sheets commit their choice together with the current draft query, in one update. */
  applyScope(scope: DocumentScope): void;
  applyDates(from: SearchCriteria['from'], to: SearchCriteria['to']): void;
  setOrder(order: SearchCriteria['order']): void;
  apply(): void;
  cancelFilters(): void;
  clearQuery(): void;
  clearDates(): void;
  clearFilters(): void;
  retry(): void;
  more(): void;
};

/**
 * Screen-local applied/draft state with request generations, so a slow older
 * response can never replace a newer one. Search context lives here, not in the
 * URL, and survives opening Preview because the screen stays mounted.
 *
 * Only an explicit user intent (submit, filter apply, clear, retry) is a
 * candidate for `search.performed`; the initial load, change-feed refreshes,
 * foreground resumes and pagination run with `counted = false`.
 */
export function useSearchModel(input: {
  search: SearchDocuments;
  subjectQueries: { get(id: string): Promise<Result<Subject, LibraryError>> };
  initialScope?: DocumentScope;
  subscribe: (listener: () => void) => () => void;
  telemetry?: Telemetry;
  monotonic: MonotonicClock;
}): SearchModel {
  // Keyed by scope identity, not object identity: a route passing a fresh literal
  // object must not restart the query on every render.
  const initialKind = input.initialScope?.kind ?? 'all';
  const initialId = input.initialScope?.kind === 'subject' ? input.initialScope.id : '';
  const initial = useMemo(() => emptyCriteria(initialKind === 'subject' ? { kind: 'subject', id: initialId } : { kind: initialKind }), [initialKind, initialId]);
  const [draft, setDraft] = useState<SearchCriteria>(initial);
  const [applied, setApplied] = useState<SearchCriteria>(initial);
  const [state, setState] = useState<SearchState>({ kind: 'loading' });
  const [subjectName, setSubjectName] = useState<string | null>(null);
  const [subjectError, setSubjectError] = useState(false);
  const observer = useMemo(() => observeSearch({ telemetry: input.telemetry, monotonic: input.monotonic }), [input.telemetry, input.monotonic]);
  const latest = useRef(0);
  const busy = useRef(false);
  const page = useRef<{ items: readonly SearchHit[]; next: DocumentCursor | null; depth: number }>({ items: [], next: null, depth: 1 });
  const current = useRef<SearchToken | null>(null);

  const run = useCallback(async (criteria: SearchCriteria, counted: boolean, append = false, refresh = false) => {
    if (!validCriteria(criteria)) return;
    if (append && (busy.current || page.current.next === null)) return;
    const token = observer.begin(counted);
    current.current = token;
    latest.current += 1;
    const execution = latest.current;
    const cursor = append ? page.current.next : null;
    const previous = page.current;
    if (!append && !refresh) page.current = { items: [], next: null, depth: 1 };
    busy.current = true;
    setState((current) => append && current.kind === 'ready' ? { ...current, moreBusy: true, moreError: false }
      : current.kind === 'ready' ? { ...current, refreshError: false } : current);
    try {
      const result = await observer.accept(token, criteria, () => input.search.execute(criteria, { limit: 30, after: cursor ?? undefined }));
      if (execution !== latest.current) return;
      if (!result.ok) throw new Error('Search unavailable');
      const existing = append ? page.current.items : [];
      const ids = new Set(existing.map(item => item.id));
      const items = [...existing];
      const add = (incoming: readonly SearchHit[]) => { for (const item of incoming) if (!ids.has(item.id)) { ids.add(item.id); items.push(item); } };
      add(result.value.items);
      let next = result.value.next;
      let depth = append ? previous.depth + 1 : 1;
      while (refresh && next && depth < previous.depth) {
        const refreshed = await input.search.execute(criteria, { limit: 30, after: next });
        if (execution !== latest.current) return;
        if (!refreshed.ok) throw new Error('Search refresh unavailable');
        add(refreshed.value.items);
        next = refreshed.value.next;
        depth += 1;
      }
      page.current = { items, next, depth };
      setState({ kind: 'ready', items, next, moreBusy: false, moreError: false, refreshError: false });
    } catch {
      if (execution === latest.current) {
        setState((current) => {
          if (current.kind !== 'ready') return { kind: 'error' };
          return append ? { ...current, moreBusy: false, moreError: true }
            : { ...current, moreBusy: false, refreshError: true };
        });
      }
    } finally { if (execution === latest.current) busy.current = false; }
  }, [input.search, observer]);

  // Initial browse only: no user intent yet, so it is never a search.performed candidate.
  useEffect(() => { void run(initial, false); }, [initial, run]);
  useEffect(()=>()=>{latest.current+=1;observer.begin(false);},[observer]);
  // A user intent re-runs immediately, even when the criteria are identical to the last run.
  const commit = useCallback((criteria: SearchCriteria) => {
    setDraft(criteria);
    setApplied(criteria);
    void run(criteria, true);
  }, [run]);
  // Committed data changes refresh the same criteria without a new user intent.
  useEffect(() => input.subscribe(() => { void run(applied, false, false, true); }), [input.subscribe, applied, run]);
  useEffect(() => {
    const lifecycle = AppState.addEventListener('change', (next) => { if (next === 'active') void run(applied, false, false, true); });
    return () => lifecycle.remove();
  }, [applied, run]);
  useEffect(() => {
    if (applied.scope.kind !== 'subject') { setSubjectName(null); setSubjectError(false); return; }
    let active = true;
    void input.subjectQueries.get(applied.scope.id).then((result) => {
      if (!active) return;
      setSubjectError(!result.ok);
      setSubjectName(result.ok ? result.value.displayName : null);
    }).catch(() => { if (active) setSubjectError(true); });
    return () => { active = false; };
  }, [applied.scope, input.subjectQueries]);

  return {
    draft, applied, state, subjectName, subjectError,
    setQuery: (query) => setDraft((current) => ({ ...current, query })),
    applyScope: (scope) => commit({ ...draft, scope }),
    applyDates: (from, to) => commit({ ...draft, from, to }),
    setOrder: (order) => {
      setDraft(current => ({ ...current, order }));
      const criteria = { ...applied, order };
      setApplied(criteria);
      void run(criteria, false);
    },
    apply: () => commit(draft),
    cancelFilters: () => setDraft(applied),
    // Each Clear touches one dimension only; the scope changes only by an explicit action.
    clearQuery: () => commit({ ...applied, query: '' }),
    clearDates: () => commit({ ...applied, from: null, to: null }),
    clearFilters: () => commit({ ...applied, scope: { kind: 'all' }, from: null, to: null }),
    retry: () => { void run(applied, true); },
    more: () => { void run(applied, false, true); },
  };
}
