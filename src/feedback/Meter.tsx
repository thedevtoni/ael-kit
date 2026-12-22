import { Prose } from '../atoms/Prose.tsx';

/**
 * A short meter up to 240 wide: the filled share in secondary over a hairline track. No colour
 * by value. Decorative: print the figure it draws beside it.
 */
export function MeterBar({ fraction }: { fraction: number }) {
  return (
    <div aria-hidden className="relative h-[3px] w-full max-w-[240px]">
      <div className="absolute inset-x-0 top-px h-px bg-resting" />
      <div
        className="absolute inset-y-0 left-0 bg-secondary"
        style={{ width: `${fraction * 100}%` }}
      />
    </div>
  );
}

const n = (x: number) => x.toLocaleString('en-US');

/** `value / total` and what it counts, over its bar. A zero total has nothing to draw. */
export function Meter({
  value,
  total,
  label,
  empty = 'Nothing to measure.',
}: {
  value: number;
  total: number;
  label: string;
  empty?: string;
}) {
  if (total === 0) return <p className="t-note">{empty}</p>;
  return (
    <div className="flex flex-col gap-1.5">
      <p className="flex items-baseline gap-2">
        <span className="t-strong shrink-0 whitespace-nowrap tabular-nums">
          {`${n(value)} / ${n(total)}`}
        </span>
        <Prose text={label} className="t-label" />
      </p>
      <MeterBar fraction={value / total} />
    </div>
  );
}
