'use client';
// A tree on a canvas: the caller draws each node, this places them, draws the lines and folds the
// branches. When the layout changes, the node that opened or closed stays where it is on screen.
//
// To a screen reader it is a tree, in reading order, whatever the drawing looks like. One node is
// in the tab order; arrows go between them: left and right close, open, and step to the parent or
// the first child, up and down go through the nodes that show.
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { Canvas, type CanvasHandle, type CanvasProps } from './Canvas.tsx';
import {
  type Branch,
  linkPath,
  type PlacedNode,
  trailTo,
  type TreeLayout,
  type TreeLayoutOptions,
  treeLayout,
} from './treeLayout.ts';

export interface TreeCanvasHandle {
  fit: () => void;
  /** Opens the way to a node, centres it and makes it the one Tab goes to. */
  reveal: (id: string) => void;
}

export interface TreeNodeState {
  /** It has children, so a press opens or closes it. */
  folds: boolean;
  open: boolean;
  selected: boolean;
}

export interface TreeCanvasProps<T extends Branch<T>>
  extends Omit<CanvasProps, 'ref' | 'width' | 'height' | 'children'>,
    Omit<TreeLayoutOptions<T>, 'open'> {
  ref?: Ref<TreeCanvasHandle>;
  root: T;
  /** Ids of the open nodes. */
  open: ReadonlySet<string>;
  onOpenChange: (open: ReadonlySet<string>) => void;
  /** The selected node's id. */
  selected?: string;
  /** A press on any node, one that folds included. */
  onSelect?: (node: T) => void;
  /** Draws a node, filling the box `size` gave it. Links and buttons inside keep their own clicks. */
  children: (node: T, state: TreeNodeState) => ReactNode;
}

const CONTROL = 'a, button, input, textarea, select, label, summary, [contenteditable]';

export function TreeCanvas<T extends Branch<T>>({
  ref,
  root,
  open,
  onOpenChange,
  selected,
  onSelect,
  children,
  size,
  arrangement,
  gap,
  label,
  ...canvasProps
}: TreeCanvasProps<T>) {
  const canvas = useRef<CanvasHandle>(null);
  const tree = useRef<HTMLDivElement>(null);
  const { x, y, drop } = gap ?? {};
  const layout = useMemo(
    () =>
      treeLayout(root, {
        size,
        open,
        arrangement,
        // Spread only what is set: an undefined gap would replace its default.
        gap: {
          ...(x !== undefined && { x }),
          ...(y !== undefined && { y }),
          ...(drop !== undefined && { drop }),
        },
      }),
    [root, size, open, arrangement, x, y, drop],
  );

  /** A node waiting to be shown until the branches above it are open. */
  const wanted = useRef<string>(undefined);
  /** Asked to fit, which waits for the layout too, and then replaces keeping the place. */
  const refit = useRef(false);
  const [, commit] = useReducer((n: number) => n + 1, 0);

  const drawn = useRef({ layout, open });
  // On a small frame the drawing starts larger than it: with the root in view.
  useLayoutEffect(() => {
    const top = drawn.current.layout.nodes[0];
    if (top !== undefined && canvasProps.view === undefined) canvas.current?.hold(top, top, top);
  }, []);

  useLayoutEffect(() => {
    const before = drawn.current;
    drawn.current = { layout, open };
    if (refit.current) {
      refit.current = false;
      canvas.current?.fit();
      return;
    }
    const target = layout.nodes.find((n) => n.node.id === wanted.current);
    if (before.layout !== layout) keepPlace(canvas.current, before, drawn.current, target === undefined);
    if (target === undefined) return;
    wanted.current = undefined;
    canvas.current?.reveal(target);
  });

  // The tab stop, or if a branch closed over it, the nearest node above that shows.
  const [active, setActive] = useState(root.id);
  const stop = useMemo(() => {
    const shown = new Set(layout.nodes.map((n) => n.node.id));
    if (shown.has(active)) return active;
    return trailTo(root, active)?.findLast((id) => shown.has(id)) ?? root.id;
  }, [layout, root, active]);

  useImperativeHandle(
    ref,
    () => ({
      fit: () => {
        refit.current = true;
        wanted.current = undefined;
        commit();
      },
      reveal: (id) => {
        const above = trailTo(root, id)?.slice(0, -1);
        if (above === undefined) return;
        wanted.current = id;
        setActive(id);
        if (above.some((a) => !open.has(a))) onOpenChange(new Set([...open, ...above]));
        commit();
      },
    }),
    [root, open, onOpenChange],
  );

  const toggle = (id: string) => {
    const next = new Set(open);
    if (!next.delete(id)) next.add(id);
    onOpenChange(next);
  };
  const press = ({ node }: PlacedNode<T>) => {
    if (folds(node)) toggle(node.id);
    onSelect?.(node);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>, at: PlacedNode<T>) => {
    if (e.target !== e.currentTarget || e.ctrlKey || e.metaKey || e.altKey) return;
    const { id } = at.node;
    const i = layout.nodes.indexOf(at);
    const isOpen = folds(at.node) && open.has(id);
    const focus = (to: string | undefined) => {
      if (to === undefined) return;
      const selector = `[data-tree-node="${CSS.escape(to)}"]`;
      tree.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
    };
    switch (e.key) {
      case 'ArrowDown':
        focus(layout.nodes[i + 1]?.node.id);
        break;
      case 'ArrowUp':
        focus(layout.nodes[i - 1]?.node.id);
        break;
      case 'ArrowRight':
        if (isOpen) focus(layout.nodes[i + 1]?.node.id);
        else if (folds(at.node)) toggle(id);
        break;
      case 'ArrowLeft':
        if (isOpen) toggle(id);
        else focus(at.parent);
        break;
      case 'Home':
        focus(layout.nodes[0]?.node.id);
        break;
      case 'End':
        focus(layout.nodes.at(-1)?.node.id);
        break;
      case 'Enter':
      case ' ':
        press(at);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const onClick = (e: MouseEvent<HTMLDivElement>, at: PlacedNode<T>) => {
    if (!(e.target instanceof Element) || !e.currentTarget.contains(e.target)) return;
    // A control inside the node has had this click.
    const control = e.target.closest(CONTROL);
    if (control === null || !e.currentTarget.contains(control)) press(at);
  };

  return (
    <Canvas ref={canvas} label={label} width={layout.w} height={layout.h} {...canvasProps}>
      <svg
        aria-hidden
        width={layout.w}
        height={layout.h}
        className="pointer-events-none absolute inset-0 overflow-visible"
      >
        <path
          d={linkPath(layout.links)}
          className="fill-none stroke-rail"
          strokeWidth={1.25}
          strokeLinecap="square"
        />
      </svg>
      <div ref={tree} role="tree" aria-label={label} className="size-full">
        {layout.nodes.map((at) => {
          const { node } = at;
          const state: TreeNodeState = {
            folds: folds(node),
            open: folds(node) && open.has(node.id),
            selected: node.id === selected,
          };
          return (
            <div
              key={node.id}
              role="treeitem"
              data-tree-node={node.id}
              aria-level={at.depth + 1}
              aria-posinset={at.index + 1}
              aria-setsize={at.siblings}
              aria-expanded={state.folds ? state.open : undefined}
              aria-selected={onSelect === undefined ? undefined : state.selected}
              tabIndex={node.id === stop ? 0 : -1}
              className={`absolute transition-opacity duration-150 ease-out starting:opacity-0 ${state.folds || onSelect !== undefined ? 'cursor-pointer' : ''}`}
              style={{ left: at.x, top: at.y, width: at.w, height: at.h }}
              onFocus={() => setActive(node.id)}
              onKeyDown={(e) => onKeyDown(e, at)}
              onClick={(e) => onClick(e, at)}
            >
              {children(node, state)}
            </div>
          );
        })}
      </div>
    </Canvas>
  );
}

const folds = <T extends Branch<T>>(node: T) => (node.children ?? []).length > 0;

interface Drawn<T> {
  layout: TreeLayout<T>;
  open: ReadonlySet<string>;
}

/**
 * Between two layouts, holds the node that opened or closed, or the first the two share when
 * several did or none. With none in common it is another tree: fitted afresh.
 */
function keepPlace<T extends Branch<T>>(
  canvas: CanvasHandle | null,
  before: Drawn<T>,
  after: Drawn<T>,
  show: boolean,
) {
  const was = new Map(before.layout.nodes.map((n) => [n.node.id, n]));
  const shared = after.layout.nodes.filter((n) => was.has(n.node.id));
  const turned = shared.filter(
    ({ node }) => folds(node) && before.open.has(node.id) !== after.open.has(node.id),
  );
  const held = turned[0] ?? shared[0];
  if (held === undefined) {
    canvas?.fit();
    return;
  }
  const from = was.get(held.node.id) as PlacedNode<T>;
  if (turned.length === 0 && from.x === held.x && from.y === held.y) return;
  const span = turned.length === 1 ? held.span : held;
  canvas?.hold(from, held, show && turned.length > 0 ? span : undefined);
}
