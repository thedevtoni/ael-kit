'use client';
// Loading and failure. No spinners: a note appears only when reading takes longer than a moment,
// and failures are a plain sentence naming what went wrong.
import { type ReactNode, useEffect, useState } from 'react';

/** Quiet period before a pending note shows. */
export const PENDING_MS = 300;

/** A note that appears only once waiting has lasted `PENDING_MS`: a Suspense fallback. */
export function PendingNote({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setShown(true), PENDING_MS);
    return () => clearTimeout(timer);
  }, []);
  return shown ? <p className="t-note">{children}</p> : null;
}

/** A failure as text, with its code in mono under it. */
export function ErrorMessage({ message, code }: { message: string; code?: string }) {
  if (code === undefined) return <p className="t-body">{message}</p>;
  return (
    <div className="flex flex-col gap-1">
      <p className="t-body whitespace-pre-wrap">{message}</p>
      <span className="t-mono-s">{code}</span>
    </div>
  );
}

/** Above a view that still opens: what is wrong with it, one line each. */
export function Banner({ title, lines = [] }: { title: string; lines?: readonly string[] }) {
  return (
    <div role="alert" className="border-b border-resting bg-panel px-4 py-2">
      <p className="t-strong">{title}</p>
      {lines.length > 0 && (
        <ul className="mt-1 flex flex-col gap-0.5">
          {lines.map((line) => (
            <li key={line} className="t-mono-s whitespace-pre-wrap">
              {line}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
