// What a `FilterBar` holds, and applying it to rows in memory.

export interface Filter {
  id: string;
  label: string;
  options: readonly { value: string; label: string; note?: string }[];
  /** Several values at once: a row matches any of them. */
  multiple?: boolean;
}

export interface FilterState {
  query: string;
  /** Picked values by filter id; a filter with none is left out or empty. */
  values: Readonly<Record<string, readonly string[]>>;
}

export const NO_FILTERS: FilterState = { query: '', values: {} };

/** A copy with one filter's values replaced; an empty filter drops out. */
export function withValues(state: FilterState, id: string, values: readonly string[]): FilterState {
  const { [id]: _, ...rest } = state.values;
  return { ...state, values: values.length === 0 ? rest : { ...rest, [id]: values } };
}

export interface ActiveFilter {
  id: string;
  label: string;
  value: string;
  valueLabel: string;
}

/** Every picked value with its words. A value its filter does not list is shown as it is. */
export const activeFilters = (filters: readonly Filter[], state: FilterState): ActiveFilter[] =>
  filters.flatMap((f) =>
    (state.values[f.id] ?? []).map((value) => ({
      id: f.id,
      label: f.label,
      value,
      valueLabel: f.options.find((o) => o.value === value)?.label ?? value,
    })),
  );

const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * The rows that hold every word of the query and, for each filter in use, one of its values.
 * Case and accents do not count.
 */
export function filterRows<R>(
  rows: readonly R[],
  state: FilterState,
  read: {
    /** The text the query searches. */
    text: (row: R) => string;
    /** The row's value, or values, for a filter. */
    value: (row: R, filterId: string) => string | readonly string[];
  },
): readonly R[] {
  const words = fold(state.query).split(/\s+/).filter(Boolean);
  const picked = Object.entries(state.values).filter(([, values]) => values.length > 0);
  if (words.length === 0 && picked.length === 0) return rows;
  return rows.filter((row) => {
    const text = fold(read.text(row));
    return (
      words.every((w) => text.includes(w)) &&
      picked.every(([id, values]) => [read.value(row, id)].flat().some((v) => values.includes(v)))
    );
  });
}
