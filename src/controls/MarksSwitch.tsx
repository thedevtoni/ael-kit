'use client';
// Annotations switched on over a view. The pressed marks fill with the yellow, the one place the
// palette spends it on a control, so what is overlaid never reads as what is selected.
import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import type { ReactNode } from 'react';
import { SWITCH_NAME } from './classes.ts';

export interface MarkOption<V extends string> {
  value: V;
  label: string;
  /** A 12px icon. */
  icon?: ReactNode;
}

export function MarksSwitch<V extends string>({
  label = 'Marks',
  options,
  value,
  onChange,
  onBar = false,
  stacked = false,
}: {
  label?: string;
  options: readonly MarkOption<V>[];
  value: readonly V[];
  onChange: (value: V[]) => void;
  /** Placed on the top bar. */
  onBar?: boolean;
  /** The name on a line of its own above the segments (a narrow column). */
  stacked?: boolean;
}) {
  return (
    <div className={`flex items-center ${stacked ? 'flex-col items-stretch gap-1' : ''}`}>
      <span className={SWITCH_NAME}>{label}</span>
      <ToggleGroup
        aria-label={label}
        multiple
        value={value}
        onValueChange={(next) =>
          onChange(options.map((o) => o.value).filter((v) => next.includes(v)))
        }
        className={`flex items-center gap-px border p-px ${onBar ? 'border-on-bar-secondary' : 'border-resting'}`}
      >
        {options.map((o) => (
          <Toggle
            key={o.value}
            value={o.value}
            className={`t-label inline-flex h-[22px] items-center gap-1 px-1.5 focus-inset data-pressed:bg-yellow data-pressed:text-bar pointer-coarse:h-9 pointer-coarse:px-2.5 ${stacked ? 'flex-auto justify-center' : ''} ${onBar ? 'hover:text-on-bar' : 'text-secondary hover:text-ink'}`}
          >
            {o.icon}
            {o.label}
          </Toggle>
        ))}
      </ToggleGroup>
    </div>
  );
}
