import { type CSSProperties, Fragment } from 'react';
import { Note } from '../atoms/text.tsx';

export interface CodeToken {
  content: string;
  /** A CSS colour; take it from `codeTheme` so it follows the theme. */
  color?: string;
  fontStyle?: CSSProperties['fontStyle'];
  fontWeight?: CSSProperties['fontWeight'];
}

/** `lines` without the leading whitespace they all share (blank lines aside). */
export function dedent(lines: readonly string[]): string[] {
  const indents = lines.filter((l) => l.trim() !== '').map((l) => l.length - l.trimStart().length);
  const common = indents.length === 0 ? 0 : Math.min(...indents);
  return lines.map((l) => l.slice(Math.min(common, l.length - l.trimStart().length)));
}

/** Source lines, dedented and numbered. Highlighting is the caller's: pass `tokens` per line. */
export function CodeLines({
  lines,
  start = 1,
  tokens,
  max = 24,
}: {
  lines: readonly string[];
  /** 1-based number of the first line. */
  start?: number;
  tokens?: readonly (readonly CodeToken[])[];
  /** Lines shown before the rest is only mentioned. */
  max?: number;
}) {
  const shown = dedent(lines.slice(0, max));
  return (
    <figure className="flex min-w-0 flex-col gap-1.5">
      <pre className="overflow-x-auto">
        <code className="grid grid-cols-[auto_1fr] items-baseline gap-x-4">
          {shown.map((text, i) => (
            <Fragment key={start + i}>
              <span className="t-mono-s select-none text-right">{start + i}</span>
              <span className="t-mono min-h-5 whitespace-pre">
                {tokens?.[i]?.map(({ content, ...style }, j) => (
                  <span key={`${j}:${content}`} style={style}>
                    {content}
                  </span>
                )) ?? text}
              </span>
            </Fragment>
          ))}
        </code>
      </pre>
      {shown.length < lines.length && <Note>more lines</Note>}
    </figure>
  );
}

/** The fill code sits on inside a document. */
export function CodeBlock(props: Parameters<typeof CodeLines>[0]) {
  return (
    <div className="bg-panel px-3 py-2">
      <CodeLines {...props} />
    </div>
  );
}
