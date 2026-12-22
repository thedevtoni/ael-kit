'use client';
// A single choice from a list too long to scan: type to narrow it, pick with Enter or a press.
import { Combobox as Base } from '@base-ui/react/combobox';
import { CaretDownIcon, XIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { type FieldFrameProps, Frame } from '../derived/fields.tsx';
import { IconButton } from './Button.tsx';
import {
  ComboboxPopup,
  sameItem,
  type SearchProps,
  useItemFilter,
  useItemOf,
  useQuery,
} from './ComboboxPopup.tsx';
import { BOX, BOX_BUTTON, BOX_FOCUS, BOX_INPUT } from './fieldBox.ts';

export interface ComboboxProps extends FieldFrameProps, SearchProps {
  disabled?: boolean;
  value: string | null;
  /** Null only when `clearable`. */
  onChange: (value: string | null) => void;
  /** The choice can be emptied again: a clear button, or deleting the text. */
  clearable?: boolean;
  clearLabel?: string;
  openLabel?: string;
}

export function Combobox({
  label,
  hideLabel,
  hint,
  error,
  disabled,
  value,
  onChange,
  clearable = false,
  clearLabel = 'Clear',
  openLabel = 'Show options',
  placeholder,
  onQuery,
  ...search
}: ComboboxProps) {
  const itemOf = useItemOf(search.items);
  const filter = useItemFilter(onQuery, search.loading);
  const query = useQuery(onQuery);
  const [open, setOpen] = useState(false);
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
        items={search.items}
        value={value === null ? null : itemOf(value)}
        isItemEqualToValue={sameItem}
        filter={filter}
        autoHighlight
        disabled={disabled}
        open={open}
        onOpenChange={setOpen}
        onValueChange={(item, details) => {
          if (item === null && !clearable) details.cancel();
          else if (item?.value !== value) onChange(item?.value ?? null);
        }}
        onInputValueChange={(text, details) => {
          // Escape on the closed field empties it.
          if (details.reason === 'escape-key' && !clearable) {
            details.cancel();
            details.allowPropagation();
            return;
          }
          if (details.reason === 'input-change' || text === '') query(text);
          // Emptied by hand: offer everything, and put the choice back on close if it has to stay.
          if (details.reason === 'input-change' && text === '') setOpen(true);
        }}
        onOpenChangeComplete={(shown) => {
          if (!shown) query('');
        }}
      >
        <Base.InputGroup
          className={`${BOX} ${BOX_FOCUS} flex h-7 items-center pr-0.5 pointer-coarse:h-10`}
        >
          <Base.Input placeholder={placeholder} className={`${BOX_INPUT} h-full flex-1 pl-2`} />
          {clearable && (
            <Base.Clear
              render={
                <IconButton label={clearLabel} className={BOX_BUTTON}>
                  <XIcon size={12} aria-hidden />
                </IconButton>
              }
            />
          )}
          <Base.Trigger
            aria-labelledby={undefined}
            render={
              <IconButton label={openLabel} className={BOX_BUTTON}>
                <CaretDownIcon size={10} aria-hidden />
              </IconButton>
            }
          />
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
