import type { LibraryQueries, SubjectQueries } from '../library';
import { SearchDocuments } from './domain/SearchDocuments';

/** Composition only: the Search feature reads through Library's public query API. */
export function createSearchModule(input: { queries: LibraryQueries; subjectQueries: SubjectQueries }) {
  return Object.freeze({ documents: new SearchDocuments(input.queries), subjectQueries: input.subjectQueries });
}
