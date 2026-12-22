'use client';
// Several choices from a searchable list, kept as chips in the field. Backspace in the empty input
// takes the last one off; the left arrow walks into them.
import { Combobox as Base } from '@base-ui/react/combobox';
import { XIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { type FieldFrameProps, Frame } from '../derived/fields.tsx';
import {
  ComboboxPopup,
  sameItem,
  type SearchProps,
  useItemFilter,
  useItemOf,
  useQuery,
} from './ComboboxPopup.tsx';
import { BOX, BOX_FOCUS, BOX_INPUT } from './fieldBox.ts';

export interface MultiSelectProps extends FieldFrameProps, SearchProps {
  disabled?: boolean;
  value: readonly string[];
  /** In the order they were picked. */
  onChange: (value: string[]) => void;
  /** Accessible name of a chip's button. */
  removeLabel?: (label: string) => string;
}

export function MultiSelect({
  label,
  hideLabel,
  hint,
  error,
  disabled,
  value,
  onChange,
  removeLabel = (name) => `Remove ${name}`,
  placeholder,
  onQuery,
  ...search
}: MultiSelectProps) {
  const itemOf = useItemOf(search.items);
  const filter = useItemFilter(onQuery, search.loading);
  const query = useQuery(onQuery);
  const [text, setText] = useState('');
  const type = (next: string) => {
    setText(next);
    query(next);
  };
  const chosen = value.map(itemOf);
  return (
    <Frame
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      disabled={disabled}
      className="min-w-0"
    >
      <Base.Root
        multiple
        items={search.items}
        value={chosen}
        isItemEqualToValue={sameItem}
        filter={filter}
        autoHighlight
        disabled={disabled}
        inputValue={text}
        onInputValueChange={type}
        onValueChange={(items, details) => {
          // Escape on the closed field would take every chip off at once.
          if (details.reason === 'escape-key') {
            details.cancel();
            details.allowPropagation();
            return;
          }
          onChange(items.map((i) => i.value));
          if (details.reason === 'item-press') type('');
        }}
        onOpenChange={(open, details) => {
          // Several picks in a row: the list stays until it is dismissed.
          if (!open && details.reason === 'item-press') details.cancel();
        }}
      >
        <Base.InputGroup className={`${BOX} ${BOX_FOCUS} min-h-7 cursor-text pointer-coarse:min-h-10`}>
          <Base.Chips
            aria-label={chosen.length > 0 ? label : undefined}
            className="flex flex-wrap items-center gap-1 p-[3px]"
          >
            {chosen.map((item) => (
              <Base.Chip
                key={item.value}
                aria-label={item.label}
                className="t-label focus-inset flex h-5 max-w-full min-w-0 cursor-default items-center bg-panel pl-1.5 text-ink data-disabled:text-tertiary pointer-coarse:h-8"
              >
                <span className="min-w-0 truncate">{item.label}</span>
                <Base.ChipRemove
                  aria-label={removeLabel(item.label)}
                  className="flex h-full w-5 shrink-0 items-center justify-center text-secondary hover:text-ink data-disabled:text-tertiary pointer-coarse:w-8"
                >
                  <XIcon size={10} aria-hidden />
                </Base.ChipRemove>
              </Base.Chip>
            ))}
            <Base.Input
              placeholder={chosen.length === 0 ? placeholder : undefined}
              className={`${BOX_INPUT} h-5 w-0 flex-1 px-[5px] pointer-coarse:h-8`}
              // As wide as its text, so it takes a line of its own only when it needs one.
              style={{ minWidth: `min(100%, ${text.length + 3}ch)` }}
            />
          </Base.Chips>
        </Base.InputGroup>
        <ComboboxPopup
          loading={search.loading}
          loadingText={search.loadingText}
          emptyText={search.emptyText}
        />
      </Base.Root>
    </Frame>
  );
}
