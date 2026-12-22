// How series look and are told apart. The order is fixed and checked for colour blindness between
// neighbours; each also has its own dash (lines) and fill (bars), so none rests on colour alone.
import type { ReactNode } from 'react';
import type { Value } from './scale.ts';

export type ChartTone =
  | 'ink'
  | 'accent'
  | 'secondary'
  | 'architecture'
  | 'reasoning'
  | 'intent'
  | 'behavior';

export interface ChartSeries {
  id: string;
  label: string;
  /** One per point; `null` where there is no reading. */
  values: readonly Value[];
  /**
   * Fixes the series' colour, so it survives filtering. Left out, one series is ink and several
   * take the palette in order (five at most); beside an `accent` series the rest turn secondary.
   */
  tone?: ChartTone;
}

type Fill = 'solid' | 'hatch' | 'tint' | 'dots' | 'cross';

export interface SeriesLook {
  /** Sets `currentColor`. */
  text: string;
  /** SVG `stroke-dasharray`; absent: solid. */
  dash?: string;
  fill: Fill;
}

const PALETTE = ['architecture', 'reasoning', 'intent', 'behavior', 'ink'] as const;

const TEXT: Record<ChartTone, string> = {
  ink: 'text-ink',
  accent: 'text-accent',
  secondary: 'text-secondary',
  architecture: 'text-layer-architecture',
  reasoning: 'text-layer-reasoning',
  intent: 'text-layer-intent',
  behavior: 'text-layer-behavior',
};

const MARKS: readonly Omit<SeriesLook, 'text'>[] = [
  { fill: 'solid' },
  { dash: '6 3', fill: 'hatch' },
  { dash: '1.5 3', fill: 'tint' },
  { dash: '8 3 1.5 3', fill: 'dots' },
  { dash: '14 4', fill: 'cross' },
];

export function seriesLooks(series: readonly ChartSeries[]): SeriesLook[] {
  const emphasised = series.some((s) => s.tone === 'accent');
  let muted = 0;
  return series.map((s, i) => {
    const tone =
      s.tone ??
      (series.length === 1 ? 'ink' : emphasised ? 'secondary' : (PALETTE[i] ?? 'secondary'));
    if (tone === 'accent' || series.length === 1) return { text: TEXT[tone], fill: 'solid' };
    const slot =
      tone === 'secondary' ? 1 + (muted++ % (MARKS.length - 1)) : PALETTE.indexOf(tone);
    return { text: TEXT[tone], fill: 'solid', ...MARKS[slot] };
  });
}

const TILE: Record<Exclude<Fill, 'solid'>, ReactNode> = {
  hatch: <path d="M-1 1L1 -1M0 5L5 0M4 6L6 4" stroke="currentColor" strokeWidth={1.25} />,
  tint: null,
  dots: <path d="M1 1h1.5v1.5h-1.5zM3.5 3.5h1.5v1.5h-1.5z" fill="currentColor" />,
  cross: (
    <path d="M0 5L5 0M0 0L5 5" stroke="currentColor" strokeWidth={1} />
  ),
};

/** The `<defs>` a drawing's bars refer to; `id` is the drawing's own. */
export function FillDefs({ id, looks }: { id: string; looks: readonly SeriesLook[] }) {
  return (
    <defs>
      {looks.map(({ fill, text }, i) =>
        fill === 'solid' ? null : (
          <pattern
            // biome-ignore lint/suspicious/noArrayIndexKey: the pattern is named by its position
            key={i}
            id={`${id}-${i}`}
            className={text}
            width={5}
            height={5}
            patternUnits="userSpaceOnUse"
          >
            <rect width={5} height={5} fill="currentColor" opacity={fill === 'tint' ? 0.35 : 0.15} />
            {TILE[fill]}
          </pattern>
        ),
      )}
    </defs>
  );
}

export const fillOf = (id: string, looks: readonly SeriesLook[], i: number): string =>
  looks[i]?.fill === 'solid' ? 'currentColor' : `url(#${id}-${i})`;

/** A series' mark beside its name, as the plot draws it. */
export function SeriesKey({ id, looks, index, line }: {
  /** Of the `FillDefs` to use. */
  id: string;
  looks: readonly SeriesLook[];
  index: number;
  line: boolean;
}) {
  const look = looks[index];
  if (look === undefined) return null;
  return line ? (
    <svg aria-hidden width={24} height={8} className={`shrink-0 ${look.text}`}>
      <path d="M0 4H24" stroke="currentColor" strokeWidth={2} strokeDasharray={look.dash} />
    </svg>
  ) : (
    <svg aria-hidden width={11} height={11} className={`shrink-0 ${look.text}`}>
      <rect width={11} height={11} fill={fillOf(id, looks, index)} />
      {look.fill !== 'solid' && (
        <rect x={0.5} y={0.5} width={10} height={10} fill="none" stroke="currentColor" />
      )}
    </svg>
  );
}
