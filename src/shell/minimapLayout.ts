// Minimap geometry in CSS pixels, independent of the canvas that draws it: one row per entity in
// the Explorer's order, each section a gap apart, so the map is the document's own outline. Rows
// step down a ladder of sizes until the whole document fits the column, so it never scrolls on
// a real spec and stays a map on a huge one. A row leads with its facet colour; its bar reads as
// a line of the document, its length the entity's edges against the graph's busiest entity (from
// a floor, so a leaf is still a line), so hubs read at a glance whatever the graph's scale. Hit
// testing reads the same layout the drawing uses.
import type { EntityKind } from '../atoms/kinds.ts';

export interface MinimapEntry {
  key: string;
  title: string;
  kind: EntityKind;
  /** The title is an identifier: set in mono. */
  mono?: boolean;
  /** How long its bar is, against the heaviest entry (its connections, its size). */
  weight: number;
}

export const MINIMAP = {
  /** Space above the first row and below the last. */
  top: 12,
  /** Left edge of the lane, and the space kept clear on its right. */
  inset: 9,
  right: 7,
  /** The facet-coloured lead mark, then a gap before the bar. */
  lead: 3,
  leadGap: 2,
  /** The share of the lane the least connected entity's bar still spans. */
  floor: 0.28,
} as const;

/** Row height, gap between rows, gap between sections: largest first. */
export const LADDER = [
  { row: 4, gap: 2, groupGap: 10 },
  { row: 3, gap: 2, groupGap: 8 },
  { row: 3, gap: 1, groupGap: 6 },
  { row: 2, gap: 1, groupGap: 5 },
  { row: 2, gap: 0, groupGap: 4 },
  { row: 1, gap: 1, groupGap: 3 },
  { row: 1, gap: 0, groupGap: 2 },
] as const;

type Rung = (typeof LADDER)[number];

interface MinimapRow {
  key: string;
  kind: EntityKind;
  /** Top of the row. */
  y: number;
  /** Bar length after the lead mark, in whole pixels. */
  bar: number;
}

export interface MinimapLayout {
  rows: MinimapRow[];
  rung: Rung;
  width: number;
  height: number;
}

/** The room a bar has after the lead mark. */
export const barRoom = (width: number): number =>
  width - MINIMAP.inset - MINIMAP.right - MINIMAP.lead - MINIMAP.leadGap;

/** The rows at one rung; `height` is what they need. */
function place(
  groups: readonly (readonly MinimapEntry[])[],
  rung: Rung,
  width: number,
): MinimapLayout {
  const room = barRoom(width);
  const busiest = Math.max(1, ...groups.flatMap((g) => g.map((d) => d.weight)));
  const rows: MinimapRow[] = [];
  let y = MINIMAP.top;
  for (const group of groups) {
    if (group.length === 0) continue;
    if (rows.length > 0) y += rung.groupGap - rung.gap;
    for (const d of group) {
      const share = MINIMAP.floor + (1 - MINIMAP.floor) * (d.weight / busiest);
      rows.push({
        key: d.key,
        kind: d.kind,
        y,
        bar: Math.round(share * room),
      });
      y += rung.row + rung.gap;
    }
  }
  const last = rows.at(-1);
  return { rows, rung, width, height: (last === undefined ? 0 : last.y + rung.row) + MINIMAP.top };
}

/**
 * The largest rung whose rows fit `height`; the smallest when none does (the column then
 * scrolls). `groups` are the Explorer's sections as entity runs, in reading order.
 */
export function minimapLayout(
  groups: readonly (readonly MinimapEntry[])[],
  { width, height }: { width: number; height: number },
): MinimapLayout {
  let fit = place(groups, LADDER[LADDER.length - 1] ?? LADDER[0], width);
  for (const rung of LADDER) {
    const layout = place(groups, rung, width);
    if (layout.height <= height) return layout;
    fit = layout;
  }
  return fit;
}

/**
 * The row nearest `y` within half a row pitch (a little more on the smallest rungs, so a 1px
 * row is still a target); nothing in the space between sections.
 */
export function rowAt(layout: MinimapLayout, y: number): MinimapRow | undefined {
  const { rows, rung } = layout;
  const reach = Math.max((rung.row + rung.gap) / 2 + 0.5, 2);
  let lo = 0;
  let hi = rows.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const r = rows[mid];
    if (r !== undefined && r.y + rung.row / 2 < y) lo = mid + 1;
    else hi = mid;
  }
  let best: MinimapRow | undefined;
  for (const r of [rows[lo - 1], rows[lo]]) {
    if (r === undefined) continue;
    const d = Math.abs(r.y + rung.row / 2 - y);
    if (d <= reach && (best === undefined || d < Math.abs(best.y + rung.row / 2 - y))) best = r;
  }
  return best;
}

/** The band from the first to the last row on screen, or nothing when none is. */
export function viewportBand(
  layout: MinimapLayout,
  here: ReadonlySet<string>,
): { top: number; bottom: number } | undefined {
  let top = Number.POSITIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;
  for (const r of layout.rows) {
    if (!here.has(r.key)) continue;
    top = Math.min(top, r.y);
    bottom = Math.max(bottom, r.y + layout.rung.row);
  }
  return top > bottom ? undefined : { top, bottom };
}

/**
 * A CSS-pixel rectangle as `[x, y, w, h]` in whole device pixels: edges are rounded, not the
 * size, so neighbours keep their spacing at fractional ratios; a mark never vanishes.
 */
export function deviceRect(
  x: number,
  y: number,
  w: number,
  h: number,
  dpr: number,
): [number, number, number, number] {
  const x0 = Math.round(x * dpr);
  const y0 = Math.round(y * dpr);
  return [
    x0,
    y0,
    Math.max(1, Math.round((x + w) * dpr) - x0),
    Math.max(1, Math.round((y + h) * dpr) - y0),
  ];
}
