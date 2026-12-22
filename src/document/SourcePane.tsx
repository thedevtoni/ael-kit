'use client';
import { type MouseEvent, type ReactNode, useMemo } from 'react';
import type { CodeToken } from './CodeLines.tsx';

/** The line-number gutter's width. */
const GUTTER = 56;

export interface LineRange {
  start: number;
  end: number;
}

/** What a line carries besides its text. */
export interface SourceLineMeta {
  /** Opens a block: a hairline and 6px of air above it. */
  blockStart?: boolean;
  /** The 2px rule beside the code: inside a marked extent, or a line that forbids. */
  rail?: 'accent' | 'forbid';
  /** Drawn over the line, level with the code: whose it is, what for. */
  before?: ReactNode;
  /** Drawn under the line: a finding. */
  after?: ReactNode;
}

const leadingSpaces = (text: string): number => text.length - text.trimStart().length;

function Rail({ rail }: { rail: SourceLineMeta['rail'] }) {
  const fill = rail === 'forbid' ? 'bg-forbid' : rail === 'accent' ? 'bg-accent' : '';
  return (
    <span
      aria-hidden
      className={`absolute top-0 bottom-0 w-0.5 ${fill}`}
      style={{ left: GUTTER + 6 }}
    />
  );
}

/**
 * A whole source file in a pane that scrolls on its own: numbered lines, soft wraps hung two
 * characters in, the picked range on the selection fill. Give it a flex column with a height.
 * AEL's own viewer also virtualizes its rows; this one draws them all.
 */
export function SourcePane({
  label,
  lines,
  tokens,
  meta,
  wrap = false,
  selected,
  onSelect,
}: {
  label: string;
  lines: readonly string[];
  tokens?: readonly (readonly CodeToken[] | undefined)[];
  /** By 1-based line number. */
  meta?: Readonly<Record<number, SourceLineMeta>>;
  wrap?: boolean;
  selected?: LineRange;
  /** A line number clicked; with shift, the range extends to it. */
  onSelect?: (range: LineRange) => void;
}) {
  const columns = useMemo(() => Math.max(0, ...lines.map((l) => l.length)), [lines]);
  const pick = (line: number, e: MouseEvent) => {
    if (onSelect === undefined) return;
    if (!e.shiftKey || selected === undefined) return onSelect({ start: line, end: line });
    onSelect({ start: Math.min(selected.start, line), end: Math.max(selected.end, line) });
  };
  const beside = (content: ReactNode, line: number, rule: string) => (
    <div className={`relative ${rule}`}>
      <Rail rail={meta?.[line]?.rail} />
      <div className="sticky left-0 flex flex-col gap-1.5 pr-4 font-sans" style={{ paddingLeft: GUTTER + 16 }}>
        {content}
      </div>
    </div>
  );
  return (
    <section
      aria-label={label}
      className="flex h-full min-h-0 flex-1 min-w-0 flex-col bg-ground"
    >
      <div
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the pane scrolls by keyboard
        tabIndex={0}
        className="relative min-h-0 flex-1 overflow-auto overscroll-contain focus-inset"
      >
        <div
          className="t-mono relative [tab-size:4]"
          style={{ width: wrap ? '100%' : `max(100%, calc(${columns}ch + ${GUTTER + 48}px))` }}
        >
          {lines.map((text, i) => {
            const line = i + 1;
            const m = meta?.[line];
            const on = selected !== undefined && line >= selected.start && line <= selected.end;
            const content =
              tokens?.[i]?.map(({ content: c, ...style }, j) => (
                <span key={`${j}:${c}`} style={style}>
                  {c}
                </span>
              )) ?? text;
            const hang = Math.min(20, leadingSpaces(text)) + 2;
            return (
              <div key={line}>
                {m?.before !== undefined &&
                  beside(m.before, line, 'border-resting border-t pt-2 pb-1')}
                <div
                  data-line={line}
                  data-selected={on || undefined}
                  className={`relative flex ${wrap ? 'min-h-5' : 'h-5'} ${on ? 'bg-selection' : ''} ${m?.blockStart ? 'mt-1.5 border-resting/50 border-t pt-1.5' : ''}`}
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={`Line ${line}`}
                    onClick={(e) => pick(line, e)}
                    className={`t-mono-s sticky left-0 z-[1] h-5 shrink-0 select-none pr-3 text-right leading-5 hover:text-ink ${on ? 'bg-selection' : 'bg-ground'} ${on ? 'text-ink' : 'text-tertiary'}`}
                    style={{ width: GUTTER }}
                  >
                    {line}
                  </button>
                  <Rail rail={m?.rail} />
                  {wrap ? (
                    <span className="min-w-0 flex-1 pr-4 pl-4">
                      <span
                        className="block whitespace-pre-wrap break-words leading-5"
                        style={{ paddingLeft: `${hang}ch`, textIndent: `-${hang}ch` }}
                      >
                        {content}
                      </span>
                    </span>
                  ) : (
                    <span className="whitespace-pre pr-6 pl-4">{content}</span>
                  )}
                </div>
                {m?.after !== undefined && beside(m.after, line, 'py-1')}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
