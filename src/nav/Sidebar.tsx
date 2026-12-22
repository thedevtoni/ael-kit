'use client';
// An app's main navigation: a column beside the page from 1024px up, which can narrow to a rail of
// icons, and a drawer below that. Rows, fills and the guide under a folder are the `Tree`'s.
import { CaretRightIcon, SidebarSimpleIcon, XIcon } from '@phosphor-icons/react';
import { type ReactNode, useId, useEffect, useRef, useState } from 'react';
import { Glide } from '../atoms/Glide.tsx';
import { IconButton } from '../controls/Button.tsx';
import { Tooltip } from '../derived/popups.tsx';
import { Sheet } from '../overlay/Sheet.tsx';
import { SHELL } from '../shell/panes.tsx';
import { useMedia } from '../theme/media.ts';
import { NavAction, type NavTarget } from './NavAction.tsx';
import { NavMenu } from './NavMenu.tsx';

export interface SidebarLink extends NavTarget {
  /** At the row's end; on the rail, a square on the icon. */
  count?: number;
}

export interface SidebarPage extends SidebarLink {
  /** A 16px icon. */
  icon: ReactNode;
  children?: undefined;
}

/** Folds its links; on the rail it opens them in a menu. It is not a page itself. */
export interface SidebarFolder {
  id: string;
  label: string;
  /** A 16px icon. */
  icon: ReactNode;
  children: readonly SidebarLink[];
}

export type SidebarItem = SidebarPage | SidebarFolder;

export interface SidebarGroup {
  id: string;
  title?: string;
  items: readonly SidebarItem[];
}

/** Content for the head or foot. As a function it learns whether it sits on the 48px rail. */
export type SidebarSlot = ReactNode | ((rail: boolean) => ReactNode);

export interface SidebarProps {
  /** Accessible name. */
  label?: string;
  groups: readonly SidebarGroup[];
  /** The current page's id. Its folder opens by itself. */
  current?: string;
  header?: SidebarSlot;
  footer?: SidebarSlot;
  /** Narrowed to the rail. The drawer is never narrowed. */
  collapsed?: boolean;
  /** Absent: no button that narrows it. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Below 1024px: whether the drawer is open. */
  open?: boolean;
  /** The drawer was dismissed, or a page in it was picked. */
  onClose?: () => void;
  collapseLabel?: string;
  expandLabel?: string;
  closeLabel?: string;
}

const ROW =
  'flex h-7 w-full items-center gap-2 whitespace-nowrap pr-3 text-left focus-inset pointer-coarse:h-10';
const paint = (on: boolean) => (on ? 'bg-invert text-on-invert' : 'text-ink');
const paintRail = (on: boolean) => `${paint(on)} ${on ? '' : 'hover:bg-selection'}`;

const slot = (content: SidebarSlot, rail: boolean) =>
  typeof content === 'function' ? content(rail) : content;

export function Sidebar({
  label = 'Main',
  groups,
  current,
  header,
  footer,
  collapsed = false,
  onCollapsedChange,
  open = false,
  onClose = () => {},
  collapseLabel = 'Collapse sidebar',
  expandLabel = 'Expand sidebar',
  closeLabel = 'Close navigation',
}: SidebarProps) {
  const narrow = useMedia(`(max-width: ${SHELL.drawerBelow - 1}px)`, false);
  // Grown past the drawer's width, it closes, so it is not found open on the way back.
  const wasNarrow = useRef(narrow);
  useEffect(() => {
    if (wasNarrow.current && !narrow && open) onClose();
    wasNarrow.current = narrow;
  }, [narrow, open, onClose]);
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const holds = (f: SidebarFolder) => f.children.some((c) => c.id === current);
  // A new current page opens its folder again, whatever the reader closed on the way.
  const [seen, setSeen] = useState(current);
  if (seen !== current) {
    setSeen(current);
    const folder = groups.flatMap((g) => g.items).find((i) => i.children !== undefined && holds(i));
    if (folder !== undefined) setToggled((t) => ({ ...t, [folder.id]: true }));
  }
  const isOpen = (f: SidebarFolder) => toggled[f.id] ?? holds(f);
  const list = {
    label,
    groups,
    current,
    isOpen,
    toggle: (f: SidebarFolder) => setToggled((t) => ({ ...t, [f.id]: !isOpen(f) })),
  };
  const head = slot(header, collapsed);
  const foot = slot(footer, collapsed);
  const drawerFoot = slot(footer, false);
  return (
    <>
      <div
        className={`flex h-full shrink-0 flex-col overflow-hidden border-resting border-r bg-panel transition-[width] duration-150 ease-out max-lg:hidden ${collapsed ? 'w-12' : 'w-60'}`}
      >
        {head != null && (
          <div className="flex h-10 shrink-0 items-center border-resting border-b px-3">{head}</div>
        )}
        <Items {...list} rail={collapsed} />
        {(foot != null || onCollapsedChange !== undefined) && (
          <div
            className={`flex shrink-0 items-center border-resting border-t ${collapsed ? 'flex-col py-1' : 'min-h-10 pr-1 pl-3'}`}
          >
            <div className={`flex min-w-0 items-center ${collapsed ? '' : 'flex-1'}`}>{foot}</div>
            {onCollapsedChange !== undefined && (
              <IconButton
                size="large"
                label={collapsed ? expandLabel : collapseLabel}
                onClick={() => onCollapsedChange(!collapsed)}
                className="shrink-0"
              >
                <SidebarSimpleIcon size={16} aria-hidden />
              </IconButton>
            )}
          </div>
        )}
      </div>
      <Sheet kind="left" label={label} open={open && narrow} onClose={onClose}>
        <div className="flex h-10 shrink-0 items-center gap-2 border-resting border-b pr-1 pl-3">
          <div className="flex min-w-0 flex-1 items-center">{slot(header, false)}</div>
          <IconButton size="large" label={closeLabel} onClick={onClose} className="shrink-0">
            <XIcon size={18} aria-hidden />
          </IconButton>
        </div>
        <Items {...list} rail={false} onPick={onClose} />
        {drawerFoot != null && (
          <div className="flex min-h-10 shrink-0 items-center border-resting border-t px-3">
            {drawerFoot}
          </div>
        )}
      </Sheet>
    </>
  );
}

interface RowContext {
  current?: string;
  isOpen: (folder: SidebarFolder) => boolean;
  toggle: (folder: SidebarFolder) => void;
  rail: boolean;
  /** A page was picked. */
  onPick?: () => void;
}

function Items({
  groups,
  label,
  ...ctx
}: RowContext & { label: string; groups: readonly SidebarGroup[] }) {
  const base = useId();
  const rows = groups.map((g, i) => {
    const heading = `${base}-${g.id}`;
    return (
      <div key={g.id} className={i > 0 ? 'mt-2 border-resting border-t pt-2' : ''}>
        {g.title !== undefined && (
          <h2 id={heading} className={ctx.rail ? 'sr-only' : 'flex px-4 pb-1'}>
            <span className="t-caps truncate">{g.title}</span>
          </h2>
        )}
        <ul aria-labelledby={g.title === undefined ? undefined : heading}>
          {g.items.map((item) => (
            <li key={item.id}>
              {item.children === undefined ? (
                <Page page={item} {...ctx} />
              ) : ctx.rail ? (
                <RailFolder folder={item} current={ctx.current} />
              ) : (
                <Folder folder={item} {...ctx} />
              )}
            </li>
          ))}
        </ul>
      </div>
    );
  });
  // On the rail each row lights itself: React sends what happens in a row's menu or tooltip to the
  // `Glide` around it too, which would take a pick in the menu for a click between rows.
  return (
    <nav aria-label={label} className="min-h-0 flex-1 overflow-y-auto py-2">
      {ctx.rail ? rows : <Glide fill="bg-selection">{rows}</Glide>}
    </nav>
  );
}

const rowOf = (link: SidebarLink, { current, onPick }: RowContext) => ({
  href: link.href,
  onAct: () => {
    link.onSelect?.();
    onPick?.();
  },
  'data-glide-item': '',
  'aria-current': link.id === current ? ('page' as const) : undefined,
});

function Page({ page, ...ctx }: { page: SidebarPage } & RowContext) {
  const isCurrent = page.id === ctx.current;
  const look = ctx.rail ? paintRail : paint;
  const row = { ...rowOf(page, ctx), className: `${ROW} pl-4 ${look(isCurrent)}` };
  if (!ctx.rail) {
    return (
      <NavAction {...row} title={page.label}>
        <Icon>{page.icon}</Icon>
        <span className="t-body min-w-0 flex-1 truncate">{page.label}</span>
        <Count value={page.count} current={isCurrent} />
      </NavAction>
    );
  }
  return (
    <Tooltip
      side="right"
      trigger={
        <NavAction {...row}>
          <Icon marked={page.count !== undefined}>{page.icon}</Icon>
          <span className="sr-only">
            {page.label} {page.count}
          </span>
        </NavAction>
      }
    >
      <span className="flex items-baseline gap-2">
        {page.label}
        <Count value={page.count} />
      </span>
    </Tooltip>
  );
}

function Folder({ folder, ...ctx }: { folder: SidebarFolder } & RowContext) {
  const open = ctx.isOpen(folder);
  const inside = folder.children.some((c) => c.id === ctx.current);
  return (
    <>
      <button
        type="button"
        data-glide-item=""
        aria-expanded={open}
        onClick={() => ctx.toggle(folder)}
        className={`${ROW} pl-4 text-ink`}
      >
        <Icon>{folder.icon}</Icon>
        <span className={`min-w-0 flex-1 truncate ${inside && !open ? 't-strong' : 't-body'}`}>
          {folder.label}
        </span>
        <CaretRightIcon
          size={11}
          weight="bold"
          aria-hidden
          className={`shrink-0 text-secondary transition-transform duration-100 ${open ? 'rotate-90' : ''}`}
        />
      </button>
      {open && (
        <ul aria-label={folder.label} className="relative">
          <span aria-hidden className="absolute top-0 bottom-1 left-[23.5px] w-px bg-resting" />
          {folder.children.map((c) => {
            const isCurrent = c.id === ctx.current;
            return (
              <li key={c.id}>
                <NavAction
                  {...rowOf(c, ctx)}
                  title={c.label}
                  className={`relative ${ROW} pl-10 ${paint(isCurrent)}`}
                >
                  <span className="t-body min-w-0 flex-1 truncate">{c.label}</span>
                  <Count value={c.count} current={isCurrent} />
                </NavAction>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function RailFolder({ folder, current }: { folder: SidebarFolder; current?: string }) {
  const inside = folder.children.some((c) => c.id === current);
  return (
    <NavMenu
      side="right"
      tooltip={folder.label}
      heading={<span className="t-caps">{folder.label}</span>}
      items={folder.children.map(({ id, label, href, count, onSelect }) => {
        const item = { id, label, current: id === current, note: count?.toString() };
        return href === undefined
          ? { ...item, onSelect: () => onSelect?.() }
          : { ...item, href, onSelect };
      })}
      trigger={
        <button
          type="button"
          aria-current={inside ? true : undefined}
          className={`${ROW} pl-4 ${paintRail(inside)}`}
        >
          <Icon marked={folder.children.some((c) => c.count !== undefined)}>{folder.icon}</Icon>
          <span className="sr-only">{folder.label}</span>
        </button>
      }
    />
  );
}

function Icon({ marked = false, children }: { marked?: boolean; children: ReactNode }) {
  return (
    <span aria-hidden className="relative flex size-4 shrink-0 items-center justify-center">
      {children}
      {marked && <span className="absolute -top-0.5 -right-1 size-1.5 bg-current" />}
    </span>
  );
}

function Count({ value, current = false }: { value?: number; current?: boolean }) {
  if (value === undefined) return null;
  return <span className={`t-note shrink-0 ${current ? 'text-on-invert' : ''}`}>{value}</span>;
}
