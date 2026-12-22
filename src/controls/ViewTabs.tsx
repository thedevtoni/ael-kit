'use client';
// The row of views under the top bar, 36 high on the panel, the current one filled in the invert
// colour. On a phone the row scrolls sideways on its own, never the window.
import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { useLinkComponent } from '../atoms/link.tsx';

/** The row's height. */
export const VIEW_TABS_HEIGHT = 36;

const TAB =
  't-label inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap px-2.5 focus-inset pointer-coarse:h-9';
const tab = (current: boolean) =>
  `${TAB} ${current ? 'bg-invert text-on-invert' : 'text-secondary hover:bg-selection hover:text-ink'}`;

export interface ViewTab<V extends string = string> {
  id: V;
  label: string;
  /** A 14px icon before the label. */
  icon?: ReactNode;
  /** A verdict beside the label (findings); shown only above zero. */
  count?: number;
  /** A tab with an address is a link; without one it is a button. */
  href?: string;
}

export function ViewTabs<V extends string>({
  label,
  tabs,
  current,
  onSelect,
}: {
  /** Accessible name of the row. */
  label: string;
  tabs: readonly ViewTab<V>[];
  current: V;
  /** Any plain click on a tab, link or button. */
  onSelect?: (id: V) => void;
}) {
  const Link = useLinkComponent();
  const row = useRef<HTMLElement>(null);

  // On a phone the current view stays in sight as the row scrolls sideways.
  useLayoutEffect(() => {
    void current;
    const el = row.current;
    const on = el?.querySelector<HTMLElement>('[aria-current]');
    if (el === null || on === null || on === undefined) return;
    if (on.offsetLeft + on.offsetWidth > el.clientWidth + el.scrollLeft) {
      el.scrollLeft = on.offsetLeft + on.offsetWidth - el.clientWidth + 16;
    } else if (on.offsetLeft < el.scrollLeft) {
      el.scrollLeft = Math.max(0, on.offsetLeft - 16);
    }
  }, [current]);

  return (
    <div
      className="flex items-center gap-1 border-resting border-b bg-panel pr-2 pl-2"
      style={{ height: VIEW_TABS_HEIGHT }}
    >
      <nav
        ref={row}
        aria-label={label}
        className="relative flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
      >
        {tabs.map((t) => {
          const on = t.id === current;
          const shared = {
            'aria-current': on ? ('page' as const) : undefined,
            className: tab(on),
            onClick: () => onSelect?.(t.id),
          };
          const content = (
            <>
              {t.icon}
              {t.label}
              {t.count !== undefined && t.count > 0 && (
                <span className="t-note tabular-nums">{t.count}</span>
              )}
            </>
          );
          return t.href === undefined ? (
            <button key={t.id} type="button" {...shared}>
              {content}
            </button>
          ) : (
            <Link key={t.id} href={t.href} {...shared}>
              {content}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
