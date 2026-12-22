'use client';
// A setting that is on or off: the checkbox's outline weight, stretched to a square track.
import { Switch as Base } from '@base-ui/react/switch';
import type { ReactNode } from 'react';

export interface SwitchProps {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function Switch({ label, checked, onChange, disabled = false }: SwitchProps) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: Base UI's switch is the labelled control
    <label
      className={`t-body inline-flex items-center gap-2 pointer-coarse:min-h-10 ${disabled ? 'text-tertiary' : ''}`}
    >
      <Base.Root
        checked={checked}
        disabled={disabled}
        onCheckedChange={(on) => onChange(on)}
        className="flex h-3.5 w-[26px] shrink-0 items-center border-[1.5px] border-ink px-0.5 transition-colors duration-120 ease-out data-checked:bg-invert data-disabled:border-tertiary data-disabled:data-checked:bg-tertiary"
      >
        <Base.Thumb className="size-[7px] bg-ink transition-[translate,background-color] duration-120 ease-out data-checked:translate-x-3 data-checked:bg-on-invert data-disabled:not-data-checked:bg-tertiary" />
      </Base.Root>
      {label}
    </label>
  );
}
