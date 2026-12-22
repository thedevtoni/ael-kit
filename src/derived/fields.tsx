'use client';
// Derived, not in AEL: the Workbench has no forms. These take the `Select` trigger's geometry
// (28 high, hairline on ground, 40 on touch) and the system's severity rule: an error is a hazard
// mark, never red.
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { Field } from '@base-ui/react/field';
import { CheckIcon, MinusIcon } from '@phosphor-icons/react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { HazardSwatch } from '../atoms/HazardSwatch.tsx';

const CONTROL =
  't-body w-full min-w-0 border border-resting bg-ground px-2 text-ink placeholder:text-tertiary hover:border-tertiary disabled:pointer-events-none disabled:text-tertiary data-invalid:border-ink max-lg:text-[16px]';

interface FieldFrameProps {
  label: string;
  /** Keep the label for assistive tech only. */
  hideLabel?: boolean;
  /** What is wrong; marks the field invalid. */
  error?: string;
}

function Frame({ label, hideLabel = false, error, disabled, children }: FieldFrameProps & {
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Field.Root invalid={error !== undefined} disabled={disabled} className="flex flex-col gap-1">
      <Field.Label className={hideLabel ? 'sr-only' : 't-label'}>{label}</Field.Label>
      {children}
      {error !== undefined && (
        <Field.Error match className="flex items-center gap-1.5">
          <HazardSwatch />
          <span className="t-note text-ink">{error}</span>
        </Field.Error>
      )}
    </Field.Root>
  );
}

export function TextField({
  label,
  hideLabel,
  error,
  mono = false,
  disabled,
  className = '',
  ...rest
}: FieldFrameProps & { mono?: boolean } & ComponentPropsWithRef<'input'>) {
  return (
    <Frame label={label} hideLabel={hideLabel} error={error} disabled={disabled}>
      <Field.Control
        className={`${CONTROL} h-7 pointer-coarse:h-10 ${mono ? 'font-mono!' : ''} ${className}`}
        {...rest}
      />
    </Frame>
  );
}

export function TextArea({
  label,
  hideLabel,
  error,
  mono = false,
  disabled,
  className = '',
  rows = 4,
  ...rest
}: FieldFrameProps & { mono?: boolean } & ComponentPropsWithRef<'textarea'>) {
  return (
    <Frame label={label} hideLabel={hideLabel} error={error} disabled={disabled}>
      <Field.Control
        render={<textarea rows={rows} {...rest} />}
        className={`${CONTROL} block py-1 ${mono ? 'font-mono!' : ''} ${className}`}
      />
    </Frame>
  );
}

/** A square box in the outline weight of a stamp, filled with the invert colour when on. */
export function Checkbox({
  label,
  checked,
  onChange,
  indeterminate = false,
  disabled = false,
}: {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  indeterminate?: boolean;
  disabled?: boolean;
}) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: Base UI's checkbox is the labelled control
    <label
      className={`t-body inline-flex items-center gap-2 pointer-coarse:min-h-10 ${disabled ? 'text-tertiary' : ''}`}
    >
      <BaseCheckbox.Root
        checked={checked}
        indeterminate={indeterminate}
        disabled={disabled}
        onCheckedChange={(on) => onChange(on)}
        className="flex size-3.5 shrink-0 items-center justify-center border-[1.5px] border-ink data-checked:bg-invert data-indeterminate:bg-invert data-disabled:border-tertiary data-disabled:data-checked:bg-tertiary"
      >
        <BaseCheckbox.Indicator className="flex text-on-invert">
          {indeterminate ? (
            <MinusIcon size={10} weight="bold" aria-hidden />
          ) : (
            <CheckIcon size={10} weight="bold" aria-hidden />
          )}
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {label}
    </label>
  );
}
