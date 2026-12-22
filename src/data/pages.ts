// Page arithmetic. Pages count from 1.

/** At least one page, so an empty list still has a page to stand on. */
export const pageCountOf = (total: number, pageSize: number): number =>
  Math.max(1, Math.ceil(total / Math.max(1, pageSize)));

export const clampPage = (page: number, pageCount: number): number =>
  Math.min(Math.max(1, page), Math.max(1, pageCount));

/** The first and last row of a page, counted from 1; both 0 when there are none. */
export function pageRange(page: number, pageSize: number, total: number): { from: number; to: number } {
  if (total <= 0) return { from: 0, to: 0 };
  const from = (page - 1) * pageSize + 1;
  return { from, to: Math.min(total, from + pageSize - 1) };
}

/** The page that keeps the current page's first row in view under another page size. */
export const pageAfterResize = (page: number, pageSize: number, nextSize: number): number =>
  Math.floor(((page - 1) * pageSize) / nextSize) + 1;

export type PageSlot = number | 'gap-before' | 'gap-after';

/**
 * The page numbers to print: first, last, and the current one with its neighbours. Past seven
 * pages there are always seven slots, so the buttons hold still while paging.
 */
export function pageSlots(page: number, pageCount: number): PageSlot[] {
  const run = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (pageCount <= 7) return run(1, pageCount);
  if (page <= 4) return [...run(1, 5), 'gap-after', pageCount];
  if (page >= pageCount - 3) return [1, 'gap-before', ...run(pageCount - 4, pageCount)];
  return [1, 'gap-before', page - 1, page, page + 1, 'gap-after', pageCount];
}
