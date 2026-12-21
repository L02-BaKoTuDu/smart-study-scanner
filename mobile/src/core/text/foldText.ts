/**
 * Search folding shared by the Library projection and Search query parsing.
 * Canonical form: NFD, combining marks removed, lowercase, Vietnamese đ -> d.
 *
 * The offset map is built per original code point. Index and query always use
 * this same function, so matching stays consistent; for scripts whose lowercase
 * form depends on context (e.g. Greek final sigma) the per-code-point result can
 * differ from whole-string lowercasing, which only affects a snippet boundary,
 * never whether a document matches. Vietnamese and Latin output is identical.
 */
export type FoldedText = {
  readonly folded: string;
  /** origin[i] is the UTF-16 index in the original text that produced folded[i]; one sentinel entry follows the last character. */
  readonly origin: readonly number[];
};

const foldCharacter = (character: string) => {
  // ASCII is already NFD and contains no combining marks. Avoid invoking
  // Unicode normalization/regular expressions for every ordinary OCR character.
  const code=character.charCodeAt(0);
  if(code<128)return code>=65&&code<=90?String.fromCharCode(code+32):character;
  return character.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');
};

export function foldWithMap(value: string): FoldedText {
  const folded: string[] = [];
  const origin: number[] = [];
  let index = 0;
  for (const character of value) {
    const chunk = foldCharacter(character);
    for (let position = 0; position < chunk.length; position += 1) { folded.push(chunk[position]); origin.push(index); }
    index += character.length;
  }
  origin.push(value.length);
  return { folded: folded.join(''), origin };
}

export function foldText(value: string): string {
  return foldWithMap(value).folded;
}

/** Maps a folded [start,end) range back to safe original boundaries, never inside one source code point. */
export function originalRange(origin: readonly number[], start: number, end: number): { start: number; end: number } {
  const first = Math.max(0, Math.min(start, origin.length - 1));
  const last = Math.max(first, Math.min(end, origin.length - 1));
  return { start: origin[first], end: origin[last] };
}
