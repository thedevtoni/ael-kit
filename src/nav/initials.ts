// The letters that stand in for a name. No React: usable on a server or in another framework.

/** Scripts with capitals whose fonts can be relied on (Georgian capitals often have no glyph). */
const CASED = /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{Script=Armenian}]/u;
/** One of these characters is as wide as two letters, and one is what readers expect. */
const WIDE = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
/** Letters that would join into one shape. */
const JOINED = /^[\p{Script=Arabic}\p{Script=Syriac}]/u;
const NON_JOINER = String.fromCodePoint(0x200c);

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** A word's first letter or digit with its marks ("नि", "É"), past any quote or bracket. */
function firstLetter(word: string): string | undefined {
  for (const { segment } of graphemes.segment(word)) {
    if (!/^[\p{L}\p{N}]/u.test(segment)) continue;
    const upper = segment.toUpperCase();
    return CASED.test(segment) && upper.length === segment.length ? upper : segment;
  }
  return undefined;
}

/** The name with a space for each bracketed remark. Searches, as a pattern is slow on many open brackets. */
function withoutRemarks(name: string): string {
  let kept = '';
  let start = 0;
  for (;;) {
    const open = name.indexOf('(', start);
    const close = open < 0 ? -1 : name.indexOf(')', open);
    if (close < 0) return kept + name.slice(start);
    kept += `${name.slice(start, open)} `;
    start = close + 1;
  }
}

/** The first and last word's letters; one letter for a one-word name. Empty when it has none. */
export function initials(name: string): string {
  const plain = name.normalize('NFC');
  const letters = (text: string) => text.split(/\s+/u).flatMap((word) => firstLetter(word) ?? []);
  // A bracketed remark is not part of the name, unless it is all there is.
  const words = letters(withoutRemarks(plain));
  const [first, ...rest] = words.length > 0 ? words : letters(plain);
  if (first === undefined) return '';
  const last = rest.at(-1);
  if (last === undefined || WIDE.test(first)) return first;
  return first + (JOINED.test(first) && JOINED.test(last) ? NON_JOINER : '') + last;
}
