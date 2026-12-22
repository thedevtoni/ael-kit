'use client';
// What `Combobox` and `MultiSelect` share: the list under the field, how it is searched, and the
// labels of chosen items a server search no longer returns.
import { Combobox as Base } from '@base-ui/react/combobox';
import { CheckIcon } from '@phosphor-icons/react';
import { useRef, useState } from 'react';
import { Glide } from '../atoms/Glide.tsx';
import { PendingNote } from '../feedback/messages.tsx';
import { POPUP, type SelectItem } from './Select.tsx';

export interface SearchProps {
  items: readonly SelectItem[];
  placeholder?: string;
  /**
   * Search elsewhere: called with the text as it is typed, and with '' once the search is over.
   * `items` are then shown as given, without filtering. Set `loading` until they match the text.
   */
  onQuery?: (query: string) => void;
  /** `items` are on their way. */
  loading?: boolean;
  loadingText?: string;
  /** Shown when nothing matches. */
  emptyText?: string;
}

/** The item of a value, also after a search has replaced the `items` it came from. */
export function useItemOf(items: readonly SelectItem[]): (value: string) => SelectItem {
  const [seen] = useState(() => new Map<string, SelectItem>());
  for (const item of items) seen.set(item.value, item);
  return (value) => seen.get(value) ?? { value, label: value };
}

/**
 * Matches a label or its note; null shows `onQuery`'s results as they are. While those load, the
 * old ones are narrowed here, so Enter cannot pick a row that does not match the text.
 */
export function useItemFilter(onQuery: SearchProps['onQuery'], loading = false) {
  const { contains } = Base.useFilter();
  if (onQuery !== undefined && !loading) return null;
  return (item: SelectItem, query: string) =>
    contains(item.label, query) || (item.note !== undefined && contains(item.note, query));
}

/** Calls `onQuery` when the text changes, not each time Base UI reports it. */
export function useQuery(onQuery: SearchProps['onQuery']): (query: string) => void {
  const last = useRef('');
  return (query) => {
    if (query === last.current) return;
    last.current = query;
    onQuery?.(query);
  };
}

export const sameItem = (a: SelectItem, b: SelectItem) => a.value === b.value;

export function ComboboxPopup({
  loading = false,
  loadingText = 'Searching…',
  emptyText = 'No matches',
}: Pick<SearchProps, 'loading' | 'loadingText' | 'emptyText'>) {
  const none = Base.useFilteredItems<SelectItem>().length === 0;
  return (
    <Base.Portal>
      <Base.Positioner side="bottom" align="start" sideOffset={2} className="z-50">
        <Base.Popup
          aria-busy={loading || undefined}
          className={`${POPUP} w-[var(--anchor-width)]`}
        >
          <Base.Status>
            {loading && (
              <div className="px-3 py-1">
                {/* Nothing to show yet: say so at once, instead of an empty popup. */}
                {none ? (
                  <p className="t-note">{loadingText}</p>
                ) : (
                  <PendingNote>{loadingText}</PendingNote>
                )}
              </div>
            )}
          </Base.Status>
          <Base.Empty>{!loading && <p className="t-note px-3 py-1">{emptyText}</p>}</Base.Empty>
          <Glide source="highlighted" fill="bg-selection">
            <Base.List>
              {(item: SelectItem) => (
                <Base.Item
                  key={item.value}
                  value={item}
                  className="grid cursor-default grid-cols-[14px_1fr] items-center gap-2 px-3 py-1 pointer-coarse:py-2.5"
                >
                  <Base.ItemIndicator>
                    <CheckIcon size={12} aria-hidden />
                  </Base.ItemIndicator>
                  <span className="col-start-2 flex min-w-0 items-baseline gap-2">
                    <span className="t-body max-w-full shrink-0 truncate">{item.label}</span>
                    {item.note !== undefined && (
                      <span className="t-note min-w-0 truncate">{item.note}</span>
                    )}
                  </span>
                </Base.Item>
              )}
            </Base.List>
          </Glide>
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}
