'use client';
// One of a few options, all in sight. The mark is a ring and a dot, the one round control, so it
// never reads as a checkbox.
import { Field } from '@base-ui/react/field';
import { Radio } from '@base-ui/react/radio';
import { RadioGroup as Base } from '@base-ui/react/radio-group';
import { useId } from 'react';
import { type FieldFrameProps, Frame } from '../derived/fields.tsx';

export interface RadioOption<V extends string> {
  value: V;
  label: string;
  /** Secondary text under the label. */
  note?: string;
  disabled?: boolean;
}

export interface RadioGroupProps<V extends string> extends FieldFrameProps {
  /** `null` when nothing is chosen yet. */
  value: V | null;
  options: readonly RadioOption<V>[];
  onChange: (value: V) => void;
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
}

const LAYOUT = {
  vertical: 'flex flex-col items-start gap-1.5 pointer-coarse:gap-0',
  horizontal: 'flex flex-wrap gap-x-5 gap-y-1.5 pointer-coarse:gap-y-0',
} as const;

export function RadioGroup<V extends string>({
  value,
  options,
  onChange,
  orientation = 'vertical',
  disabled = false,
  ...frame
}: RadioGroupProps<V>) {
  const id = useId();
  return (
    <Frame {...frame} group disabled={disabled}>
      <Base
        value={value}
        onValueChange={(next) => {
          if (next !== null) onChange(next);
        }}
        className={LAYOUT[orientation]}
      >
        {options.map((o, i) => (
          <Field.Item
            key={o.value}
            disabled={o.disabled}
            // biome-ignore lint/a11y/noLabelWithoutControl: Base UI's radio is the labelled control
            render={<label />}
            className={`t-body flex max-w-full items-start gap-2 pointer-coarse:py-2.5 ${disabled || o.disabled ? 'text-tertiary' : ''}`}
          >
            <Radio.Root
              value={o.value}
              aria-labelledby={`${id}-${i}`}
              className="mt-[3px] flex size-3.5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink data-disabled:border-tertiary"
            >
              <Radio.Indicator className="size-1.5 rounded-full bg-ink data-disabled:bg-tertiary" />
            </Radio.Root>
            <span className="flex min-w-0 flex-col">
              <span id={`${id}-${i}`}>{o.label}</span>
              {o.note !== undefined && (
                <Field.Description
                  render={<span />}
                  className="t-note data-disabled:text-tertiary"
                >
                  {o.note}
                </Field.Description>
              )}
            </span>
          </Field.Item>
        ))}
      </Base>
    </Frame>
  );
}
