// Relations drawn as lines: each has its dash and its end glyph, so the drawing reads without
// colour; the forbid red only repeats what the hatching and the prohibit sign already say.

const STROKE = 1.5;

export interface Point {
  x: number;
  y: number;
}

export type Relation =
  | 'uses'
  | 'forbids'
  | 'implements'
  | 'consumes'
  | 'calls'
  | 'reads'
  | 'writes'
  | 'exposes'
  | 'gated';

/** Dash per relation (SVG `stroke-dasharray`); absent: solid. */
const DASH: Partial<Record<Relation, string>> = {
  forbids: '6 4',
  implements: '1.5 3',
  exposes: '1.5 3',
  gated: '3 3',
};

type EndMark = 'arrow' | 'prohibit' | 'triangle' | 'square' | 'socket';

/** The glyph at each end: `[at src, at dst]`. */
const ENDS: Record<Relation, [EndMark | undefined, EndMark | undefined]> = {
  uses: [undefined, 'arrow'],
  forbids: [undefined, 'prohibit'],
  implements: [undefined, 'triangle'],
  consumes: [undefined, 'socket'],
  calls: [undefined, 'arrow'],
  // Reading flows from the state into the operation.
  reads: ['arrow', undefined],
  writes: [undefined, 'arrow'],
  exposes: [undefined, 'triangle'],
  gated: [undefined, 'square'],
};

/** Each relation as a word, for a key. */
export const REL_LABEL: Record<Relation, string> = {
  uses: 'uses',
  forbids: 'forbids',
  implements: 'implements',
  consumes: 'consumes',
  calls: 'calls',
  reads: 'reads',
  writes: 'writes',
  exposes: 'exposes',
  gated: 'gated by',
};

/** Converts an orthogonal polyline into a smooth SVG path with `radius` px rounded corners. */
function roundedOrthoPath(points: readonly Point[], radius = 6): string {
  const first = points[0];
  if (first === undefined) return '';
  if (points.length === 2) {
    const second = points[1] as Point;
    return `M ${first.x} ${first.y} L ${second.x} ${second.y}`;
  }
  let d = `M ${first.x} ${first.y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1] as Point;
    const curr = points[i] as Point;
    const next = points[i + 1] as Point;
    const d1 = Math.hypot(curr.x - prev.x, curr.y - prev.y);
    const d2 = Math.hypot(next.x - curr.x, next.y - curr.y);
    const r = Math.min(radius, d1 / 2, d2 / 2);
    if (r < 0.5) {
      d += ` L ${curr.x} ${curr.y}`;
      continue;
    }
    const bx = curr.x - ((curr.x - prev.x) / d1) * r;
    const by = curr.y - ((curr.y - prev.y) / d1) * r;
    const ax = curr.x + ((next.x - curr.x) / d2) * r;
    const ay = curr.y + ((next.y - curr.y) / d2) * r;
    d += ` L ${bx} ${by} Q ${curr.x} ${curr.y} ${ax} ${ay}`;
  }
  const last = points[points.length - 1] as Point;
  d += ` L ${last.x} ${last.y}`;
  return d;
}

const STROKE_CLASS = {
  ink: 'stroke-ink',
  inkMuted: 'stroke-ink/60',
  inkSoft: 'stroke-ink/40',
  rail: 'stroke-rail',
  railQuiet: 'stroke-rail/55',
  forbid: 'stroke-forbid',
  forbidQuiet: 'stroke-forbid/40',
};
const FILL_CLASS = {
  ink: 'fill-ink',
  inkMuted: 'fill-ink/60',
  inkSoft: 'fill-ink/40',
  rail: 'fill-rail',
  railQuiet: 'fill-rail/55',
  forbid: 'fill-forbid',
  forbidQuiet: 'fill-forbid/40',
};
export type EdgePaint = keyof typeof STROKE_CLASS;

/** One relation inside an `<svg>`: `points` turn at right angles with 6px corners; a `curve` bows. */
export function EdgeLine({
  points,
  curve,
  rel,
  paint,
  width = STROKE,
}: {
  points: readonly Point[];
  curve?: { start: Point; c1: Point; c2: Point; end: Point };
  rel: Relation;
  paint: EdgePaint;
  width?: number;
}) {
  const [atSrc, atDst] = ENDS[rel];
  const hatched = rel === 'forbids';
  if (curve !== undefined) {
    const d = `M ${curve.start.x} ${curve.start.y} C ${curve.c1.x} ${curve.c1.y} ${curve.c2.x} ${curve.c2.y} ${curve.end.x} ${curve.end.y}`;
    return (
      <>
        <path
          d={d}
          className={`fill-none ${STROKE_CLASS[paint]}`}
          strokeWidth={hatched ? Math.max(1, width * 0.85) : width}
          strokeDasharray={hatched ? '4 3' : DASH[rel]}
          strokeLinecap={hatched ? 'butt' : 'round'}
        />
        {hatched && (
          <path
            d={d}
            className={`fill-none ${STROKE_CLASS[paint]}`}
            strokeWidth={Math.max(5.5, width * 4.5)}
            strokeDasharray="1.25 6.75"
            strokeLinecap="butt"
            opacity={0.75}
          />
        )}
        {atSrc !== undefined && (
          <End mark={atSrc} tip={curve.start} from={curve.c1} paint={paint} />
        )}
        {atDst !== undefined && <End mark={atDst} tip={curve.end} from={curve.c2} paint={paint} />}
      </>
    );
  }
  const first = points[0];
  const second = points[1];
  const last = points[points.length - 1];
  const before = points[points.length - 2];
  if (first === undefined || second === undefined || last === undefined || before === undefined) {
    return null;
  }
  const d = roundedOrthoPath(points, 6);
  return (
    <>
      <path
        d={d}
        className={`fill-none ${STROKE_CLASS[paint]}`}
        strokeWidth={hatched ? Math.max(1, width * 0.85) : width}
        strokeDasharray={hatched ? '4 3' : DASH[rel]}
        strokeLinecap={hatched ? 'butt' : 'round'}
        strokeLinejoin="round"
      />
      {hatched && (
        <path
          d={d}
          className={`fill-none ${STROKE_CLASS[paint]}`}
          strokeWidth={Math.max(5.5, width * 4.5)}
          strokeDasharray="1.25 6.75"
          strokeLinecap="butt"
          opacity={0.75}
        />
      )}
      {atSrc !== undefined && <End mark={atSrc} tip={first} from={second} paint={paint} />}
      {atDst !== undefined && <End mark={atDst} tip={last} from={before} paint={paint} />}
    </>
  );
}

/** An end glyph at `tip`, oriented along the segment arriving from `from`. */
function End({
  mark,
  tip,
  from,
  paint,
}: {
  mark: EndMark;
  tip: Point;
  from: Point;
  paint: EdgePaint;
}) {
  const len = Math.hypot(tip.x - from.x, tip.y - from.y) || 1;
  const ux = (tip.x - from.x) / len;
  const uy = (tip.y - from.y) / len;
  // Back along the segment by `b`, then across it by `a`.
  const at = (b: number, a: number) => `${tip.x - ux * b - uy * a},${tip.y - uy * b + ux * a}`;
  const stroke = STROKE_CLASS[paint];
  switch (mark) {
    case 'arrow':
      return (
        <polygon
          points={`${at(0, 0)} ${at(7, 3.5)} ${at(7, -3.5)}`}
          className={FILL_CLASS[paint]}
        />
      );
    case 'triangle':
      return (
        <polygon
          points={`${at(0, 0)} ${at(8, 4.5)} ${at(8, -4.5)}`}
          className={`fill-ground ${stroke}`}
          strokeWidth={STROKE}
        />
      );
    case 'square':
      return (
        <polygon
          points={`${at(0, 3)} ${at(6, 3)} ${at(6, -3)} ${at(0, -3)}`}
          className={`fill-ground ${stroke}`}
          strokeWidth={STROKE}
        />
      );
    case 'socket':
      return (
        <polyline
          points={`${at(6, 4)} ${at(2, 4)} ${at(2, -4)} ${at(6, -4)}`}
          className={`fill-none ${stroke}`}
          strokeWidth={STROKE}
        />
      );
    case 'prohibit': {
      // The prohibit sign at the end it may not reach: a ring on the line, slashed.
      const r = 4.5;
      const cx = tip.x - ux * (r + 1.5);
      const cy = tip.y - uy * (r + 1.5);
      const d = r * Math.SQRT1_2;
      return (
        <g className={stroke} strokeWidth={STROKE}>
          <circle cx={cx} cy={cy} r={r} className="fill-ground" />
          <line x1={cx - d} y1={cy + d} x2={cx + d} y2={cy - d} />
        </g>
      );
    }
  }
}

