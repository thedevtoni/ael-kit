'use client';
// Amounts by category, as columns or as rows; several series side by side or stacked. Rows suit
// long names: the chart grows with them.
import { useId, useRef } from 'react';
import { layoutBars, stackTotals, total } from './bars.ts';
import { ChartFrame, type ChartProps, useWidth } from './ChartFrame.tsx';
import {
  extent,
  formatNumber,
  formatTick as defaultTick,
  isValue,
  linear,
  niceTicks,
  textWidth,
  thinLabels,
} from './scale.ts';
import { FillDefs, fillOf, seriesLooks } from './series.tsx';

export interface BarChartProps extends ChartProps {
  /** The categories' names. */
  points: readonly string[];
  /** Rows instead of columns. */
  horizontal?: boolean;
  /** Series on top of each other, summed in the readout; for parts of a whole. */
  stacked?: boolean;
  /** The sum's name. */
  totalLabel?: string;
  /** Prints each bar's value at its end, in place of the axis; one series only, where they fit. */
  showValues?: boolean;
  /** The category, by index, to draw in the accent; one series only. */
  emphasis?: number;
  /** Columns are 200 high unless set; rows take what they need. */
  height?: number;
}

const AXIS = 24;
const TOP = 8;
/** Narrowest column slot whose name is cut to fit; below it only every n-th name shows. */
const NAMED_SLOT = 44;

export function BarChart({
  label,
  points,
  series,
  pointLabel,
  formatValue = formatNumber,
  formatTick = formatValue === formatNumber ? defaultTick : formatValue,
  noData = 'No data',
  horizontal = false,
  stacked = false,
  totalLabel = 'Total',
  showValues = false,
  emphasis,
  height: given,
}: BarChartProps) {
  const box = useRef<HTMLDivElement>(null);
  const width = useWidth(box);
  const id = useId();
  const looks = seriesLooks(series);
  const count = points.length;
  const data = series.map((s) => s.values);
  const single = series.length === 1;

  const values = data.flatMap((v) => v.slice(0, count)).filter(isValue);
  const reach = stacked
    ? points.flatMap((_, i) => {
        const { above, below } = stackTotals(data, i);
        return [above, below];
      })
    : values;
  const [lo, hi] = extent([0, ...reach]) ?? [0, 0];
  const whole = values.every(Number.isInteger);
  const printed = values.map((v) => textWidth(formatValue(v)));
  const valueWidth = Math.max(0, ...printed);

  // Columns: names under them on one line, or two where one would not hold them.
  const row = Math.max(28, stacked ? 0 : series.length * 14 + 12);
  const tickWidth = (ticks: readonly number[]) =>
    Math.max(...ticks.map((t) => textWidth(formatTick(t))));

  let slot: number;
  let start: number;
  let ticks: number[];
  let scale: (v: number) => number;
  let height: number;
  /** Where the plot ends across the box, and down it. */
  let right = width;
  let floor: number;
  let bare: boolean;
  let lines = 1;

  if (horizontal) {
    bare = showValues && single;
    floor = given === undefined ? Math.max(1, count) * row : given - (bare ? 0 : AXIS);
    height = given ?? floor + (bare ? 0 : AXIS);
    slot = floor / Math.max(1, count);
    start = Math.min(width * 0.4, Math.max(0, ...points.map(textWidth)) + 12);
    const room = Math.max(1, width - start);
    ticks = niceTicks(lo, hi, Math.max(1, Math.min(5, Math.floor(room / 72))), whole);
    const pad = bare ? valueWidth + 6 : 0;
    // The outer ticks' labels hang half over the plot's ends.
    const hang = bare ? 0 : textWidth(formatTick(ticks.at(-1) ?? 0)) / 2;
    right = Math.max(start + 1, width - (bare && hi > 0 ? pad : hang));
    const domain = bare ? ([lo, hi || (lo < 0 ? 0 : 1)] as const) : ([ticks[0] ?? 0, ticks.at(-1) ?? 1] as const);
    scale = linear(domain, [start + (bare && lo < 0 ? pad : 0.5), right]);
  } else {
    height = given ?? 200;
    const estimate = width / Math.max(1, count);
    bare = showValues && single && valueWidth + 4 <= estimate;
    const wants = (space: number) =>
      space >= NAMED_SLOT && points.some((p) => textWidth(p) > space - 6) ? 2 : 1;
    lines = wants(estimate);
    floor = height - AXIS - (lines - 1) * 16;
    ticks = niceTicks(lo, hi, Math.max(1, Math.min(4, Math.floor((floor - TOP) / 36))), whole);
    start = bare ? 0 : Math.min(width * 0.4, tickWidth(ticks) + 8);
    slot = Math.max(0, width - start) / Math.max(1, count);
    const domain = bare ? ([lo, hi || (lo < 0 ? 0 : 1)] as const) : ([ticks[0] ?? 0, ticks.at(-1) ?? 1] as const);
    scale = linear(domain, [
      floor - 0.5 - (bare && lo < 0 ? 18 : 0),
      TOP + 0.5 + (bare && hi > 0 ? 10 : 0),
    ]);
  }

  const bars = layoutBars({ series: data, count, slot, stacked, scale });
  const offset = horizontal ? 0 : start;
  const middles = points.map((_, i) => offset + (i + 0.5) * slot);
  const cut = slot >= NAMED_SLOT;
  const shown = horizontal
    ? []
    : cut
      ? middles.map((center, index) => ({ index, center }))
      : thinLabels(middles, points.map((p) => Math.min(120, textWidth(p))), width);
  const crisp = (v: number) => Math.round(v - 0.5) + 0.5;

  return (
    <ChartFrame
      box={box}
      id={id}
      label={label}
      height={height}
      points={points}
      pointLabel={pointLabel}
      series={series}
      looks={looks}
      formatValue={formatValue}
      noData={noData}
      total={stacked && !single ? { label: totalLabel, of: (i) => total(data, i) } : undefined}
      keys={horizontal ? 'y' : 'x'}
      side={horizontal ? 'bottom' : 'right'}
      indexAt={(px, py) =>
        slot === 0
          ? -1
          : Math.max(0, Math.min(count - 1, Math.floor((horizontal ? py : px - start) / slot)))
      }
      anchorOf={(i) =>
        horizontal
          ? { left: start, top: i * slot, width: right - start, height: slot }
          : { left: offset + i * slot, top: TOP, width: slot, height: floor - TOP }
      }
    >
      {(reading) =>
        width > 0 && (
          <>
            <svg aria-hidden width={width} height={height} className="absolute inset-0 overflow-visible">
              <FillDefs id={id} looks={looks} />
              {reading !== undefined && (
                <rect
                  className="fill-resting opacity-35"
                  {...(horizontal
                    ? { x: 0, y: reading * slot, width, height: slot }
                    : { x: offset + reading * slot, y: TOP, width: slot, height: height - TOP })}
                />
              )}
              <g shapeRendering="crispEdges" className="stroke-resting">
                {!bare &&
                  ticks.map((t) => (
                    <path
                      key={t}
                      d={
                        horizontal
                          ? `M${crisp(scale(t))} 0V${floor}`
                          : `M${start} ${crisp(scale(t))}H${right}`
                      }
                    />
                  ))}
              </g>
              {bars.map((b) => {
                const place = horizontal
                  ? { x: b.from, y: b.main, width: b.to - b.from, height: b.thickness }
                  : { x: offset + b.main, y: b.from, width: b.thickness, height: b.to - b.from };
                const solid = looks[b.series]?.fill === 'solid';
                const outlined = !solid && place.width > 2 && place.height > 2;
                const tone =
                  single && b.index === emphasis ? 'text-accent' : looks[b.series]?.text;
                return (
                  <g key={`${b.series}-${b.index}`} className={tone}>
                    {outlined && <rect {...place} className="fill-ground" />}
                    <rect {...place} fill={solid || !outlined ? 'currentColor' : fillOf(id, looks, b.series)} />
                    {outlined && (
                      <rect
                        x={place.x + 0.5}
                        y={place.y + 0.5}
                        width={place.width - 1}
                        height={place.height - 1}
                        fill="none"
                        stroke="currentColor"
                      />
                    )}
                  </g>
                );
              })}
              <path
                shapeRendering="crispEdges"
                className="stroke-tertiary"
                d={
                  horizontal
                    ? `M${crisp(scale(0))} 0V${floor}`
                    : `M${start} ${crisp(scale(0))}H${right}`
                }
              />
            </svg>
            {!bare &&
              ticks.map((t) => (
                <span
                  key={t}
                  aria-hidden
                  className={`t-mono-s absolute whitespace-nowrap ${horizontal ? '-translate-x-1/2' : 'left-0 truncate text-right'}`}
                  style={
                    horizontal
                      ? { left: scale(t), top: floor + 5 }
                      : { top: scale(t) - 8, width: start - 8 }
                  }
                >
                  {formatTick(t)}
                </span>
              ))}
            {horizontal &&
              points.map((name, i) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: names may repeat; the position is the point
                  key={i}
                  aria-hidden
                  className="t-label absolute left-0 truncate"
                  style={{ top: (i + 0.5) * slot - 10, width: Math.max(0, start - 8) }}
                >
                  {name}
                </span>
              ))}
            {shown.map(({ index, center }) => (
              <span
                key={index}
                aria-hidden
                className={`t-note absolute -translate-x-1/2 text-center ${lines === 2 ? 'line-clamp-2 break-words' : 'truncate'}`}
                style={{
                  left: center,
                  top: floor + 7,
                  ...(cut ? { width: slot - 4 } : { maxWidth: 120 }),
                }}
              >
                {points[index]}
              </span>
            ))}
            {bare &&
              points.map((_, i) => {
                const v = data[0]?.[i];
                if (!isValue(v)) return null;
                const end = scale(v);
                const past = v < 0;
                return (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: names may repeat; the position is the point
                    key={i}
                    aria-hidden
                    className={`t-mono-s absolute whitespace-nowrap ${horizontal ? (past ? '-translate-x-full' : '') : '-translate-x-1/2'}`}
                    style={
                      horizontal
                        ? { left: end + (past ? -6 : 6), top: (i + 0.5) * slot - 8 }
                        : { left: middles[i], top: past ? end + 2 : end - 18 }
                    }
                  >
                    {formatValue(v)}
                  </span>
                );
              })}
          </>
        )
      }
    </ChartFrame>
  );
}
