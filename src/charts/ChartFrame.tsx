'use client';
// What every chart shares: the measured box, the reading under the pointer or the arrow keys on the
// popup surface, the key, and the same data as a table for assistive tech.
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';
import { Legend, LegendItem } from '../map/Legend.tsx';
import { isValue, type Value } from './scale.ts';
import { type ChartSeries, SeriesKey, type SeriesLook } from './series.tsx';

/** What the charts take in common. */
export interface ChartProps {
  /** Accessible name, and the caption of the data table: what is plotted. */
  label: string;
  series: readonly ChartSeries[];
  /** What the points are ("Day"), heading the table's first column. */
  pointLabel?: string;
  /** Values in the readout and the table. */
  formatValue?: (value: number) => string;
  /** Values on the axis; `formatValue` when that is given. */
  formatTick?: (value: number) => string;
  /** Stands for a missing reading, and for a chart without any. */
  noData?: string;
}

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The element's width: 0 on the server, measured before the first paint, then tracked. */
export function useWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return;
    setWidth(el.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => {
      if (entry !== undefined) setWidth(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

export function ChartFrame({
  box,
  id,
  label,
  height,
  points,
  pointLabel,
  series,
  looks,
  line = false,
  legendClass = '',
  formatValue,
  noData,
  total,
  keys,
  side,
  indexAt,
  anchorOf,
  children,
}: {
  box: RefObject<HTMLDivElement | null>;
  /** Of the drawing's `FillDefs`. */
  id: string;
  label: string;
  height: number;
  /** The points' names. */
  points: readonly string[];
  pointLabel: string | undefined;
  series: readonly ChartSeries[];
  looks: readonly SeriesLook[];
  line?: boolean;
  legendClass?: string;
  formatValue: (value: number) => string;
  noData: string;
  /** A closing row: the sum of each point's readings. */
  total?: { label: string; of: (index: number) => Value };
  /** The arrow keys that walk the points. */
  keys: 'x' | 'y';
  /** The readout's side of its anchor. */
  side: 'right' | 'bottom';
  /** The point for a pointer position inside the box; -1 for none. */
  indexAt: (x: number, y: number) => number;
  /** The part of the box the readout stands beside. */
  anchorOf: (index: number) => Box;
  /** The drawing, given the point being read. */
  children: (at: number | undefined) => ReactNode;
}) {
  const [reading, setReading] = useState<{ at: number; by: 'pointer' | 'keys' } | null>(null);
  const [last, setLast] = useState(0);
  const count = points.length;
  const empty = !series.some((s) => s.values.slice(0, count).some(isValue));
  const at = reading !== null && !empty && reading.at < count ? reading.at : undefined;

  const read = (index: number, by: 'pointer' | 'keys') => {
    if (index < 0 || index >= count) return;
    setLast(index);
    setReading((r) => (r?.at === index && r.by === by ? r : { at: index, by }));
  };
  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    read(indexAt(e.clientX - r.left, e.clientY - r.top), 'pointer');
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && at !== undefined) {
      e.stopPropagation();
      setReading(null);
      return;
    }
    const [back, on] = keys === 'x' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    const from = Math.min(last, count - 1);
    const to =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? count - 1
          : e.key === back
            ? Math.max(0, at === undefined ? from : at - 1)
            : e.key === on
              ? Math.min(count - 1, at === undefined ? from : at + 1)
              : undefined;
    if (to === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    read(to, 'keys');
  };

  const text = (v: Value | undefined) => (isValue(v) ? formatValue(v) : noData);
  const anchor = at === undefined ? undefined : anchorOf(at);
  const { left = 0, top = 0, width = 0, height: tall = 0 } = anchor ?? {};
  const target = useMemo(
    () => ({
      contextElement: box.current ?? undefined,
      getBoundingClientRect: () => {
        const r = box.current?.getBoundingClientRect();
        return new DOMRect((r?.left ?? 0) + left, (r?.top ?? 0) + top, width, tall);
      },
    }),
    [box, left, top, width, tall],
  );

  return (
    <div className="@container relative flex w-full min-w-0 flex-col gap-2">
      {series.length > 1 && (
        // The table names the series to assistive tech.
        <div aria-hidden className={legendClass}>
          <Legend>
            {series.map((s, i) => (
              <LegendItem key={s.id} label={s.label}>
                <SeriesKey id={id} looks={looks} index={i} line={line} />
              </LegendItem>
            ))}
          </Legend>
        </div>
      )}
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the arrow keys walk its points */}
      <div
        ref={box}
        role="img"
        aria-label={label}
        tabIndex={empty ? undefined : 0}
        className="relative w-full touch-pan-y select-none"
        style={{ height }}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={(e) => {
          // A finger lifts to look; what it read stays until focus goes elsewhere.
          if (e.pointerType === 'mouse') setReading(null);
        }}
        onPointerCancel={() => setReading(null)}
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible')) read(Math.min(last, count - 1), 'keys');
        }}
        onBlur={() => setReading(null)}
        onKeyDown={onKeyDown}
      >
        {empty ? (
          <span className="t-note absolute inset-0 flex items-center justify-center border-resting border-y">
            {noData}
          </span>
        ) : (
          children(at)
        )}
      </div>
      <BaseTooltip.Root
        open={at !== undefined}
        disableHoverablePopup
        onOpenChange={(open, details) => {
          if (!open && details.reason === 'escape-key') setReading(null);
        }}
      >
        <BaseTooltip.Portal>
          <BaseTooltip.Positioner
            anchor={target}
            side={side}
            align={side === 'right' ? 'start' : 'center'}
            sideOffset={8}
            collisionPadding={8}
            className="pointer-events-none z-50"
          >
            <BaseTooltip.Popup
              aria-hidden
              className="surface-popup motion-popup flex max-w-[260px] flex-col gap-0.5 px-2 py-1"
            >
              {at !== undefined && (
                <>
                  <span className="t-note break-words">{points[at]}</span>
                  {series.map((s, i) => (
                    <span key={s.id} className="flex items-center gap-1.5">
                      {series.length > 1 && (
                        <SeriesKey id={id} looks={looks} index={i} line={line} />
                      )}
                      <span className="t-label min-w-0 break-words">{s.label}</span>
                      <span className="t-strong ml-auto shrink-0 pl-3 tabular-nums">
                        {text(s.values[at])}
                      </span>
                    </span>
                  ))}
                  {total !== undefined && (
                    <span className="flex items-center border-resting border-t pt-0.5">
                      <span className="t-label">{total.label}</span>
                      <span className="t-strong ml-auto pl-3 tabular-nums">
                        {text(total.of(at))}
                      </span>
                    </span>
                  )}
                </>
              )}
            </BaseTooltip.Popup>
          </BaseTooltip.Positioner>
        </BaseTooltip.Portal>
      </BaseTooltip.Root>
      <span role="status" className="sr-only">
        {at !== undefined &&
          reading?.by === 'keys' &&
          `${points[at]}: ${series.map((s) => `${s.label} ${text(s.values[at])}`).join(', ')}${
            total === undefined ? '' : `, ${total.label} ${text(total.of(at))}`
          }`}
      </span>
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              {pointLabel === undefined ? <td /> : <th scope="col">{pointLabel}</th>}
              {series.map((s) => (
                <th key={s.id} scope="col">
                  {s.label}
                </th>
              ))}
              {total !== undefined && <th scope="col">{total.label}</th>}
            </tr>
          </thead>
          <tbody>
            {points.map((name, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: names may repeat; the position is the point
              <tr key={i}>
                <th scope="row">{name}</th>
                {series.map((s) => (
                  <td key={s.id}>{text(s.values[i])}</td>
                ))}
                {total !== undefined && <td>{text(total.of(i))}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
