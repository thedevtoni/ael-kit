'use client';
// The way back up: every level a link but the last, which is the current page. A long trail keeps
// its first level and its nearest ones; the middle waits behind a menu.
import { CaretRightIcon, DotsThreeIcon } from '@phosphor-icons/react';
import { useLayoutEffect, useRef, useState } from 'react';
import { IconButton } from '../controls/Button.tsx';
import { NavAction, type NavTarget } from './NavAction.tsx';
import { NavMenu } from './NavMenu.tsx';
import { collapseTrail } from './trail.ts';

export type Crumb = NavTarget;

export interface BreadcrumbsProps {
  /** From the root to the current page. */
  items: readonly Crumb[];
  /** Levels in the row before the middle collapses. In a space under 480px it is always two. */
  max?: number;
  /** Accessible name. */
  label?: string;
  /** Names the button that opens the hidden levels. */
  moreLabel?: string;
}

/** The width under which only the first level and the current page stay. */
const NARROW = 480;
/** A name this short is never cut: cutting it saves nothing and leaves only the dots. */
const SHORT = 8;

const Next = () => <CaretRightIcon size={10} aria-hidden className="shrink-0 text-tertiary" />;

function Level({ crumb }: { crumb: Crumb }) {
  const { label, href, onSelect } = crumb;
  return (
    <li
      className={`flex max-w-[200px] items-center gap-1.5 ${label.length <= SHORT ? 'shrink-0' : 'min-w-0'}`}
    >
      {href === undefined && onSelect === undefined ? (
        <span title={label} className="t-body truncate text-secondary">
          {label}
        </span>
      ) : (
        <NavAction
          href={href}
          onAct={onSelect}
          title={label}
          className="t-body flex h-7 min-w-0 items-center text-secondary focus-inset hover:text-ink pointer-coarse:h-10"
        >
          <span className="truncate">{label}</span>
        </NavAction>
      )}
      <Next />
    </li>
  );
}

export function Breadcrumbs({
  items,
  max = 4,
  label = 'Breadcrumb',
  moreLabel = 'More levels',
}: BreadcrumbsProps) {
  const nav = useRef<HTMLElement>(null);
  const [narrow, setNarrow] = useState(false);
  const empty = items.length === 0;
  // Its own width, not the window's: a trail also sits in panes.
  useLayoutEffect(() => {
    const el = nav.current;
    if (el === null || empty) return;
    const measure = () => setNarrow(el.clientWidth < NARROW);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [empty]);
  const { head, hidden, tail } = collapseTrail(items, narrow ? 2 : max);
  const current = tail.at(-1);
  if (current === undefined) return null;
  return (
    <nav ref={nav} aria-label={label} className="w-full min-w-0">
      <ol className="flex h-7 min-w-0 items-center gap-1.5 pointer-coarse:h-10">
        {head.map((c) => (
          <Level key={c.id} crumb={c} />
        ))}
        {hidden.length > 0 && (
          <li className="flex shrink-0 items-center gap-1.5">
            <NavMenu
              trigger={
                <IconButton label={moreLabel}>
                  <DotsThreeIcon size={14} weight="bold" aria-hidden />
                </IconButton>
              }
              items={hidden.map(({ id, label: name, href, onSelect }) =>
                href === undefined
                  ? {
                      id,
                      label: name,
                      disabled: onSelect === undefined,
                      onSelect: () => onSelect?.(),
                    }
                  : { id, label: name, href, onSelect },
              )}
            />
            <Next />
          </li>
        )}
        {tail.slice(0, -1).map((c) => (
          <Level key={c.id} crumb={c} />
        ))}
        {/* The current page keeps room when the others are long. */}
        <li className="flex min-w-[40%] flex-1">
          <span aria-current="page" title={current.label} className="t-strong truncate">
            {current.label}
          </span>
        </li>
      </ol>
    </nav>
  );
}
