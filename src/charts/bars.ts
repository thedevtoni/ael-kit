// Where bars go, along two abstract axes: `main` runs along the categories, `cross` along the
// values, so one layout serves columns and rows.
import { isValue, type Value } from './scale.ts';

export interface Bar {
  series: number;
  index: number;
  value: number;
  /** Start and thickness along the categories. */
  main: number;
  thickness: number;
  /** The two ends along the values, in pixels, lower first. */
  from: number;
  to: number;
}

/** The surface showing between two bars that would touch. */
export const GAP = 2;
const MAX_THICKNESS = 24;

/** Sums per category, above and below zero: what a stack reaches. */
export function stackTotals(series: readonly (readonly Value[])[], index: number) {
  let above = 0;
  let below = 0;
  for (const values of series) {
    const v = values[index];
    if (isValue(v)) v < 0 ? (below += v) : (above += v);
  }
  return { above, below };
}

/** The sum of a category's readings; missing when all of them are. */
export function total(series: readonly (readonly Value[])[], index: number): Value {
  if (!series.some((values) => isValue(values[index]))) return null;
  const { above, below } = stackTotals(series, index);
  return above + below;
}

/** Thickness of one bar in a category's slot, with a third of the slot left as air. */
export const barThickness = (slot: number, abreast: number): number =>
  Math.max(1, Math.min(MAX_THICKNESS, Math.floor((slot * 0.65 - GAP * (abreast - 1)) / abreast)));

/**
 * Bars for `series` over `count` slots. Stacks grow away from zero on both sides, first series
 * nearest to it. A reading other than zero is never thinner than 1px; zero and missing draw nothing.
 */
export function layoutBars({
  series,
  count,
  slot,
  stacked,
  scale,
}: {
  series: readonly (readonly Value[])[];
  count: number;
  slot: number;
  stacked: boolean;
  scale: (value: number) => number;
}): Bar[] {
  const abreast = stacked ? 1 : Math.max(1, series.length);
  const thickness = barThickness(slot, abreast);
  const gap = thickness > GAP ? GAP : 0;
  const group = thickness * abreast + gap * (abreast - 1);
  const bars: Bar[] = [];
  for (let index = 0; index < count; index++) {
    const start = Math.round(index * slot + (slot - group) / 2);
    let above = 0;
    let below = 0;
    series.forEach((values, s) => {
      const value = values[index];
      if (!isValue(value) || value === 0) return;
      const base = stacked ? (value < 0 ? below : above) : 0;
      if (value < 0) below += value;
      else above += value;
      const main = start + (stacked ? 0 : s * (thickness + gap));
      let near = scale(base);
      const far = scale(base + value);
      const way = Math.sign(far - near) || 1;
      if (base !== 0 && Math.abs(far - near) > GAP + 1) near += way * GAP;
      const end = Math.abs(far - near) < 1 ? near + way : far;
      bars.push({
        series: s,
        index,
        value,
        main,
        thickness,
        from: Math.min(near, end),
        to: Math.max(near, end),
      });
    });
  }
  return bars;
}
