// SVG paths for a line that may have gaps.

export interface PlotPoint {
  x: number;
  y: number;
}

/** Runs of neighbouring points; a missing one (`null`) ends a run. */
export function runs(points: readonly (PlotPoint | null)[]): PlotPoint[][] {
  const all: PlotPoint[][] = [];
  let run: PlotPoint[] = [];
  for (const p of points) {
    if (p !== null) {
      if (run.length === 0) all.push(run);
      run.push(p);
    } else if (run.length > 0) run = [];
  }
  return all;
}

const n = (v: number) => String(Math.round(v * 100) / 100);

export const linePath = (run: readonly PlotPoint[]): string =>
  run.map((p, i) => `${i === 0 ? 'M' : 'L'}${n(p.x)} ${n(p.y)}`).join('');

/** The line closed down to `base`. */
export function areaPath(run: readonly PlotPoint[], base: number): string {
  const first = run[0];
  const last = run.at(-1);
  if (first === undefined || last === undefined) return '';
  return `${linePath(run)}L${n(last.x)} ${n(base)}L${n(first.x)} ${n(base)}Z`;
}
