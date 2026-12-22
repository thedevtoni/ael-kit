import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';
import { Arrow } from '../data/Arrow.tsx';
import { extentOf, withKeys } from '../data/selection.ts';
import { nextSort, type Sort, type SortValue } from '../data/sort.ts';
import { Checkbox } from '../derived/fields.tsx';
import { PendingNote } from '../feedback/messages.tsx';

export interface Column<R> {
  id: string;
  header: string;
  cell: (row: R) => ReactNode;
  /** `mono`: identifiers, in a 120 lane. `note`: secondary remarks. Default: whatever the cell sets. */
  type?: 'mono' | 'note';
  /** `end`: numbers, right-aligned in tabular figures. */
  align?: 'start' | 'end';
  /** Makes the header a sort button; what `sortRows` compares. */
  sortBy?: (row: R) => SortValue;
}

const TYPE = { mono: 't-mono w-[120px]', note: 't-note', plain: '' } as const;
const END = 'text-right tabular-nums whitespace-nowrap';

/** Rows that can be ticked, opened or scrolled under their header: a 28 row, padded for its fill. */
const RULED = {
  head: 'border-resting border-b px-2 py-1',
  cell: 'px-2 py-1 align-top leading-5! pointer-coarse:py-2.5',
} as const;

const INNER_CONTROL = 'a, button, input, select, textarea, label, [role="checkbox"], [role="switch"]';

/** A click on the row itself, not on a control in it or in a popup that a cell opened. */
const hitsRow = (e: MouseEvent<HTMLElement>) =>
  e.target instanceof Element &&
  e.currentTarget.contains(e.target) &&
  e.target.closest(INNER_CONTROL) === null;

/** Enter and Space open the focused row; the arrows, Home and End move between rows. */
function onRowKey(e: KeyboardEvent<HTMLTableRowElement>, open: () => void) {
  const row = e.currentTarget;
  if (e.target !== row) return;
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    open();
    return;
  }
  const to = {
    ArrowDown: row.nextElementSibling,
    ArrowUp: row.previousElementSibling,
    Home: row.parentElement?.firstElementChild,
    End: row.parentElement?.lastElementChild,
  }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  if (to instanceof HTMLElement) to.focus();
}

/**
 * A table with no rules and no fills: quiet headers over aligned rows. Rows that act (ticked,
 * opened, or scrolled under a header that stays) get a hairline under the header and a fill.
 * Wider than its place, it scrolls in its own box.
 */
export function DataTable<R>({
  label,
  columns,
  rows,
  rowKey,
  sort,
  onSortChange,
  selected,
  onSelectedChange,
  selectLabel = (row) => `Select ${rowKey(row)}`,
  activeRow,
  onRowClick,
  loading = false,
  empty,
  minWidth,
  maxHeight,
  labels = {},
}: {
  /** Accessible name. */
  label?: string;
  columns: readonly Column<R>[];
  /** In the order to show: sort them with `sortRows`, or where they come from. */
  rows: readonly R[];
  rowKey: (row: R) => string;
  sort?: Sort;
  onSortChange?: (sort: Sort) => void;
  /** Keys of the ticked rows; may hold rows of other pages. */
  selected?: ReadonlySet<string>;
  /** Adds the checkbox column. */
  onSelectedChange?: (selected: Set<string>) => void;
  /** Accessible name of a row's checkbox. */
  selectLabel?: (row: R) => string;
  /** Key of the row that is open elsewhere. */
  activeRow?: string;
  onRowClick?: (row: R) => void;
  /** Dims the rows there are; without any, says so after a moment. */
  loading?: boolean;
  /** In place of the rows when there are none. */
  empty?: ReactNode;
  /** Narrower than this, the table scrolls sideways instead of wrapping its cells. */
  minWidth?: number | string;
  /** Taller than this, the rows scroll under the header. */
  maxHeight?: number | string;
  labels?: { selectAll?: string; loading?: string };
}) {
  const { selectAll = 'Select all rows', loading: loadingLabel = 'Loading…' } = labels;
  const ticked = selected ?? new Set<string>();
  const sticky = maxHeight !== undefined;
  const ruled = sticky || onSelectedChange !== undefined || onRowClick !== undefined;
  const sorts = onSortChange !== undefined && columns.some((c) => c.sortBy !== undefined);
  // A box that scrolls needs a tab stop of its own when nothing in it takes the focus.
  const scrollStop =
    (sticky || minWidth !== undefined) && !sorts && !onSelectedChange && !onRowClick;
  const head = `${ruled ? RULED.head : 'pr-3 pb-1.5'} ${sticky ? 'sticky top-0 z-10 bg-ground' : ''}`;
  const cellClass = (c: Column<R>) => {
    const pad = ruled ? RULED.cell : c.type === 'note' ? 'pb-1.5 align-top' : 'pr-3 pb-1.5 align-top';
    return `${TYPE[c.type ?? 'plain']} ${pad} ${c.align === 'end' ? END : ''}`;
  };
  const keys = rows.map(rowKey);
  const extent = extentOf(ticked, keys);
  const instead = loading ? (
    <div role="status" className="min-h-5">
      <PendingNote>{loadingLabel}</PendingNote>
    </div>
  ) : (
    empty
  );
  return (
    <div
      role={scrollStop ? 'group' : undefined}
      aria-label={scrollStop ? label : undefined}
      tabIndex={scrollStop ? 0 : undefined}
      style={{ maxHeight }}
      className={
        sticky
          ? 'w-full min-w-0 scroll-pt-8 overflow-auto bg-ground [--fade-offset:29px]'
          : 'w-full min-w-0 overflow-x-auto'
      }
    >
      <table
        aria-label={label}
        aria-busy={loading || undefined}
        style={{ minWidth }}
        className={`w-full text-left ${ruled ? 'border-separate border-spacing-0' : 'border-collapse'}`}
      >
        <thead>
          <tr>
            {onSelectedChange !== undefined && (
              <th scope="col" className={`w-px font-normal ${head}`}>
                <Tick
                  label={selectAll}
                  checked={extent === 'all'}
                  indeterminate={extent === 'some'}
                  disabled={rows.length === 0}
                  onChange={() => onSelectedChange(withKeys(ticked, keys, extent !== 'all'))}
                />
              </th>
            )}
            {columns.map((c) => {
              const sorted = sort?.column === c.id ? sort.direction : undefined;
              return (
                <th
                  key={c.id}
                  scope="col"
                  aria-sort={sorted && (sorted === 'asc' ? 'ascending' : 'descending')}
                  className={`t-label font-normal ${head} ${c.align === 'end' ? 'text-right' : ''}`}
                >
                  {c.sortBy !== undefined && onSortChange !== undefined ? (
                    <SortButton
                      header={c.header}
                      sorted={sorted}
                      end={c.align === 'end'}
                      onClick={() => onSortChange(nextSort(sort, c.id))}
                    />
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody
          className={
            loading && rows.length > 0 ? 'opacity-50 transition-opacity delay-300 duration-150' : undefined
          }
        >
          {rows.map((r, i) => {
            const key = keys[i] as string;
            const active = key === activeRow;
            const isTicked = ticked.has(key);
            return (
              <tr
                key={key}
                aria-current={active || undefined}
                {...(onRowClick !== undefined && {
                  tabIndex: 0,
                  onClick: (e) => hitsRow(e) && onRowClick(r),
                  onKeyDown: (e) => onRowKey(e, () => onRowClick(r)),
                })}
                className={
                  [
                    onRowClick && 'cursor-pointer focus-inset hover:bg-selection',
                    (active || isTicked) && 'bg-selection',
                    active && '[&>:first-child]:shadow-[inset_2px_0_0_var(--ael-accent)]',
                  ]
                    .filter(Boolean)
                    .join(' ') || undefined
                }
              >
                {onSelectedChange !== undefined && (
                  <td className={`w-px ${RULED.cell}`}>
                    <Tick
                      label={selectLabel(r)}
                      checked={isTicked}
                      onChange={(on) => onSelectedChange(withKeys(ticked, [key], on))}
                    />
                  </td>
                )}
                {columns.map((c) => (
                  <td key={c.id} className={cellClass(c)}>
                    {c.cell(r)}
                  </td>
                ))}
              </tr>
            );
          })}
          {rows.length === 0 && instead !== undefined && (
            <tr>
              <td
                colSpan={columns.length + (onSelectedChange === undefined ? 0 : 1)}
                className={`t-body ${ruled ? RULED.cell : 'pb-1.5'}`}
              >
                {instead}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/** A checkbox whose label is spoken only, as tall as a line of text and 40 square to a finger. */
function Tick({ label, ...rest }: { label: string } & Omit<Parameters<typeof Checkbox>[0], 'label'>) {
  return (
    <span className="relative flex h-5 items-center pointer-coarse:[&>label]:-m-3 pointer-coarse:[&>label]:p-3">
      <Checkbox label={<span className="sr-only">{label}</span>} {...rest} />
    </span>
  );
}

function SortButton({
  header,
  sorted,
  end,
  onClick,
}: {
  header: string;
  sorted?: Sort['direction'];
  /** The arrow leads, so the header keeps the numbers' right edge. */
  end: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group touch-hit focus-inset flex items-center gap-1 whitespace-nowrap hover:text-ink ${end ? 'ml-auto flex-row-reverse' : ''} ${sorted ? 'text-ink' : ''}`}
    >
      {header}
      <Arrow
        to={sorted === 'desc' ? 'down' : 'up'}
        className={
          sorted
            ? ''
            : 'text-tertiary opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100'
        }
      />
    </button>
  );
}
