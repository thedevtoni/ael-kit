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

export interface FieldFrameProps {
  label: string;
  /** Keep the label for assistive tech only. */
  hideLabel?: boolean;
  /** A line under the control; an `error` takes its place. */
  hint?: string;
  /** What is wrong; marks the field invalid. */
  error?: string;
}

/**
 * Label, control, then a hint or an error. Base UI names and describes the control inside by them;
 * a control that is not one of its own takes `labelId` and `messageId` to do so itself.
 */
export function Frame({
  label,
  hideLabel = false,
  hint,
  error,
  disabled,
  group = false,
  labelId,
  controlId,
  messageId,
  className = '',
  children,
}: FieldFrameProps & {
  disabled?: boolean;
  /** The label names a set of controls, so it is not a `<label>` for one of them. */
  group?: boolean;
  labelId?: string;
  /** The control's own id, for its `<label>` when it is not one of Base UI's. */
  controlId?: string;
  messageId?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Field.Root invalid={error !== undefined} disabled={disabled} className={`flex flex-col gap-1 ${className}`}>
      <Field.Label
        id={labelId}
        {...(controlId === undefined ? undefined : { htmlFor: controlId })}
        nativeLabel={!group}
        render={group ? <span /> : undefined}
        className={hideLabel ? 'sr-only' : 't-label'}
      >
        {label}
      </Field.Label>
      {children}
      {error === undefined && hint !== undefined && (
        <Field.Description id={messageId} className="t-note">
          {hint}
        </Field.Description>
      )}
      {error !== undefined && (
        <Field.Error match id={messageId} className="flex items-center gap-1.5">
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
  hint,
  error,
  mono = false,
  disabled,
  className = '',
  ...rest
}: FieldFrameProps & { mono?: boolean } & ComponentPropsWithRef<'input'>) {
  return (
    <Frame label={label} hideLabel={hideLabel} hint={hint} error={error} disabled={disabled}>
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
  hint,
  error,
  mono = false,
  disabled,
  className = '',
  rows = 4,
  ...rest
}: FieldFrameProps & { mono?: boolean } & ComponentPropsWithRef<'textarea'>) {
  return (
    <Frame label={label} hideLabel={hideLabel} hint={hint} error={error} disabled={disabled}>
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
