import { type ReactNode, useId } from 'react';
import { HazardSwatch } from '../atoms/HazardSwatch.tsx';
import { Prose } from '../atoms/Prose.tsx';
import { CapsLabel, Note } from '../atoms/text.tsx';
import { PendingNote } from '../feedback/messages.tsx';
import { closeOpenSpan } from './openSpan.ts';

export type MessageRole = 'user' | 'assistant';

const AUTHOR: Record<MessageRole, string> = { user: 'You', assistant: 'Assistant' };

/** Where the text is being written: an ink block after the last paragraph. */
const CARET =
  "[&>p:last-child]:after:ml-0.5 [&>p:last-child]:after:inline-block [&>p:last-child]:after:h-3.5 [&>p:last-child]:after:w-[7px] [&>p:last-child]:after:bg-ink [&>p:last-child]:after:align-[-2px] [&>p:last-child]:after:content-['']";

/** Plain text of a reply, for a body that also holds other blocks; a string body is this alone. */
export function MessageText({ text, streaming = false }: { text: string; streaming?: boolean }) {
  return (
    <p className="whitespace-pre-wrap">
      <Prose text={streaming ? closeOpenSpan(text) : text} />
    </p>
  );
}

/**
 * One turn. The reader's own sits on a panel plate, the assistant's on the bare ground, both on
 * the same text edge. A string body keeps its line breaks and sets backticked words in mono.
 */
export function Message({
  role,
  author = AUTHOR[role],
  time,
  children,
  actions,
  streaming = false,
  pendingLabel = 'Thinking',
  error,
}: {
  role: MessageRole;
  author?: string;
  /** Already formatted: `14:02`. */
  time?: string;
  /** A string, or blocks; while streaming the ink block follows a last `<p>` or `MessageText`. */
  children?: ReactNode;
  /** Icon buttons under the body, hidden while streaming. */
  actions?: ReactNode;
  streaming?: boolean;
  /** Shown while streaming with no body yet. */
  pendingLabel?: string;
  /** What went wrong; the body keeps what had arrived. */
  error?: string;
}) {
  const by = useId();
  const empty = children === undefined || children === null || children === '';
  return (
    <article
      aria-labelledby={by}
      aria-busy={streaming}
      data-message={role}
      className={`flex min-w-0 flex-col gap-1 px-3 py-2 ${role === 'user' ? 'bg-panel' : ''}`}
    >
      <header className="flex items-baseline gap-2">
        <span id={by} className="flex min-w-0">
          <CapsLabel className={`truncate ${role === 'user' ? 'text-ink' : ''}`}>{author}</CapsLabel>
        </span>
        {time !== undefined && <Note className="shrink-0">{time}</Note>}
      </header>
      <div data-message-body="" className="flex min-w-0 flex-col gap-2">
        {!empty && (
          <div
            className={`t-body flex min-w-0 flex-col gap-2 [overflow-wrap:anywhere] ${streaming ? CARET : ''}`}
          >
            {typeof children === 'string' ? (
              <MessageText text={children} streaming={streaming} />
            ) : (
              children
            )}
          </div>
        )}
        {empty && streaming && <PendingNote>{pendingLabel}</PendingNote>}
        {error !== undefined && (
          <p className="flex items-start gap-1.5">
            <span className="flex h-5 items-center">
              <HazardSwatch />
            </span>
            <Prose text={error} className="t-strong min-w-0" />
          </p>
        )}
      </div>
      {actions !== undefined && !streaming && (
        <div className="-ml-[5px] flex flex-wrap items-center gap-0.5 pointer-coarse:gap-4 pointer-coarse:py-2">
          {actions}
        </div>
      )}
    </article>
  );
}
