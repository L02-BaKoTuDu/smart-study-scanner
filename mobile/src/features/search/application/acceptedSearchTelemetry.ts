import type { MonotonicClock } from '../../../core/contracts/clock';
import type { Telemetry } from '../../../core/contracts/telemetry';
import type { Result } from '../../../core/contracts/result';
import { queryTerms } from '../../../core/text/searchQuery';
import type { LibraryError } from '../../library';
import type { SearchCriteria } from '../domain/SearchCriteria';
import type { SearchResult } from '../domain/SearchDocuments';

/** Process-local intent token: the generation plus whether it may ever emit. */
export type SearchToken = { readonly id: number; readonly counted: boolean };

/**
 * Per monitoring §4.3: only the latest user-initiated nonempty query, completed
 * successfully and still current, emits one search.performed. Empty-query
 * browse, pagination, refresh, foreground resume, errors, cancellations and
 * superseded intents emit nothing.
 * No query text, date, subject or snippet leaves this function.
 */
export function observeSearch(input: { telemetry?: Telemetry; monotonic: MonotonicClock }) {
  let generation = 0;
  return {
    /**
     * Starts one execution. Automatic executions still supersede older ones so
     * the displayed result is always the newest, but only a user intent counts.
     */
    begin(counted: boolean): SearchToken { generation += 1; return { id: generation, counted }; },
    accept(token: SearchToken, criteria: SearchCriteria, run: () => Promise<Result<SearchResult, LibraryError>>): Promise<Result<SearchResult, LibraryError>> {
      const eligible = token.counted && token.id === generation && queryTerms(criteria.query).length > 0;
      const startedAt = eligible ? input.monotonic.nowMs() : 0;
      return run().then((result) => {
        if (!eligible || token.id !== generation || !result.ok) return result;
        const duration = input.monotonic.nowMs() - startedAt;
        if (!Number.isFinite(duration) || duration < 0) return result;
        try {
          input.telemetry?.emit({ name: 'search.performed', attributes: { duration_ms: duration,
            result_count: result.value.items.length, scope: criteria.scope.kind === 'subject' ? 'subject' : 'global' } });
        } catch { /* Telemetry never changes a search result. */ }
        return result;
      });
    },
  };
}
