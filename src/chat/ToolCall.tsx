'use client';
import { CheckIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { HazardSwatch } from '../atoms/HazardSwatch.tsx';
import { Disclosure } from '../controls/Disclosure.tsx';
import { CodeBlock } from '../document/CodeLines.tsx';

export type ToolStatus = 'running' | 'done' | 'failed';

const STATUS: Record<ToolStatus, string> = { running: 'Running', done: 'Done', failed: 'Failed' };

/** Empty, ticked or hazard: the state is a form before it is a word. */
function Mark({ status }: { status: ToolStatus }) {
  if (status === 'failed') return <HazardSwatch />;
  if (status === 'done') return <CheckIcon size={12} aria-hidden className="shrink-0" />;
  return <span aria-hidden className="size-3 shrink-0 border border-dashed border-secondary" />;
}

/** One tool or step of a reply, on a line; what it took and gave folds under it. */
export function ToolCall({
  name,
  status,
  duration,
  labels = {},
  defaultOpen = false,
  children,
}: {
  name: string;
  status: ToolStatus;
  /** Already formatted, by `formatDuration` or your own. */
  duration?: string;
  labels?: Partial<Record<ToolStatus, string>>;
  defaultOpen?: boolean;
  /** The details; a string is set as code. Without them the row does not fold. */
  children?: ReactNode;
}) {
  const word = labels[status] ?? STATUS[status];
  const line = (
    <span className="flex min-w-0 items-center gap-2 text-left">
      <Mark status={status} />
      <span className="t-mono min-w-0 text-ink [overflow-wrap:anywhere]">{name}</span>
      <span className={status === 'done' ? 'sr-only' : 't-note shrink-0'}>{word}</span>
      {duration !== undefined && <span className="t-mono-s shrink-0">{duration}</span>}
    </span>
  );
  // As wide as the caret and its gap, so names line up whether or not they fold.
  if (children === undefined || children === null)
    return <div className="flex min-w-0 pt-0.5 pl-3.5 text-secondary">{line}</div>;
  return (
    <Disclosure label={line} defaultOpen={defaultOpen}>
      {typeof children === 'string' ? (
        <CodeBlock lines={children.split('\n')} max={Number.POSITIVE_INFINITY} />
      ) : (
        children
      )}
    </Disclosure>
  );
}
