'use client';
// Series over a continuous axis. Series are named at their line ends where they fit, in a key where
// they do not.
import { useId, useRef } from 'react';
import { ChartFrame, type ChartProps, useWidth } from './ChartFrame.tsx';
import { areaPath, linePath, type PlotPoint, runs } from './linePath.ts';
import {
  extent,
  formatNumber,
  formatTick as defaultTick,
  isValue,
  linear,
  nearest,
  niceTicks,
  textWidth,
  thinLabels,
} from './scale.ts';
import { seriesLooks } from './series.tsx';

export interface LineChartProps extends ChartProps {
  /** The points' names, evenly spaced; or numbers (timestamps too), ascending, spaced to scale. */
  points: readonly string[] | readonly number[];
  /** Names a numeric point. */
  formatPoint?: (point: number) => string;
  /** A wash between each line and zero; the axis then includes zero. */
  area?: boolean;
  /** Start the axis at zero even when the data stays far from it. */
  fromZero?: boolean;
  height?: number;
}

/** The container width from which line ends carry names: `@min-[480px]` hides the key to match. */
const NAMED_FROM = 480;
const AXIS = 24;
const TOP = 8;
const END_LABEL = 16;

export function LineChart({
  label,
  points,
  series,
  pointLabel,
  formatPoint = formatNumber,
  formatValue = formatNumber,
  formatTick = formatValue === formatNumber ? defaultTick : formatValue,
  noData = 'No data',
  area = false,
  fromZero = area,
  height = 200,
}: LineChartProps) {
  const box = useRef<HTMLDivElement>(null);
  const width = useWidth(box);
  const id = useId();
  const looks = seriesLooks(series);
  const names = points.map((p) => (typeof p === 'number' ? formatPoint(p) : p));

  // Values, down the box: independent of the width, so the server knows if the line ends can be named.
  const values = series.flatMap((s) => s.values.slice(0, points.length)).filter(isValue);
  const [lo, hi] = extent(fromZero ? [0, ...values] : values) ?? [0, 0];
  const floor = height - AXIS;
  const ticks = niceTicks(
    lo,
    hi,
    Math.max(1, Math.min(4, Math.floor((floor - TOP) / 36))),
    values.every(Number.isInteger),
  );
  const domain = [ticks[0] ?? 0, ticks.at(-1) ?? 1] as const;
  const y = linear(domain, [floor - 0.5, TOP + 0.5]);

  const ends = series.map((s) => {
    const v = s.values[points.length - 1];
    return isValue(v) ? y(v) : undefined;
  });
  const nameable =
    series.length > 1 &&
    ends.every(
      (end, i) =>
        end !== undefined &&
        ends.every((other, j) => i === j || Math.abs((other ?? end) - end) >= END_LABEL),
    );
  const named = nameable && width >= NAMED_FROM;

  // Points, across it.
  const left = Math.min(width * 0.4, Math.max(...ticks.map((t) => textWidth(formatTick(t)))) + 8);
  const endRoom = Math.min(140, Math.max(0, ...series.map((s) => textWidth(s.label))) + 10);
  const right = Math.max(left + 1, width - (named ? endRoom : 4));
  const at = points.map((p, i) => (typeof p === 'number' ? p : i));
  const x = linear([at[0] ?? 0, at.at(-1) ?? 0], [left + 4, right]);
  const xs = at.map(x);
  const shown = thinLabels(
    xs,
    names.map((name) => Math.min(120, textWidth(name))),
    width,
    typeof points[0] === 'number',
  );
  const zero = y(Math.max(domain[0], Math.min(domain[1], 0)));

  return (
    <ChartFrame
      box={box}
      id={id}
      label={label}
      height={height}
      points={names}
      pointLabel={pointLabel}
      series={series}
      looks={looks}
      line
      legendClass={nameable ? '@min-[480px]:hidden' : ''}
      formatValue={formatValue}
      noData={noData}
      keys="x"
      side="right"
      indexAt={(px) => nearest(xs, px)}
      anchorOf={(i) => ({ left: xs[i] ?? 0, top: TOP, width: 0, height: floor - TOP })}
    >
      {(reading) =>
        width > 0 && (
          <>
            <svg aria-hidden width={width} height={height} className="absolute inset-0 overflow-visible">
              <g shapeRendering="crispEdges">
                {ticks.map((t) => (
                  <path
                    key={t}
                    d={`M${left} ${Math.round(y(t) - 0.5) + 0.5}H${right}`}
                    className={t === 0 || t === ticks[0] ? 'stroke-tertiary' : 'stroke-resting'}
                  />
                ))}
                {reading !== undefined && (
                  <path
                    d={`M${Math.round(xs[reading] ?? 0) + 0.5} ${TOP}V${floor}`}
                    className="stroke-rail"
                  />
                )}
              </g>
              {series.map((s, i) => {
                const line = xs.map((px, j): PlotPoint | null => {
                  const v = s.values[j];
                  return isValue(v) ? { x: px, y: y(v) } : null;
                });
                const here = reading === undefined ? undefined : line[reading];
                return (
                  <g key={s.id} className={looks[i]?.text}>
                    {runs(line).map((run) => {
                      const only = run.length === 1 ? run[0] : undefined;
                      return (
                        <g key={run[0]?.x}>
                          {area && (
                            <path d={areaPath(run, zero)} fill="currentColor" opacity={0.1} />
                          )}
                          {only === undefined ? (
                            <path
                              d={linePath(run)}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              strokeLinejoin="round"
                              strokeDasharray={looks[i]?.dash}
                            />
                          ) : (
                            <Square at={only} size={6} />
                          )}
                        </g>
                      );
                    })}
                    {here != null && <Square at={here} size={8} ring />}
                  </g>
                );
              })}
            </svg>
            {ticks.map((t) => (
              <span
                key={t}
                aria-hidden
                className="t-mono-s absolute left-0 truncate text-right"
                style={{ top: y(t) - 8, width: left - 8 }}
              >
                {formatTick(t)}
              </span>
            ))}
            {shown.map(({ index, center }) => (
              <span
                key={index}
                aria-hidden
                className="t-note absolute max-w-[120px] -translate-x-1/2 truncate"
                style={{ left: center, top: floor + 7 }}
              >
                {names[index]}
              </span>
            ))}
            {named &&
              series.map((s, i) => (
                <span
                  key={s.id}
                  aria-hidden
                  className="t-note absolute truncate"
                  style={{ left: right + 8, top: (ends[i] ?? 0) - 8, width: endRoom - 8 }}
                >
                  {s.label}
                </span>
              ))}
          </>
        )
      }
    </ChartFrame>
  );
}

/** A reading's mark: square, as every mark of the system. */
function Square({ at, size, ring = false }: { at: PlotPoint; size: number; ring?: boolean }) {
  return (
    <rect
      x={at.x - size / 2}
      y={at.y - size / 2}
      width={size}
      height={size}
      fill="currentColor"
      className={ring ? 'stroke-ground' : undefined}
      strokeWidth={ring ? 2 : undefined}
      paintOrder="stroke"
    />
  );
}
