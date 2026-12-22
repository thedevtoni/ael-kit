'use client';
// A navigation tree: groups that fold, a chevron slot on every row, a hairline guide under an open
// parent, one hover fill gliding over the rows. The path to the current item opens by itself.
import { CaretRightIcon, PushPinSimpleIcon } from '@phosphor-icons/react';
import { type ReactNode, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Glide } from '../atoms/Glide.tsx';
import { HazardSwatch } from '../atoms/HazardSwatch.tsx';
import { KindIcon } from '../atoms/KindIcon.tsx';
import type { EntityKind, Layer } from '../atoms/kinds.ts';
import { useLinkComponent } from '../atoms/link.tsx';
import { TONE } from '../atoms/tone.ts';

export interface TreeGroup {
  type: 'group';
  id: string;
  title: string;
  /** Leads the row with the facet's square. */
  layer?: Layer;
  /** A caption over its rows instead of a row that folds. */
  nested?: boolean;
  /** The title is a path: set in small mono. */
  path?: boolean;
  children: readonly TreeNode[];
}

export interface TreeItem {
  type: 'item';
  /** Unique in the tree; what `current` and `onSelect` name. */
  id: string;
  title: string;
  kind: EntityKind;
  /** The title is an identifier: set in mono. */
  mono?: boolean;
  /** With an address the row is a link; without one, a button. */
  href?: string;
  /** Annotations at the row's end. */
  marks?: { findings?: number; diff?: 'added' | 'amended' | 'renamed' | 'removed'; pinned?: boolean };
  children?: readonly TreeNode[];
}

export type TreeNode = TreeGroup | TreeItem;

const DIFF_LETTER = { added: 'A', amended: 'M', renamed: 'R', removed: 'D' } as const;

const holds = (nodes: readonly TreeNode[], id: string): boolean =>
  nodes.some((n) => (n.type === 'item' && n.id === id) || holds(n.children ?? [], id));

/** Ids that must be open for `id`'s row to show, itself included when it folds. */
function openFor(nodes: readonly TreeNode[], id: string): string[] {
  for (const n of nodes) {
    const children = n.children ?? [];
    if (n.type === 'item' && n.id === id) return children.length > 0 ? [n.id] : [];
    if (holds(children, id)) {
      const inner = openFor(children, id);
      return n.type === 'item' || n.nested !== true ? [n.id, ...inner] : inner;
    }
  }
  return [];
}

/** Each level steps in by this much; every row keeps a twisty slot for its chevron. */
const STEP = 12;
const BASE = 6;
const TWISTY = 18;
const indent = (depth: number) => BASE + depth * STEP;

export interface TreeProps {
  /** Accessible name. */
  label: string;
  nodes: readonly TreeNode[];
  /** The current item's id. */
  current?: string;
  /** Groups open at first. The current item's path always opens. */
  defaultOpen?: readonly string[];
  onSelect?: (id: string) => void;
}

export function Tree({ label, nodes, current, defaultOpen = [], onSelect }: TreeProps) {
  const scroller = useRef<HTMLElement>(null);
  const path = useMemo(
    () => new Set(current === undefined ? [] : openFor(nodes, current)),
    [nodes, current],
  );
  const [toggled, setToggled] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(defaultOpen.map((id) => [id, true])),
  );
  // A new current entity opens its path again, whatever the reader closed on the way.
  const [seen, setSeen] = useState(current);
  if (seen !== current) {
    setSeen(current);
    setToggled((t) => Object.fromEntries(Object.entries(t).filter(([id]) => !path.has(id))));
  }
  const open = (id: string) => toggled[id] ?? path.has(id);
  const toggle = (id: string) => setToggled((t) => ({ ...t, [id]: !open(id) }));
  useLayoutEffect(() => {
    const selector = `[data-nav-key="${CSS.escape(current ?? '')}"]`;
    scroller.current?.querySelector(selector)?.scrollIntoView({ block: 'nearest' });
  }, [current]);
  const ctx: RowsContext = { current, onSelect, open, toggle };
  return (
    <nav
      ref={scroller}
      aria-label={label}
      className="min-h-0 flex-1 overflow-y-auto border-resting border-t pt-1.5 pb-6"
    >
      <Glide fill="bg-selection">
        <Rows nodes={nodes} depth={0} ctx={ctx} />
      </Glide>
    </nav>
  );
}

interface RowsContext {
  current?: string;
  onSelect?: (id: string) => void;
  open: (id: string) => boolean;
  toggle: (id: string) => void;
}

function Rows({
  nodes,
  depth,
  ctx,
}: {
  nodes: readonly TreeNode[];
  depth: number;
  ctx: RowsContext;
}) {
  return (
    <>
      {nodes.map((n, i) => {
        // Top-level groups after items stand apart.
        const apart = depth === 0 && n.type === 'group' && nodes[i - 1]?.type === 'item';
        if (n.type === 'group' && n.nested) {
          return (
            <div key={n.id} role="group" aria-label={n.title}>
              <div
                className="flex h-6 items-end pr-3 pb-0.5"
                style={{ paddingLeft: indent(depth) + TWISTY }}
              >
                <span className="t-caps min-w-0 truncate text-tertiary">{n.title}</span>
              </div>
              <Rows nodes={n.children} depth={depth} ctx={ctx} />
            </div>
          );
        }
        if (n.type === 'group') {
          const isOpen = ctx.open(n.id);
          return (
            <div key={n.id} className={apart ? 'mt-2 border-resting border-t pt-2' : ''}>
              <button
                type="button"
                data-glide-item
                aria-expanded={isOpen}
                onClick={() => ctx.toggle(n.id)}
                title={n.path ? n.title : undefined}
                className="flex h-6 w-full items-center pr-3 text-left focus-inset pointer-coarse:h-10"
                style={{ paddingLeft: indent(depth) }}
              >
                <Twisty open={isOpen} />
                {n.layer !== undefined && (
                  <span aria-hidden className={`mr-1.5 size-[7px] shrink-0 ${TONE[n.layer].bg}`} />
                )}
                <span
                  className={`min-w-0 flex-1 truncate ${n.path ? 't-mono-s text-ink' : 't-strong'}`}
                >
                  {n.title}
                </span>
              </button>
              {isOpen && (
                <Nest depth={depth}>
                  <Rows nodes={n.children} depth={depth + 1} ctx={ctx} />
                </Nest>
              )}
            </div>
          );
        }
        return <ItemRows key={n.id} node={n} depth={depth} ctx={ctx} />;
      })}
    </>
  );
}

/** A folded level's rows, with a hairline guide under its parent's chevron. */
function Nest({ depth, children }: { depth: number; children: ReactNode }) {
  return (
    <div role="group" className="relative">
      <span
        aria-hidden
        className="absolute top-0 bottom-1 w-px bg-resting"
        style={{ left: indent(depth) + TWISTY / 2 - 0.5 }}
      />
      {children}
    </div>
  );
}

function Twisty({ open, inverted = false }: { open: boolean; inverted?: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center ${inverted ? 'text-on-invert' : 'text-secondary'}`}
      style={{ width: TWISTY }}
    >
      <CaretRightIcon
        size={11}
        weight="bold"
        className={`transition-transform duration-100 ${open ? 'rotate-90' : ''}`}
      />
    </span>
  );
}

function ItemRows({ node, depth, ctx }: { node: TreeItem; depth: number; ctx: RowsContext }) {
  const Link = useLinkComponent();
  const { id, title, mono = false, kind, marks, children = [], href } = node;
  const isCurrent = id === ctx.current;
  const folds = children.length > 0;
  const isOpen = folds && ctx.open(id);
  const row = {
    onClick: () => ctx.onSelect?.(id),
    'data-nav-key': id,
    'aria-current': isCurrent ? ('page' as const) : undefined,
    style: { paddingLeft: indent(depth) + TWISTY },
    className: `flex h-6 items-center gap-1.5 whitespace-nowrap pr-3 focus-inset pointer-coarse:h-10 ${isCurrent ? 'bg-invert text-on-invert' : 'text-ink'}`,
  };
  const content = (
    <>
      <KindIcon kind={kind} className={isCurrent ? 'text-on-invert' : undefined} />
      <span
        className={`min-w-0 flex-1 truncate ${mono ? 't-mono' : folds || depth === 0 ? 't-strong' : 't-body'}`}
      >
        {title}
      </span>
      <Marks marks={marks} current={isCurrent} />
    </>
  );
  return (
    <>
      <div data-glide-item className="relative">
        {href === undefined ? (
          <button type="button" {...row} className={`${row.className} w-full text-left`}>
            {content}
          </button>
        ) : (
          <Link href={href} {...row}>
            {content}
          </Link>
        )}
        {folds && (
          <button
            type="button"
            aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${title}`}
            aria-expanded={isOpen}
            onClick={() => ctx.toggle(id)}
            className="absolute top-0 flex h-6 items-center justify-center focus-inset hover:bg-selection pointer-coarse:h-10"
            style={{ left: indent(depth), width: TWISTY }}
          >
            <Twisty open={isOpen} inverted={isCurrent} />
          </button>
        )}
      </div>
      {isOpen && (
        <Nest depth={depth}>
          <Rows nodes={children} depth={depth + 1} ctx={ctx} />
        </Nest>
      )}
    </>
  );
}

function Marks({ marks, current }: { marks: TreeItem['marks']; current: boolean }) {
  if (marks === undefined) return null;
  const { findings = 0, diff, pinned = false } = marks;
  if (findings === 0 && diff === undefined && !pinned) return null;
  return (
    <span className={`flex shrink-0 items-center gap-1 ${current ? 'text-on-invert' : ''}`}>
      {findings > 0 && <HazardSwatch />}
      {diff !== undefined && <span className="t-mono-s">{DIFF_LETTER[diff]}</span>}
      {pinned && <PushPinSimpleIcon size={12} aria-hidden />}
      {findings > 0 && (
        <span className="sr-only">{findings === 1 ? '1 finding' : `${findings} findings`}</span>
      )}
    </span>
  );
}
