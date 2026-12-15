export {
  emptyCriteria, validCriteria, toLibrarySearch, dateBounds, dayStart, nextDayStart, localDay, sameDay, formatDay,
} from './domain/SearchCriteria';
export type { SearchCriteria, CalendarDay } from './domain/SearchCriteria';
export { SearchDocuments } from './domain/SearchDocuments';
export type { SearchHit, SearchResult } from './domain/SearchDocuments';
export { buildSnippet, SNIPPET_RADIUS } from './domain/BuildSnippet';
export type { Snippet } from './domain/BuildSnippet';
export { observeSearch } from './application/acceptedSearchTelemetry';
