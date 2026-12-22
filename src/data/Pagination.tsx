'use client';
// Paging through a list: what is shown, how many at a time, and the pages. On narrow screens the
// page numbers give way to "3 / 12" between the arrows.
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { IconButton } from '../controls/Button.tsx';
import { Select } from '../controls/Select.tsx';
import { clampPage, pageAfterResize, pageCountOf, pageRange, pageSlots } from './pages.ts';

const ARROW =
  'size-7! pointer-coarse:size-10! aria-disabled:pointer-events-none aria-disabled:text-tertiary';
const PAGE =
  't-label flex h-7 min-w-7 items-center justify-center px-1.5 focus-inset pointer-coarse:h-10 pointer-coarse:min-w-10';

const n = (x: number) => x.toLocaleString('en-US');

export interface PaginationLabels {
  previous?: string;
  next?: string;
  /** Names a page's button. */
  page?: (page: number) => string;
  pageSize?: string;
  range?: (from: number, to: number, total: number) => string;
}

export function Pagination({
  label = 'Pagination',
  page,
  onChange,
  labels = {},
  ...extent
}: {
  /** Accessible name. */
  label?: string;
  /** Counted from 1. */
  page: number;
  onChange: (page: number) => void;
  labels?: PaginationLabels;
} & (
  | { pageCount: number }
  | {
      /** Rows in all; prints which of them are shown. */
      total: number;
      pageSize: number;
      /** Sizes to choose from, with `onPageSizeChange`. */
      pageSizes?: readonly number[];
      /** `page` is the one that keeps the current first row in view. */
      onPageSizeChange?: (pageSize: number, page: number) => void;
    }
)) {
  const {
    previous = 'Previous page',
    next = 'Next page',
    page: pageLabel = (p) => `Page ${p}`,
    pageSize: sizeLabel = 'Rows',
    range = (from, to, total) =>
      total === 0 ? '0 of 0' : `${n(from)}–${n(to)} of ${n(total)}`,
  } = labels;
  const rows = 'total' in extent ? extent : undefined;
  const count =
    'total' in extent ? pageCountOf(extent.total, extent.pageSize) : Math.max(1, extent.pageCount);
  const current = clampPage(page, count);
  const shown = rows && pageRange(current, rows.pageSize, rows.total);
  const go = (to: number) => {
    if (to >= 1 && to <= count && to !== page) onChange(to);
  };
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {rows?.pageSizes !== undefined && rows.onPageSizeChange !== undefined && (
        <Select
          label={sizeLabel}
          width="w-[64px]"
          value={String(rows.pageSize)}
          items={rows.pageSizes.map((s) => ({ value: String(s), label: String(s) }))}
          onChange={(v) =>
            rows.onPageSizeChange?.(Number(v), pageAfterResize(current, rows.pageSize, Number(v)))
          }
        />
      )}
      {rows !== undefined && shown !== undefined && (
        <span className="t-label">{range(shown.from, shown.to, rows.total)}</span>
      )}
      {/* The arrows are never `disabled`: at either end they would drop the keyboard focus. */}
      <div className="ml-auto flex items-center gap-px">
        <IconButton
          label={previous}
          aria-disabled={current === 1}
          className={ARROW}
          onClick={() => go(current - 1)}
        >
          <CaretLeftIcon size={12} aria-hidden />
        </IconButton>
        <span className="t-label px-1.5 text-ink sm:hidden">
          {n(current)} / {n(count)}
        </span>
        <ul className="flex items-center gap-px max-sm:hidden">
          {pageSlots(current, count).map((slot) => (
            <li key={slot}>
              {typeof slot === 'number' ? (
                <button
                  type="button"
                  aria-label={pageLabel(slot)}
                  aria-current={slot === current ? 'page' : undefined}
                  onClick={() => go(slot)}
                  className={`${PAGE} ${slot === current ? 'bg-invert text-on-invert' : 'text-secondary hover:bg-selection hover:text-ink'}`}
                >
                  {n(slot)}
                </button>
              ) : (
                <span aria-hidden className={`${PAGE} text-tertiary`}>
                  …
                </span>
              )}
            </li>
          ))}
        </ul>
        <IconButton
          label={next}
          aria-disabled={current === count}
          className={ARROW}
          onClick={() => go(current + 1)}
        >
          <CaretRightIcon size={12} aria-hidden />
        </IconButton>
      </div>
    </nav>
  );
}
