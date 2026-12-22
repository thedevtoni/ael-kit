// A line the size of a word, for a table cell or beside a figure. It scales with its box in CSS, so
// it needs no measuring and renders whole on the server.
import { linePath, type PlotPoint, runs } from './linePath.ts';
import { extent, formatNumber, isValue, linear, type Value } from './scale.ts';

export interface SparklineProps {
  /** Accessible name: what is plotted. */
  label: string;
  values: readonly Value[];
  tone?: 'ink' | 'secondary' | 'accent';
  formatValue?: (value: number) => string;
  /** Stands for a missing reading. */
  noData?: string;
  /** Size classes. */
  className?: string;
}

/** The drawing's own units; stretched to the box. */
const SIZE = 100;
const TONE = {
  ink: ['text-ink', 'bg-ink'],
  secondary: ['text-secondary', 'bg-secondary'],
  accent: ['text-accent', 'bg-accent'],
} as const;

export function Sparkline({
  label,
  values,
  tone = 'ink',
  formatValue = formatNumber,
  noData = 'No data',
  className = 'h-5 w-24',
}: SparklineProps) {
  const [text, bg] = TONE[tone];
  const x = linear([0, values.length - 1], [0, SIZE]);
  const y = linear(extent(values) ?? [0, 0], [SIZE, 0]);
  const points = values.map((v, i): PlotPoint | null => (isValue(v) ? { x: x(i), y: y(v) } : null));
  const lines = runs(points);
  const last = points.findLast((p) => p !== null);
  const dots = lines.flatMap((run) => (run.length === 1 ? run : []));
  if (last != null && !dots.includes(last)) dots.push(last);
  return (
    <span className={`relative inline-block shrink-0 align-middle ${className}`}>
      <span role="img" aria-label={label} className={`absolute inset-[3px] ${text}`}>
        {last === undefined && <span className="absolute inset-x-0 top-1/2 h-px bg-resting" />}
        <svg
          aria-hidden
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          preserveAspectRatio="none"
          className="absolute size-full overflow-visible"
        >
          {lines.map(
            (run) =>
              run.length > 1 && (
                <path
                  key={run[0]?.x}
                  d={linePath(run)}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ),
          )}
        </svg>
        {dots.map((p) => (
          <span
            key={p.x}
            className={`absolute size-[5px] -translate-1/2 ${bg}`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          />
        ))}
      </span>
      <span className="sr-only">
        {values.map((v) => (isValue(v) ? formatValue(v) : noData)).join(', ')}
      </span>
    </span>
  );
}
