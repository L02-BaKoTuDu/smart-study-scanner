import { useEffect, useState } from 'react';
import type { DocumentScope, LibraryQueries, SubjectQueries, SubjectSummary } from '../../library';
import type { ReadableImages } from '../../../shared/ui/ReadableImages';
import type { MonotonicClock } from '../../../core/contracts/clock';
import type { Telemetry } from '../../../core/contracts/telemetry';
import type { SearchDocuments } from '../domain/SearchDocuments';
import { SearchScreen } from './SearchScreen';
import { useSearchModel } from './useSearchModel';

type Subjects = { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; items: readonly SubjectSummary[] };

/**
 * Shared shell for the global Search tab and the subject-scoped route. Each
 * instance owns its own model state, so opening a subject search never mutates
 * the global tab's query, filters or scope.
 */
export function SearchRoute({ search, subjectQueries, subscribe, telemetry, monotonic, images, queries, onOpenResult, initialScope, heading, onBack }: {
  search: SearchDocuments;
  subjectQueries: SubjectQueries;
  subscribe: (listener: () => void) => () => void;
  telemetry?: Telemetry;
  monotonic: MonotonicClock;
  images: ReadableImages;
  queries: LibraryQueries;
  onOpenResult(id: string): void;
  initialScope?: DocumentScope;
  heading?: string;
  onBack?(): void;
}) {
  const model = useSearchModel({ search, subjectQueries, subscribe, ...(telemetry ? { telemetry } : {}),
    monotonic, ...(initialScope ? { initialScope } : {}) });
  const [subjects, setSubjects] = useState<Subjects>({ kind: 'loading' });
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const items: SubjectSummary[] = [];
        let after;
        for (let page = 0; page < 20; page += 1) {
          const result = await queries.subjects({ limit: 100, ...(after ? { after } : {}) });
          if (!result.ok) { if (active) setSubjects({ kind: 'error' }); return; }
          items.push(...result.value.items);
          if (!result.value.next) break;
          after = result.value.next;
        }
        if (active) setSubjects({ kind: 'ready', items });
      } catch { if (active) setSubjects({ kind: 'error' }); }
    };
    void load();
    const unsubscribe = subscribe(() => { void load(); });
    return () => { active = false; unsubscribe(); };
  }, [queries, subscribe]);
  return <SearchScreen model={model} images={images} subjects={subjects} onOpenResult={onOpenResult} {...(heading ? { heading } : {})} {...(onBack ? { onBack } : {})} />;
}
