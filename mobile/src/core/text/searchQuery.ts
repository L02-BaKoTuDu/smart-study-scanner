import { foldText } from './foldText';

/** Bounded number of AND-ed terms; extra words only narrow a result set the user can refine. */
export const MAX_QUERY_TERMS = 10;

/**
 * Literal tokenization: words/numbers only, folded with the same helper as the
 * index. Punctuation and FTS operators cannot survive, so user input is never
 * interpreted as query syntax. Empty/punctuation-only input means "browse".
 */
export function queryTerms(query: string): readonly string[] {
  if (typeof query !== 'string') return [];
  const folded = foldText(query.normalize('NFC'));
  const terms: string[] = [];
  for (const term of folded.split(/[^\p{L}\p{N}]+/u)) {
    if (!term) continue;
    terms.push(term.replace(/"/g, ''));
    if (terms.length === MAX_QUERY_TERMS) break;
  }
  return terms;
}

/** Quoted token-prefix terms joined with AND, or null when the input has no searchable token. */
export function matchExpression(query: string): string | null {
  const terms = queryTerms(query);
  return terms.length ? terms.map((term) => `"${term}"*`).join(' AND ') : null;
}
