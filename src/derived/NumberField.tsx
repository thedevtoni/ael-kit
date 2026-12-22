'use client';
// Derived, not in AEL: a number in the text field's box, with its two steppers behind hairlines.
import { NumberField as Base } from '@base-ui/react/number-field';
import { MinusIcon, PlusIcon } from '@phosphor-icons/react';
import { type FieldFrameProps, Frame } from './fields.tsx';

export interface NumberFieldProps extends FieldFrameProps {
  /** `null` when the field is empty. */
  value: number | null;
  /** Called as the reader types; a figure past `min` or `max` is brought back inside. */
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** How the figure is printed (a currency, a percentage, a unit). */
  format?: Intl.NumberFormatOptions;
  /** Default: `en-US`. */
  locale?: string;
  placeholder?: string;
  disabled?: boolean;
  /** Accessible names of the steppers. */
  decreaseLabel?: string;
  increaseLabel?: string;
}

const STEPPER =
  'flex w-7 shrink-0 items-center justify-center border-l border-resting text-secondary hover:bg-selection hover:text-ink data-disabled:pointer-events-none data-disabled:text-tertiary pointer-coarse:w-10';

export function NumberField({
  value,
  onChange,
  min,
  max,
  step = 1,
  format,
  locale = 'en-US',
  placeholder,
  disabled,
  decreaseLabel = 'Decrease',
  increaseLabel = 'Increase',
  ...frame
}: NumberFieldProps) {
  return (
    <Frame {...frame} disabled={disabled}>
      <Base.Root
        value={value}
        onValueChange={(next) => {
          if (next !== value) onChange(next);
        }}
        min={min}
        max={max}
        step={step}
        // Alt with an arrow would leave the step's grid.
        smallStep={step}
        largeStep={step * 10}
        format={format}
        locale={locale}
      >
        <Base.Group className="flex h-7 w-full min-w-0 border border-resting bg-ground hover:border-tertiary has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-1 has-[input:focus-visible]:outline-accent data-invalid:border-ink data-disabled:pointer-events-none pointer-coarse:h-10">
          <Base.Input
            placeholder={placeholder}
            // Base UI's own is English only; the role already says what this is.
            aria-roledescription={undefined}
            className="t-body w-full min-w-0 bg-transparent px-2 text-ink tabular-nums outline-none placeholder:text-tertiary disabled:text-tertiary max-lg:text-[16px]"
          />
          <Base.Decrement aria-label={decreaseLabel} className={STEPPER}>
            <MinusIcon size={12} aria-hidden />
          </Base.Decrement>
          <Base.Increment aria-label={increaseLabel} className={STEPPER}>
            <PlusIcon size={12} aria-hidden />
          </Base.Increment>
        </Base.Group>
      </Base.Root>
    </Frame>
  );
}
