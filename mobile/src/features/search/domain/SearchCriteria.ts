import type { DocumentCursor, DocumentScope, LibrarySearchInput } from '../../library';

/** A device-local calendar date; month is 0-based like Date. */
export type CalendarDay = { readonly year: number; readonly month: number; readonly day: number };

export type SearchCriteria = {
  readonly query: string;
  readonly scope: DocumentScope;
  readonly from: CalendarDay | null;
  readonly to: CalendarDay | null;
  readonly order: 'newest' | 'oldest';
};

export const emptyCriteria = (scope: DocumentScope = { kind: 'all' }): SearchCriteria =>
  Object.freeze({ query: '', scope, from: null, to: null, order: 'newest' as const });

/**
 * Calendar arithmetic, not +86,400,000 ms: a device-local day may be 23 or 25
 * hours across a daylight-saving transition. Date interprets wall-clock fields.
 */
export function dayStart(day: CalendarDay): number {
  return new Date(day.year, day.month, day.day, 0, 0, 0, 0).getTime();
}
export function nextDayStart(day: CalendarDay): number {
  return new Date(day.year, day.month, day.day + 1, 0, 0, 0, 0).getTime();
}
export function localDay(timestamp: number): CalendarDay {
  const date = new Date(timestamp);
  return Object.freeze({ year: date.getFullYear(), month: date.getMonth(), day: date.getDate() });
}
export function sameDay(a: CalendarDay | null, b: CalendarDay | null): boolean {
  return a === b || (!!a && !!b && a.year === b.year && a.month === b.month && a.day === b.day);
}
export function formatDay(day: CalendarDay): string {
  return new Date(day.year, day.month, day.day).toLocaleDateString();
}

/** Local inclusive From day through the end of the To day, expressed as UTC milliseconds. */
export function dateBounds(criteria: Pick<SearchCriteria, 'from' | 'to'>): { from: number | null; to: number | null } {
  return { from: criteria.from ? dayStart(criteria.from) : null, to: criteria.to ? nextDayStart(criteria.to) : null };
}

export function validCriteria(criteria: SearchCriteria): boolean {
  if (!criteria || typeof criteria !== 'object') return false;
  if (typeof criteria.query !== 'string' || [...criteria.query].length > 200) return false;
  if (!criteria.scope || !['all', 'uncategorized', 'subject'].includes(criteria.scope.kind)) return false;
  if (criteria.scope.kind === 'subject' && typeof criteria.scope.id !== 'string') return false;
  if (criteria.order !== 'newest' && criteria.order !== 'oldest') return false;
  const { from, to } = dateBounds(criteria);
  if (from !== null && !Number.isFinite(from)) return false;
  if (to !== null && !Number.isFinite(to)) return false;
  if (from !== null && to !== null && from > to) return false;
  return true;
}

/**
 * Maps criteria to the Library's physical query. The FTS expression is produced
 * by the shared literal tokenizer; a query with no searchable token becomes the
 * same filtered browse path as an empty query.
 */
export function toLibrarySearch(criteria: SearchCriteria, options: { limit?: number; after?: DocumentCursor | null; match: string | null }): LibrarySearchInput {
  const bounds = dateBounds(criteria);
  return {
    scope: criteria.scope,
    match: options.match,
    ...(bounds.from !== null ? { from: bounds.from } : {}),
    ...(bounds.to !== null ? { to: bounds.to } : {}),
    order: criteria.order,
    ...(options.limit !== undefined ? { limit: options.limit } : {}),
    ...(options.after ? { after: options.after } : {}),
  };
}
