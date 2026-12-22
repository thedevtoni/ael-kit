'use client';
// Narrowing a list: a search field, a select per filter, and what is in use as square chips.
import { Select as Base } from '@base-ui/react/select';
import { CaretDownIcon, CheckIcon, MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import { type MouseEvent, type ReactNode, useRef } from 'react';
import { Glide } from '../atoms/Glide.tsx';
import { Button, IconButton } from '../controls/Button.tsx';
import { POPUP } from '../controls/Select.tsx';
import { TextField } from '../derived/fields.tsx';
import { type ActiveFilter, activeFilters, type Filter, type FilterState, withValues } from './filter.ts';

const ITEM =
  'grid min-h-7 cursor-default outline-none grid-cols-[14px_1fr] items-center gap-2 px-3 py-1 pointer-coarse:min-h-10';

export interface FilterBarLabels {
  search?: string;
  clearSearch?: string;
  /** The choice that lifts a one-value filter. */
  any?: string;
  /** Names a chip's button. */
  remove?: (filter: string, value: string) => string;
  clearAll?: string;
}

export function FilterBar({
  label = 'Filters',
  filters,
  value,
  onChange,
  labels = {},
  children,
}: {
  /** Accessible name. */
  label?: string;
  filters: readonly Filter[];
  value: FilterState;
  onChange: (value: FilterState) => void;
  labels?: FilterBarLabels;
  /** At the end of the row: a count, a button. */
  children?: ReactNode;
}) {
  const {
    search = 'Search',
    clearSearch = 'Clear search',
    any = 'Any',
    remove = (filter, picked) => `Remove ${filter}: ${picked}`,
    clearAll = 'Clear all',
  } = labels;
  const field = useRef<HTMLInputElement>(null);
  const chips = useRef<HTMLUListElement>(null);
  const active = activeFilters(filters, value);

  // A removed chip hands the focus to its neighbour; the last one to the search field, but only
  // from the keyboard, as focusing a field opens a phone's keyboard.
  const removeChip = (e: MouseEvent, chip: ActiveFilter, i: number) => {
    const buttons = chips.current?.querySelectorAll('button');
    const neighbour = buttons?.[i + 1] ?? buttons?.[i - 1];
    if (neighbour !== undefined) neighbour.focus();
    else if (e.detail === 0) field.current?.focus();
    const rest = (value.values[chip.id] ?? []).filter((v) => v !== chip.value);
    onChange(withValues(value, chip.id, rest));
  };

  return (
    <div role="search" aria-label={label} className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-[240px] max-sm:w-full">
          <TextField
            ref={field}
            type="search"
            label={search}
            hideLabel
            placeholder={search}
            value={value.query}
            onChange={(e) => onChange({ ...value, query: e.currentTarget.value })}
            className="px-7! [&::-webkit-search-cancel-button]:hidden"
          />
          <MagnifyingGlassIcon
            size={14}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-tertiary"
          />
          {value.query !== '' && (
            <span className="absolute inset-y-0 right-0.5 flex items-center">
              <IconButton
                label={clearSearch}
                onClick={() => {
                  field.current?.focus();
                  onChange({ ...value, query: '' });
                }}
              >
                <XIcon size={12} aria-hidden />
              </IconButton>
            </span>
          )}
        </div>
        {filters.map((f) => (
          <FilterSelect
            key={f.id}
            filter={f}
            any={any}
            picked={value.values[f.id] ?? []}
            onChange={(picked) => onChange(withValues(value, f.id, picked))}
          />
        ))}
        {children !== undefined && <div className="ml-auto flex items-center gap-2">{children}</div>}
      </div>
      {active.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <ul ref={chips} className="contents">
            {active.map((a, i) => (
              <li key={`${a.id} ${a.value}`} className="flex min-w-0 max-w-full">
                <Button
                  variant="raised"
                  aria-label={remove(a.label, a.valueLabel)}
                  onClick={(e) => removeChip(e, a, i)}
                  className="min-w-0 pointer-coarse:h-10 pointer-coarse:px-2.5"
                >
                  <span className="shrink-0 text-secondary">{a.label}</span>
                  <span className="min-w-0 truncate">{a.valueLabel}</span>
                  <XIcon size={10} aria-hidden className="ml-0.5 shrink-0 text-secondary" />
                </Button>
              </li>
            ))}
          </ul>
          <Button
            variant="quiet"
            onClick={(e) => {
              if (e.detail === 0) field.current?.focus();
              onChange({ query: '', values: {} });
            }}
          >
            {clearAll}
          </Button>
        </div>
      )}
    </div>
  );
}

/** The filter's name on a `Select` trigger, with a count once it is in use. */
function FilterSelect({
  filter: { label, options, multiple = false },
  any,
  picked,
  onChange,
}: {
  filter: Filter;
  any: string;
  picked: readonly string[];
  onChange: (picked: readonly string[]) => void;
}) {
  const choices = multiple ? options : [{ value: null, label: any }, ...options];
  const parts = (
    <>
      <Base.Trigger
        aria-label={label}
        className="t-label flex h-7 max-w-full cursor-pointer items-center gap-2 border border-resting bg-ground px-2 text-ink hover:bg-selection pointer-coarse:h-10"
      >
        <span className="min-w-0 truncate">{label}</span>
        {picked.length > 0 && <span className="text-secondary">{picked.length}</span>}
        <CaretDownIcon size={10} aria-hidden className="shrink-0 text-tertiary" />
      </Base.Trigger>
      <Base.Portal>
        <Base.Positioner
          side="bottom"
          align="start"
          sideOffset={2}
          alignItemWithTrigger={false}
          className="z-50"
        >
          {/* The scroll fade is an animation that never finishes, and Base UI waits for those before
              it closes the popup and returns the focus. */}
          <Base.Popup className={`${POPUP} max-w-[min(480px,calc(100vw-16px))]`}>
            <Glide source="highlighted" fill="bg-selection">
              <Base.List>
                {choices.map((o) => (
                  <Base.Item key={o.value ?? ''} value={o.value} className={ITEM}>
                    <Base.ItemIndicator>
                      <CheckIcon size={12} aria-hidden />
                    </Base.ItemIndicator>
                    <span className="col-start-2 flex min-w-0 items-baseline gap-2">
                      <Base.ItemText className="t-body max-w-full shrink-0 truncate">
                        {o.label}
                      </Base.ItemText>
                      {'note' in o && o.note !== undefined && (
                        <span className="t-note min-w-0 truncate">{o.note}</span>
                      )}
                    </span>
                  </Base.Item>
                ))}
              </Base.List>
            </Glide>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </>
  );
  return multiple ? (
    <Base.Root multiple value={[...picked]} onValueChange={(next: string[]) => onChange(next)}>
      {parts}
    </Base.Root>
  ) : (
    <Base.Root
      value={picked[0] ?? null}
      onValueChange={(next: string | null) => onChange(next === null ? [] : [next])}
    >
      {parts}
    </Base.Root>
  );
}
