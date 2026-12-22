import type { ReactNode } from 'react';

export interface Column<R> {
  id: string;
  header: string;
  cell: (row: R) => ReactNode;
  /** `mono`: identifiers, in a 120 lane. `note`: secondary remarks. Default: whatever the cell sets. */
  type?: 'mono' | 'note';
}

const CELL = {
  mono: 't-mono w-[120px] pr-3 pb-1.5 align-top',
  note: 't-note pb-1.5 align-top',
  plain: 'pr-3 pb-1.5 align-top',
} as const;

/** A table with no rules and no fills: quiet headers over aligned rows. */
export function DataTable<R>({
  label,
  columns,
  rows,
  rowKey,
}: {
  /** Accessible name. */
  label?: string;
  columns: readonly Column<R>[];
  rows: readonly R[];
  rowKey: (row: R) => string;
}) {
  return (
    <table aria-label={label} className="w-full border-collapse text-left">
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.id} scope="col" className="t-label pr-3 pb-1.5 font-normal">
              {c.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={rowKey(r)}>
            {columns.map((c) => (
              <td key={c.id} className={CELL[c.type ?? 'plain']}>
                {c.cell(r)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
