'use client';
// The top bar: black in both themes. Its root rebinds `ink`, `secondary` and `ground` to the bar's
// own colours, so anything placed on it (a status plate, the theme toggle) reads as on-bar without
// knowing it sits there. Portalled popups are outside it.
import { GitBranchIcon, ListIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';

const ON_BAR =
  '[--ael-ground:var(--ael-bar)] [--ael-ink:var(--ael-on-bar)] [--ael-secondary:var(--ael-on-bar-secondary)]';

export interface TopBarProps {
  /** The wordmark. */
  brand: ReactNode;
  /** After the wordmark: an `InlineSelect`, a `BranchLabel`. */
  start?: ReactNode;
  /** At the far end: a `MarksSwitch onBar`, the `ThemeToggle`, a compact `StatusPlate`. */
  end?: ReactNode;
  /** The jump field (an icon when compact) was pressed. Absent: no field. */
  onJump?: () => void;
  /** The jump field's name. */
  jumpLabel?: string;
  /** Printed in the field's key cap. */
  jumpKeys?: string;
  /** One narrow row, for viewports under 1280. */
  compact?: boolean;
  /** Compact only: opens the navigation drawer. */
  onMenu?: () => void;
  menuLabel?: string;
}

export function TopBar({
  brand,
  start,
  end,
  onJump,
  jumpLabel = 'Jump',
  jumpKeys = '⌘K',
  compact = false,
  onMenu,
  menuLabel = 'Open explorer',
}: TopBarProps) {
  if (compact) {
    return (
      <div className={`flex h-10 items-center gap-2 bg-bar px-2 text-ink ${ON_BAR}`}>
        {onMenu !== undefined && (
          <button
            type="button"
            aria-label={menuLabel}
            onClick={onMenu}
            className="inline-flex size-10 shrink-0 items-center justify-center text-secondary"
          >
            <ListIcon size={18} aria-hidden />
          </button>
        )}
        <span className="t-strong shrink-0 pl-1 tracking-[0.04em]">{brand}</span>
        {start}
        {onJump !== undefined && (
          <button
            type="button"
            aria-label={jumpLabel}
            onClick={onJump}
            className="ml-auto inline-flex size-10 shrink-0 items-center justify-center text-secondary"
          >
            <MagnifyingGlassIcon size={18} aria-hidden />
          </button>
        )}
        {end}
      </div>
    );
  }
  return (
    <div
      className={`grid h-10 grid-cols-[minmax(0,1fr)_400px_minmax(max-content,1fr)] items-center gap-6 bg-bar px-4 text-ink ${ON_BAR}`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="t-strong tracking-[0.04em]">{brand}</span>
        {start}
      </div>
      {onJump === undefined ? (
        <span />
      ) : (
        <button
          type="button"
          onClick={onJump}
          aria-label={jumpLabel}
          aria-keyshortcuts="Meta+K Control+K"
          className="flex h-[26px] items-center gap-2 border border-on-bar-secondary pr-1 pl-2 text-secondary hover:text-ink"
        >
          <MagnifyingGlassIcon size={14} aria-hidden className="shrink-0" />
          <span aria-hidden className="t-label">
            {jumpLabel}…
          </span>
          <kbd
            aria-hidden
            className="ml-auto border border-on-bar-secondary px-1 font-sans text-[11px] leading-4 text-secondary"
          >
            {jumpKeys}
          </kbd>
        </button>
      )}
      <div className="flex items-center justify-end gap-5 whitespace-nowrap">{end}</div>
    </div>
  );
}

/** A branch by its icon; uncommitted work adds a square after the name, and nothing when clean. */
export function BranchLabel({
  name,
  dirty = false,
  onClick,
}: {
  name: string;
  dirty?: boolean;
  onClick?: () => void;
}) {
  const text = (
    <>
      <GitBranchIcon size={14} aria-hidden className="shrink-0" />
      <span className="truncate">{name}</span>
      {dirty && (
        <span
          role="img"
          aria-label="Uncommitted changes"
          title="Uncommitted changes"
          className="size-1.5 shrink-0 bg-ink"
        />
      )}
    </>
  );
  if (onClick === undefined)
    return <span className="t-label flex min-w-0 items-center gap-1.5">{text}</span>;
  return (
    <button
      type="button"
      onClick={onClick}
      className="t-label flex min-w-0 items-center gap-1.5 hover:text-on-bar"
    >
      {text}
    </button>
  );
}
