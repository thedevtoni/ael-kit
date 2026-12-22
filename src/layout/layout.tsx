// Typographic structure: headings, labelled groups, the 96 label lane, name/text rows. Structure
// comes from space and type only; nothing is boxed.
import type { ReactNode } from 'react';
import { PAIR, PAIR_LABEL, PAIRS } from '../atoms/pair.ts';
import { Prose } from '../atoms/Prose.tsx';
import { CapsLabel } from '../atoms/text.tsx';
import { type Layer } from '../atoms/kinds.ts';
import { tone } from '../atoms/tone.ts';
import { DOT_RULE } from '../theme/dots.ts';

/** A page's heading row: caps kicker, serif title, then its controls. */
export function PageHeader({
  kicker,
  title,
  quiet = false,
  children,
}: {
  kicker?: string;
  title: ReactNode;
  /** The title is for assistive tech only: the page's own first heading already says it. */
  quiet?: boolean;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-1.5">
      {kicker !== undefined && <span className="t-caps text-secondary">{kicker}</span>}
      <h1 className={quiet ? 'sr-only' : 't-title'}>{title}</h1>
      {children}
    </header>
  );
}

/** Two rows of square dots in `currentColor` (or a facet's hue), filling the line it sits on. */
export function DotRule({ layer, className = '' }: { layer?: Layer; className?: string }) {
  return (
    <span
      aria-hidden
      style={DOT_RULE}
      className={`min-w-4 flex-1 ${layer === undefined ? '' : tone(layer).text} ${className}`}
    />
  );
}

/** A section heading in serif, a dotted rule in its facet's hue, and that facet's name at its end. */
export function RuledHeading({
  title,
  layer,
  tag,
  as: Heading = 'h2',
}: {
  title: ReactNode;
  layer?: Layer;
  tag?: string;
  as?: 'h2' | 'h3' | 'h4';
}) {
  const color = tone(layer).text;
  return (
    <Heading className="flex items-baseline gap-3">
      <span className="t-subtitle">{title}</span>
      <span className="flex min-w-0 flex-1 items-baseline gap-2">
        <span aria-hidden style={DOT_RULE} className={`min-w-4 flex-1 ${color}`} />
        {tag !== undefined && <span className={`t-caps shrink-0 ${color}`}>{tag}</span>}
      </span>
    </Heading>
  );
}

/** A block under a caps label: 24 above the label, 6 below it. */
export function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5 pt-6">
      <h2 className="flex items-baseline justify-between">
        <CapsLabel>{label}</CapsLabel>
      </h2>
      {children}
    </section>
  );
}

/** A section: caps label, 6px, then content, with no space of its own above. */
export function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="t-caps">{label}</h3>
      {children}
    </section>
  );
}

/** Label/value rows: 22 high, 6 apart, labels in a 96 lane (stacked under 480 wide). */
export function Rows({ children }: { children: ReactNode }) {
  return <dl className={`${PAIRS} flex flex-col gap-1.5`}>{children}</dl>;
}

export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={`${PAIR} min-h-[22px] py-px`}>
      <dt className={`t-label ${PAIR_LABEL}`}>{label}</dt>
      <dd className="flex min-w-0 flex-1 flex-col items-start">{children}</dd>
    </div>
  );
}

/**
 * A row on the 96px label lane: caps label left, content right. An absent label leaves the lane
 * empty. A label wider than the lane pushes the content onto the next line, still indented 96.
 * Under 480 of width the label stacks over full-width content instead.
 */
export function Lane({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div className="@container">
      <div className="flex flex-wrap">
        {label !== undefined && (
          <span className="t-caps w-full pt-0.5 pr-2 whitespace-nowrap @min-[480px]:w-auto @min-[480px]:min-w-24">
            {label}
          </span>
        )}
        <div className="flex w-full min-w-0 flex-col gap-1.5 @min-[480px]:ml-auto @min-[480px]:w-[calc(100%-96px)]">
          {children}
        </div>
      </div>
    </div>
  );
}

/** React keys for a list whose items may repeat: the item, then `#2`, `#3` for repeats. */
function keyed<I extends string | number>(items: readonly I[]): [string, I][] {
  const seen = new Map<string, number>();
  return items.map((item) => {
    const k = String(item);
    const n = (seen.get(k) ?? 0) + 1;
    seen.set(k, n);
    return [n === 1 ? k : `${k}#${n}`, item];
  });
}

/** References (or any inline items) that wrap with 12 between them. */
export function RefRow({ children }: { children: ReactNode }) {
  return <span className="flex flex-wrap gap-x-3 gap-y-1">{children}</span>;
}

/** Mono words that wrap with 12 between them. */
export function MonoList({ items }: { items: readonly (string | number)[] }) {
  return (
    <span className="flex flex-wrap gap-x-3">
      {keyed(items).map(([key, item]) => (
        <span key={key} className="t-mono">
          {item}
        </span>
      ))}
    </span>
  );
}

/**
 * `name -> text` records: the name in mono in a lane at least 120 wide, which a longer name widens
 * for every row. Under 480 wide each name sits over its text. Backticks in the text set mono.
 */
export function NamedRows({
  entries,
  struck = false,
}: {
  entries: Record<string, string>;
  /** Strike the names through (rejected alternatives). */
  struck?: boolean;
}) {
  return (
    <div className={PAIRS}>
      <dl className="flex flex-col gap-y-1.5 @min-[480px]:grid @min-[480px]:grid-cols-[minmax(120px,max-content)_1fr] @min-[480px]:gap-x-3">
        {Object.entries(entries).map(([name, text]) => (
          <div key={name} className="flex flex-col @min-[480px]:contents">
            <dt className={`t-mono ${struck ? 'text-secondary line-through' : ''}`}>{name}</dt>
            <dd className="min-w-0">
              <Prose text={text} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Statements as a list with square markers in `tertiary`. Backticks set mono. */
export function Statements({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex list-[square] flex-col gap-1.5 pl-4 marker:text-tertiary">
      {keyed(items).map(([key, s]) => (
        <li key={key} className="t-body">
          <Prose text={s} />
        </li>
      ))}
    </ul>
  );
}
