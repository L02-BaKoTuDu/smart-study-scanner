import type { DocumentDetail, DocumentPage, LibraryError, LibraryQueries } from '../../library';
import type { Result } from '../../../core/contracts/result';
import { matchExpression } from '../../../core/text/searchQuery';
import { buildSnippet, type Snippet } from './BuildSnippet';
import { toLibrarySearch, validCriteria, type SearchCriteria } from './SearchCriteria';

export type SearchHit = DocumentDetail & { readonly snippet: Snippet | null };
export type SearchResult = { readonly items: readonly SearchHit[]; readonly next: DocumentPage['next'] };

/**
 * One use case shared by the global and scoped screens. It validates criteria,
 * maps them to the Library query and derives display snippets from canonical
 * (current) text only; it never writes.
 */
export class SearchDocuments {
  constructor(private readonly queries: LibraryQueries) {}

  async execute(criteria: SearchCriteria, options: { limit?: number; after?: DocumentPage['next'] } = {}): Promise<Result<SearchResult, LibraryError>> {
    if (!validCriteria(criteria)) return { ok: false, error: { code: 'Validation', field: 'query' } };
    let match: string | null;
    try { match = matchExpression(criteria.query); } catch { return { ok: false, error: { code: 'Validation', field: 'query' } }; }
    const page = await this.queries.search(toLibrarySearch(criteria, { limit: options.limit, after: options.after ?? null, match }));
    if (!page.ok) return page;
    return { ok: true, value: { items: page.value.items.map((item) => Object.freeze({ ...item, snippet: buildSnippet(item.ocrText, criteria.query) })), next: page.value.next } };
  }
}
