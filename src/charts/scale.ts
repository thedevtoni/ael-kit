// Scales, ticks and label fitting for the charts: plain numbers in, plain numbers out.

/** One reading; `null` (or anything not finite) is missing, never zero. */
export type Value = number | null;

export const isValue = (v: Value | undefined): v is number =>
  typeof v === 'number' && Number.isFinite(v);

/** Lowest and highest reading, or `undefined` when there is none. */
export function extent(values: Iterable<Value | undefined>): [number, number] | undefined {
  let range: [number, number] | undefined;
  for (const v of values) {
    if (!isValue(v)) continue;
    if (range === undefined) range = [v, v];
    else if (v < range[0]) range[0] = v;
    else if (v > range[1]) range[1] = v;
  }
  return range;
}

/** The nearest of 1, 2, 5 times a power of ten at or above `raw`. */
function niceStep(raw: number): number {
  const power = 10 ** Math.floor(Math.log10(raw));
  const n = raw / power;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * power;
}

/** Drops the binary noise of `0.1 * 3`. */
const clean = (v: number) => Number(v.toPrecision(12)) + 0;

/**
 * Round ticks that enclose `[lo, hi]`, in at most about `count` steps; the first and last are the
 * axis' domain. `whole` keeps the step at 1 or more, for counts.
 */
export function niceTicks(lo: number, hi: number, count: number, whole = false): number[] {
  let [min, max] = lo <= hi ? [lo, hi] : [hi, lo];
  if (min === max) {
    // A flat line sits mid-axis; a flat zero sits on the baseline.
    const room = Math.abs(min) * 0.2;
    if (room === 0) max = 1;
    else [min, max] = [min - room, max + room];
  }
  let step = niceStep(max / Math.max(1, count) - min / Math.max(1, count));
  if (whole) step = Math.max(1, step);
  const first = Math.floor(clean(min / step));
  const last = Math.ceil(clean(max / step));
  return Array.from({ length: last - first + 1 }, (_, i) => clean((first + i) * step));
}

/** Maps `domain` onto `range`; an empty domain lands mid-range. */
export function linear(
  [d0, d1]: readonly [number, number],
  [r0, r1]: readonly [number, number],
): (v: number) => number {
  if (d0 === d1) return () => (r0 + r1) / 2;
  return (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

/** Index of the position nearest `at`; -1 when there is none. */
export function nearest(positions: readonly number[], at: number): number {
  let best = -1;
  let distance = Number.POSITIVE_INFINITY;
  positions.forEach((p, i) => {
    const d = Math.abs(p - at);
    if (d < distance) [best, distance] = [i, d];
  });
  return best;
}

const NARROW = 6.6;
const WIDE = 11.5;
/** Least space between two labels on an axis. */
const LABEL_GAP = 12;

/**
 * Width of an 11px label, without the DOM: exact for Geist Mono, a little generous for Inter, a
 * full em for scripts beyond Latin, Greek and Cyrillic.
 */
export function textWidth(text: string): number {
  let width = 0;
  for (const char of text) width += (char.codePointAt(0) ?? 0) < 0x1100 ? NARROW : WIDE;
  return Math.ceil(width);
}

export interface PlacedLabel {
  index: number;
  /** Centre, moved in from the edges so the label stays inside. */
  center: number;
}

/**
 * The labels that fit without touching: centred on their positions, inside `[0, end]`. Even steps
 * show every n-th; `uneven` ones, each that clears the one before it.
 */
export function thinLabels(
  positions: readonly number[],
  widths: readonly number[],
  end: number,
  uneven = false,
): PlacedLabel[] {
  const place = (index: number): PlacedLabel => {
    const half = (widths[index] ?? 0) / 2;
    return { index, center: Math.max(half, Math.min(end - half, positions[index] ?? 0)) };
  };
  const clears = (label: PlacedLabel, before: PlacedLabel | undefined): boolean =>
    before === undefined ||
    label.center - before.center >=
      ((widths[before.index] ?? 0) + (widths[label.index] ?? 0)) / 2 + LABEL_GAP;
  if (uneven) {
    const placed: PlacedLabel[] = [];
    positions.forEach((_, i) => {
      const label = place(i);
      if (clears(label, placed.at(-1))) placed.push(label);
    });
    return placed;
  }
  for (let stride = 1; stride < positions.length; stride++) {
    const placed: PlacedLabel[] = [];
    for (let i = 0; i < positions.length; i += stride) placed.push(place(i));
    if (placed.every((label, i) => clears(label, placed[i - 1]))) return placed;
  }
  return positions.length === 0 ? [] : [place(0)];
}

const plain = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 });
const small = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 3 });
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 3 });

export const formatNumber = (v: number): string => (Math.abs(v) < 1 ? small : plain).format(v + 0);

/** For an axis: 500, 5K, 1.5M. */
export const formatTick = (v: number): string =>
  Math.abs(v) < 1000 ? formatNumber(v) : compact.format(v);
