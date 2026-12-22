import { codeSpans } from './codeSpans.ts';

/** Engine text with its backticked identifiers set in mono; `className` is its type role. */
export function Prose({ text, className = 't-body' }: { text: string; className?: string }) {
  return (
    <span className={`${className} [overflow-wrap:anywhere]`}>
      {codeSpans(text).map((s, i) =>
        s.code ? (
          <code key={i} className="font-mono">
            {s.text}
          </code>
        ) : (
          s.text
        ),
      )}
    </span>
  );
}
