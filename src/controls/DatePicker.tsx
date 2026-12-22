'use client';
// Dates as fields: a button with `TextField`'s box that opens a calendar under it.
import { Popover } from '@base-ui/react/popover';
import { CalendarBlankIcon, XIcon } from '@phosphor-icons/react';
import { type ReactNode, useId, useRef, useState } from 'react';
import { type FieldFrameProps, Frame } from '../derived/fields.tsx';
import { IconButton } from './Button.tsx';
import { Calendar, type CalendarOptions, RangeCalendar, validRange } from './Calendar.tsx';
import { type DateRange, formatDay, formatRange, type ISODay, validDay } from './dates.ts';
import { BOX, BOX_TEXT } from './fieldBox.ts';

interface DateFieldProps extends FieldFrameProps, CalendarOptions {
  disabled?: boolean;
  placeholder?: string;
  /** The date can be emptied again. */
  clearable?: boolean;
  clearLabel?: string;
}

function DateField({
  label,
  hideLabel,
  hint,
  error,
  disabled = false,
  text,
  placeholder = 'Pick a date',
  onClear,
  clearLabel = 'Clear',
  children,
}: FieldFrameProps & {
  disabled?: boolean;
  /** The date as read, or null when there is none. */
  text: string | null;
  placeholder?: string;
  onClear?: () => void;
  clearLabel?: string;
  children: (close: () => void) => ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const clears = onClear !== undefined && text !== null && !disabled;
  return (
    <Frame
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      disabled={disabled}
      labelId={`${id}-label`}
      controlId={id}
      messageId={`${id}-message`}
      className="min-w-0"
    >
      <Popover.Root open={open} onOpenChange={setOpen}>
        <div className="relative flex min-w-0">
          <Popover.Trigger
            ref={trigger}
            id={id}
            disabled={disabled}
            aria-labelledby={`${id}-label ${id}`}
            aria-describedby={(error ?? hint) === undefined ? undefined : `${id}-message`}
            data-invalid={error === undefined ? undefined : ''}
            className={`${BOX} ${BOX_TEXT} flex h-7 cursor-pointer items-center justify-between gap-2 px-2 text-left pointer-coarse:h-10`}
          >
            <span
              className={`min-w-0 truncate ${text === null ? 'text-tertiary' : ''} ${clears ? 'pr-6 pointer-coarse:pr-9' : ''}`}
            >
              {text ?? placeholder}
            </span>
            <CalendarBlankIcon size={14} aria-hidden className="shrink-0 text-tertiary" />
          </Popover.Trigger>
          {clears && (
            <IconButton
              label={clearLabel}
              onClick={() => {
                onClear();
                trigger.current?.focus();
              }}
              className="absolute! top-1/2 right-6 -translate-y-1/2 pointer-coarse:w-9"
            >
              <XIcon size={12} aria-hidden />
            </IconButton>
          )}
        </div>
        <Popover.Portal>
          <Popover.Positioner
            side="bottom"
            align="start"
            sideOffset={2}
            collisionPadding={8}
            className="z-50"
          >
            <Popover.Popup
              ref={popup}
              aria-label={label}
              initialFocus={() => popup.current?.querySelector<HTMLElement>('[data-day][tabindex="0"]')}
              className="surface-popup motion-popup p-2"
            >
              {children(() => setOpen(false))}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </Frame>
  );
}

export function DatePicker({
  value,
  onChange,
  clearable = false,
  min,
  max,
  isDayDisabled,
  weekStart,
  locale,
  labels,
  ...field
}: DateFieldProps & {
  value: ISODay | null;
  /** Null only when `clearable`. */
  onChange: (day: ISODay | null) => void;
}) {
  const day = validDay(value);
  const options = { min, max, isDayDisabled, weekStart, locale, labels };
  return (
    <DateField
      {...field}
      text={day === null ? null : formatDay(day, locale)}
      onClear={clearable ? () => onChange(null) : undefined}
    >
      {(close) => (
        <Calendar
          {...options}
          value={day}
          onChange={(next) => {
            onChange(next);
            close();
          }}
        />
      )}
    </DateField>
  );
}

export function DateRangePicker({
  value,
  onChange,
  clearable = false,
  placeholder = 'Pick dates',
  min,
  max,
  isDayDisabled,
  weekStart,
  locale,
  labels,
  ...field
}: DateFieldProps & {
  value: DateRange | null;
  /** Called once both ends are picked. Null only when `clearable`. */
  onChange: (range: DateRange | null) => void;
}) {
  const range = validRange(value);
  const options = { min, max, isDayDisabled, weekStart, locale, labels };
  return (
    <DateField
      {...field}
      placeholder={placeholder}
      text={range === null ? null : formatRange(range, locale)}
      onClear={clearable ? () => onChange(null) : undefined}
    >
      {(close) => (
        <RangeCalendar
          {...options}
          value={range}
          onChange={(next) => {
            onChange(next);
            close();
          }}
        />
      )}
    </DateField>
  );
}
