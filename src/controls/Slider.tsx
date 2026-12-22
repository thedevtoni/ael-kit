'use client';
// A number, or a span of two, picked by eye: the meter's bar over its hairline, with a square
// thumb in the checkbox's outline weight. The figure is always printed.
import { Slider as Base } from '@base-ui/react/slider';
import { largeStep } from './sliderStep.ts';

interface SharedProps {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  /** How the figure is printed and read out. */
  format?: Intl.NumberFormatOptions;
  /** Default: `en-US`. */
  locale?: string;
  disabled?: boolean;
}

export interface SliderProps extends SharedProps {
  value: number;
  onChange: (value: number) => void;
}

export interface RangeSliderProps extends SharedProps {
  /** Low, then high. */
  value: readonly [number, number];
  onChange: (value: [number, number]) => void;
  /** Accessible names of the two thumbs. */
  thumbLabels?: readonly [string, string];
}

const THUMB =
  'size-3 border-[1.5px] border-ink bg-ground transition-colors duration-100 ease-out hover:bg-selection data-dragging:bg-invert data-disabled:border-tertiary data-disabled:bg-ground has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-accent';

function Frame({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  format,
  locale = 'en-US',
  disabled = false,
  thumbLabels,
}: SharedProps & {
  value: number | number[];
  onChange: (value: number | readonly number[]) => void;
  thumbLabels?: readonly string[];
}) {
  return (
    <Base.Root
      value={value}
      onValueChange={(next) => onChange(next)}
      min={min}
      max={max}
      step={step}
      largeStep={largeStep(min, max, step)}
      format={format}
      locale={locale}
      disabled={disabled}
      thumbAlignment="edge"
      className="flex w-full min-w-0 flex-col"
    >
      <div className="flex items-baseline justify-between gap-3">
        <Base.Label className="t-label min-w-0">{label}</Base.Label>
        <Base.Value className="t-body shrink-0 tabular-nums data-disabled:text-tertiary">
          {(figures) => figures.join(' – ')}
        </Base.Value>
      </div>
      <Base.Control className="flex h-7 w-full touch-none items-center select-none data-disabled:pointer-events-none pointer-coarse:h-10">
        <Base.Track className="h-[3px] w-full">
          <div className="absolute inset-x-0 top-px h-px bg-resting" />
          <Base.Indicator className="bg-ink data-disabled:bg-tertiary" />
          {(thumbLabels ?? [undefined]).map((name, i) => (
            <Base.Thumb
              key={name ?? i}
              index={i}
              aria-label={name}
              getAriaValueText={(figure) => figure}
              className={THUMB}
            />
          ))}
        </Base.Track>
      </Base.Control>
    </Base.Root>
  );
}

export function Slider({ onChange, ...rest }: SliderProps) {
  return (
    <Frame
      {...rest}
      onChange={(next) => {
        if (typeof next === 'number') onChange(next);
      }}
    />
  );
}

/** Two thumbs on one track; one pushes the other along rather than crossing it. */
export function RangeSlider({
  value,
  onChange,
  thumbLabels = ['Minimum', 'Maximum'],
  ...rest
}: RangeSliderProps) {
  return (
    <Frame
      {...rest}
      thumbLabels={thumbLabels}
      value={[...value]}
      onChange={(next) => {
        if (typeof next === 'number') return;
        const [low, high] = next;
        if (low !== undefined && high !== undefined) onChange([low, high]);
      }}
    />
  );
}
