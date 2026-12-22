// Sorting rows by a column: no React, so it runs on a server or in another framework as well.

export interface Sort {
  /** The sorted column's id. */
  column: string;
  direction: 'asc' | 'desc';
}

/** What a column sorts by. Empty values (`null`, `undefined`, `NaN`, an invalid date) go last. */
export type SortValue = string | number | bigint | boolean | Date | null | undefined;

export interface SortableColumn<R> {
  id: string;
  sortBy?: (row: R) => SortValue;
}

/** The sort after pressing a column's header: ascending first, then the other way round. */
export const nextSort = (sort: Sort | undefined, column: string): Sort => ({
  column,
  direction: sort?.column === column && sort.direction === 'asc' ? 'desc' : 'asc',
});

type Comparable = string | number | bigint;

const comparable = (value: SortValue): Comparable | undefined => {
  if (value === null || value === undefined) return undefined;
  const v = value instanceof Date ? value.getTime() : typeof value === 'boolean' ? Number(value) : value;
  return typeof v === 'number' && Number.isNaN(v) ? undefined : v;
};

/**
 * A sorted copy of `rows`; the rows as they are when nothing sorts them. Equal rows keep their
 * order, text sorts by `locale` with its numbers read as numbers (`v2` before `v10`).
 */
export function sortRows<R>(
  rows: readonly R[],
  sort: Sort | undefined,
  columns: readonly SortableColumn<R>[],
  locale = 'en',
): readonly R[] {
  const sortBy = columns.find((c) => c.id === sort?.column)?.sortBy;
  if (sort === undefined || sortBy === undefined) return rows;
  const { compare } = new Intl.Collator(locale, { numeric: true });
  const sign = sort.direction === 'asc' ? 1 : -1;
  return rows
    .map((row) => ({ row, value: comparable(sortBy(row)) }))
    .sort(({ value: a }, { value: b }) => {
      if (a === undefined || b === undefined) {
        return Number(a === undefined) - Number(b === undefined);
      }
      if (typeof a === 'string' || typeof b === 'string') return sign * compare(String(a), String(b));
      return a < b ? -sign : a > b ? sign : 0;
    })
    .map(({ row }) => row);
}
