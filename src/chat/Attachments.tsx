'use client';
import { PaperclipIcon, XIcon } from '@phosphor-icons/react';
import type { MouseEvent, ReactNode } from 'react';
import { IconButton } from '../controls/Button.tsx';

export interface Attachment {
  id: string;
  name: string;
  /** Secondary text after the name (a size). */
  note?: string;
  /** A 14px icon; a paperclip without it. */
  icon?: ReactNode;
}

/** Files that go with a message, as outlined chips. Without `onRemove` they are read only. */
export function Attachments({
  items,
  onRemove,
  label = 'Attachments',
  removeLabel = (name) => `Remove ${name}`,
}: {
  items: readonly Attachment[];
  onRemove?: (id: string) => void;
  /** Accessible name of the list. */
  label?: string;
  removeLabel?: (name: string) => string;
}) {
  // The pressed button goes with its chip: focus moves to a neighbour's first.
  const remove = (e: MouseEvent, id: string) => {
    const chip = e.currentTarget.closest('li');
    const near = chip?.nextElementSibling ?? chip?.previousElementSibling;
    near?.querySelector('button')?.focus();
    onRemove?.(id);
  };
  if (items.length === 0) return null;
  return (
    <ul aria-label={label} className="flex flex-wrap gap-1.5">
      {items.map((a) => (
        <li
          key={a.id}
          className={`flex h-7 min-w-0 max-w-full items-center gap-1.5 border border-resting bg-ground pl-2 pointer-coarse:h-10 ${onRemove === undefined ? 'pr-2' : 'pr-0.5'}`}
        >
          <span aria-hidden className="flex shrink-0 text-secondary">
            {a.icon ?? <PaperclipIcon size={14} />}
          </span>
          <span title={a.name} className="t-label max-w-[220px] min-w-0 truncate text-ink">
            {a.name}
          </span>
          {a.note !== undefined && <span className="t-note shrink-0">{a.note}</span>}
          {onRemove !== undefined && (
            <IconButton
              label={removeLabel(a.name)}
              className="shrink-0"
              onClick={(e) => remove(e, a.id)}
            >
              <XIcon size={12} aria-hidden />
            </IconButton>
          )}
        </li>
      ))}
    </ul>
  );
}
