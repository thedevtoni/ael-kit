// Which levels of a breadcrumb trail stay in the row. No React.

export interface Trail<T> {
  /** The first level; empty when nothing is hidden. */
  head: readonly T[];
  /** The middle, in order: behind the menu. */
  hidden: readonly T[];
  /** The levels nearest the current one, which is last. */
  tail: readonly T[];
}

/** Keeps the first level and the last ones, `max` in all (two at least). */
export function collapseTrail<T>(items: readonly T[], max: number): Trail<T> {
  const shown = Math.max(2, Math.floor(max));
  if (items.length <= shown) return { head: [], hidden: [], tail: items };
  const from = items.length - (shown - 1);
  return { head: items.slice(0, 1), hidden: items.slice(1, from), tail: items.slice(from) };
}
