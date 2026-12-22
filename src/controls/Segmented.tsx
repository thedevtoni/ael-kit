'use client';
// One-of and several-of switches: words boxed together in a hairline frame, the pressed ones
// filled in the invert colour, so the frame says which words are clickable.
import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import type { ReactNode } from 'react';
import { SEGMENT, SEGMENTS, SWITCH, SWITCH_NAME } from './classes.ts';

export interface SegmentOption<V extends string> {
  value: V;
  label: ReactNode;
  /** The full name, when `label` abbreviates it. */
  name?: string;
}

interface SharedProps<V extends string> {
  /** Accessible name of the group. */
  label: string;
  options: readonly SegmentOption<V>[];
  /** Print the label before the frame, as a caption. */
  caption?: boolean;
  /** Segments share the container's whole width. */
  fill?: boolean;
}

const FILL_FRAME = 'flex gap-px border border-resting p-px';
const FILL_SEGMENT =
  't-label flex h-[22px] min-w-0 flex-auto items-center justify-center px-1.5 text-secondary focus-inset hover:text-ink data-pressed:bg-invert data-pressed:text-on-invert pointer-coarse:h-9';

function Frame<V extends string>({
  label,
  options,
  caption = false,
  fill = false,
  value,
  onValueChange,
  multiple = false,
}: SharedProps<V> & {
  value: readonly V[];
  onValueChange: (value: string[]) => void;
  multiple?: boolean;
}) {
  const group = (
    <ToggleGroup
      aria-label={label}
      multiple={multiple}
      value={value}
      onValueChange={onValueChange}
      className={fill ? FILL_FRAME : SEGMENTS}
    >
      {options.map((o) => (
        <Toggle
          key={o.value}
          value={o.value}
          aria-label={o.name}
          title={o.name}
          className={fill ? FILL_SEGMENT : SEGMENT}
        >
          {o.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
  if (!caption) return group;
  return (
    <span className="flex items-center">
      <span className={SWITCH_NAME}>{label}</span>
      {group}
    </span>
  );
}

/** Exactly one of `options`; pressing the current one keeps it. */
export function SegmentedControl<V extends string>({
  value,
  onChange,
  ...rest
}: SharedProps<V> & { value: V; onChange: (value: V) => void }) {
  return (
    <Frame
      {...rest}
      value={[value]}
      onValueChange={(next) => {
        const picked = rest.options.find((o) => o.value === next[0]);
        if (picked !== undefined && picked.value !== value) onChange(picked.value);
      }}
    />
  );
}

/** Any of `options`. */
export function SegmentedToggles<V extends string>({
  value,
  onChange,
  ...rest
}: SharedProps<V> & { value: readonly V[]; onChange: (value: V[]) => void }) {
  return (
    <Frame
      {...rest}
      multiple
      value={value}
      onValueChange={(next) =>
        onChange(rest.options.map((o) => o.value).filter((v) => next.includes(v)))
      }
    />
  );
}

/** An on/off switch standing alone: outlined, so it reads as a control and not a segment. */
export function ToggleButton({
  pressed,
  onChange,
  disabled,
  children,
}: {
  pressed: boolean;
  onChange: (pressed: boolean) => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Toggle
      pressed={pressed}
      onPressedChange={(on) => onChange(on)}
      disabled={disabled}
      className={`${SWITCH} data-disabled:pointer-events-none data-disabled:text-tertiary`}
    >
      {children}
    </Toggle>
  );
}
