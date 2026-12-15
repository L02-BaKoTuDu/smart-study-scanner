import { originalRange, foldWithMap } from '../../../core/text/foldText';
import { queryTerms } from '../../../core/text/searchQuery';

export type Snippet = {
  readonly before: string;
  readonly match: string;
  readonly after: string;
  readonly truncatedStart: boolean;
  readonly truncatedEnd: boolean;
};
export const SNIPPET_RADIUS = 40;

/**
 * End of the highlighted run: the longest query term starting at `start`, then
 * every further term that follows after whitespace, so "dien tu" highlights
 * "Điện tử" instead of only the first token.
 */
function matchSpanEnd(folded: string, start: number, terms: readonly string[]): number {
  let end = start;
  let index = start;
  for (;;) {
    const term = terms.filter((candidate) => folded.startsWith(candidate, index)).sort((a, b) => b.length - a.length)[0];
    if (!term) break;
    end = index + term.length;
    const gap = /^\s+/.exec(folded.slice(end));
    if (!gap) break;
    index = end + gap[0].length;
  }
  return Math.max(end, start + 1);
}

/**
 * Builds a snippet from the original (unfolded) text. Candidate positions come
 * from the folded copy, then map back through recorded origins, so a Vietnamese
 * combining sequence is never split and display keeps its accents.
 */
export function buildSnippet(text: string | null, query: string, radius = SNIPPET_RADIUS): Snippet | null {
  if (typeof text !== 'string' || !text.trim()) return null;
  const terms = queryTerms(query);
  const { folded, origin } = foldWithMap(text.normalize('NFC'));
  const normalized = text.normalize('NFC');
  let start = -1;
  for (const term of terms) {
    const found = folded.indexOf(term);
    if (found >= 0 && (start < 0 || found < start)) start = found;
  }
  // No term matched (title-only hit or punctuation query): show the beginning.
  if (start < 0) start = 0;
  const end = Math.min(folded.length, matchSpanEnd(folded, start, terms));
  const mapped = originalRange(origin, start, end);
  const beforeStart = Math.max(0, mapped.start - radius);
  const afterEnd = Math.min(normalized.length, mapped.end + radius);
  // Snap outward to code-point boundaries instead of cutting a surrogate pair.
  const snapStart = beforeStart > 0 && /[\uDC00-\uDFFF]/.test(normalized[beforeStart] ?? '') ? beforeStart - 1 : beforeStart;
  const snapEnd = afterEnd < normalized.length && /[\uDC00-\uDFFF]/.test(normalized[afterEnd] ?? '') ? afterEnd + 1 : afterEnd;
  return Object.freeze({
    before: normalized.slice(snapStart, mapped.start),
    match: normalized.slice(mapped.start, mapped.end),
    after: normalized.slice(mapped.end, snapEnd),
    truncatedStart: snapStart > 0,
    truncatedEnd: snapEnd < normalized.length,
  });
}
