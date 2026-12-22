// Lays out a tree: a box for every node that shows, and the line from each to its parent. No DOM
// and no React: sizes come in from the caller, boxes and points go out.
import type { CanvasBox, CanvasSize } from './view.ts';

/** A tree of the caller's own type: anything with an id and children of its kind. */
export interface Branch<T> {
  /** Unique in the tree. */
  id: string;
  children?: readonly T[];
}

/**
 * `tidy`: one row per depth, each parent centred over its children, subtrees packed close.
 * `stacked`: an org chart. Many children stack in up to four columns, each on a rail at its left.
 */
export type TreeArrangement = 'tidy' | 'stacked';

export interface TreeGap {
  /** Between neighbours in a row. */
  x: number;
  /** Between boxes stacked in a column. */
  y: number;
  /** From a parent's foot to its children. */
  drop: number;
}

export interface TreeLayoutOptions<T> {
  size: (node: T) => CanvasSize;
  /** Ids whose children show. Without it, all of them. */
  open?: ReadonlySet<string>;
  arrangement?: TreeArrangement;
  gap?: Partial<TreeGap>;
}

export interface PlacedNode<T> extends CanvasBox {
  node: T;
  /** The parent's id. */
  parent?: string;
  /** 0 at the root. */
  depth: number;
  /** Its place among its siblings, from 0, and how many they are. */
  index: number;
  siblings: number;
  /** The node with everything that shows under it. */
  span: CanvasBox;
}

export interface TreeLink {
  from: string;
  to: string;
  /** Right-angled, from the parent's foot to the child's edge. */
  points: { x: number; y: number }[];
}

export interface TreeLayout<T> extends CanvasSize {
  /** Parents before their children, siblings in order. */
  nodes: PlacedNode<T>[];
  links: TreeLink[];
}

const GAP: TreeGap = { x: 20, y: 16, drop: 40 };
/** The rail's strip at the left of a stacked column. */
const RAIL = 18;
const MAX_COLUMNS = 4;

export function treeLayout<T extends Branch<T>>(
  root: T,
  { size, open, arrangement = 'tidy', gap }: TreeLayoutOptions<T>,
): TreeLayout<T> {
  const ctx: Context<T> = {
    size,
    gap: { ...GAP, ...gap },
    under: (node) => (open === undefined || open.has(node.id) ? (node.children ?? []) : []),
  };
  return arrangement === 'tidy' ? tidy(root, ctx) : stacked(root, ctx);
}

/**
 * The links as one SVG path. Siblings share their trunk and bus; each run is drawn once, since
 * lines laid over each other come out heavier. Give it square caps, so the corners close.
 */
export function linkPath(links: readonly TreeLink[]): string {
  const down = new Map<number, [number, number][]>();
  const across = new Map<number, [number, number][]>();
  for (const { points } of links) {
    points.slice(1).forEach((b, i) => {
      const a = points[i] as { x: number; y: number };
      const [lines, at, from, to] = a.x === b.x ? [down, a.x, a.y, b.y] : [across, a.y, a.x, b.x];
      const runs = lines.get(at) ?? [];
      runs.push([Math.min(from, to), Math.max(from, to)]);
      lines.set(at, runs);
    });
  }
  const path: string[] = [];
  for (const [x, runs] of down) for (const [a, b] of merged(runs)) path.push(`M ${x} ${a} V ${b}`);
  for (const [y, runs] of across) for (const [a, b] of merged(runs)) path.push(`M ${a} ${y} H ${b}`);
  return path.join(' ');
}

/** Intervals with the overlaps joined. */
function merged(runs: [number, number][]): [number, number][] {
  const out: [number, number][] = [];
  for (const [from, to] of runs.sort((a, b) => a[0] - b[0])) {
    const last = out.at(-1);
    if (last !== undefined && from <= last[1]) last[1] = Math.max(last[1], to);
    else out.push([from, to]);
  }
  return out;
}

/** The ids from the root down to a node, itself last. */
export function trailTo<T extends Branch<T>>(root: T, id: string): string[] | undefined {
  if (root.id === id) return [id];
  for (const child of root.children ?? []) {
    const trail = trailTo(child, id);
    if (trail !== undefined) return [root.id, ...trail];
  }
  return undefined;
}

interface Context<T> {
  size: (node: T) => CanvasSize;
  gap: TreeGap;
  /** The children that show. */
  under: (node: T) => readonly T[];
}

interface Place {
  parent?: string;
  depth: number;
  index: number;
  siblings: number;
}
const ROOT: Place = { depth: 0, index: 0, siblings: 1 };

/** Drops the points a straight run does not need. */
function route(points: TreeLink['points']): TreeLink['points'] {
  const out: TreeLink['points'] = [];
  for (const p of points) {
    const a = out.at(-1);
    const b = out.at(-2);
    if (a !== undefined && a.x === p.x && a.y === p.y) continue;
    if (a !== undefined && b !== undefined && ((a.x === b.x && a.x === p.x) || (a.y === b.y && a.y === p.y))) {
      out.pop();
    }
    out.push(p);
  }
  return out;
}

// --- Tidy --------------------------------------------------------------------------------------

/** A subtree around its own node's centre at 0: how far each row under it reaches. */
interface Outline<T> {
  node: T;
  size: CanvasSize;
  left: number[];
  right: number[];
  /** Children, with their centres. */
  kids: { x: number; outline: Outline<T> }[];
}

function outline<T>(node: T, ctx: Context<T>): Outline<T> {
  const size = ctx.size(node);
  const kids = ctx.under(node).map((child) => outline(child, ctx));
  const at = centres(kids, ctx.gap.x);
  const left = [-size.w / 2];
  const right = [size.w / 2];
  kids.forEach((kid, i) => {
    const x = at[i] as number;
    kid.left.forEach((l, row) => {
      left[row + 1] = Math.min(left[row + 1] ?? Infinity, x + l);
      right[row + 1] = Math.max(right[row + 1] ?? -Infinity, x + (kid.right[row] as number));
    });
  });
  return { node, size, left, right, kids: kids.map((o, i) => ({ x: at[i] as number, outline: o })) };
}

/**
 * Siblings' centres, evened about 0. Packed from the left a small subtree leans on the one before
 * it, packed from the right on the one after; halfway between the two is clear of both.
 */
function centres<T>(kids: readonly Outline<T>[], gap: number): number[] {
  const fromLeft = pack(kids.map((k) => k.left), kids.map((k) => k.right), gap);
  const fromRight = pack(
    kids.map((k) => k.right.map((r) => -r)).reverse(),
    kids.map((k) => k.left.map((l) => -l)).reverse(),
    gap,
  ).reverse();
  const width = fromLeft.at(-1) ?? 0;
  // Both run 0..width, the second from the far end.
  return fromLeft.map((x, i) => (x + width - (fromRight[i] as number)) / 2 - width / 2);
}

/** Each subtree as far left as the ones before it allow. */
function pack(lefts: readonly number[][], rights: readonly number[][], gap: number): number[] {
  const edge: number[] = [];
  return lefts.map((left, i) => {
    let x = i === 0 ? 0 : -Infinity;
    left.forEach((l, row) => {
      const e = edge[row];
      if (e !== undefined) x = Math.max(x, e + gap - l);
    });
    (rights[i] as number[]).forEach((r, row) => {
      edge[row] = Math.max(edge[row] ?? -Infinity, x + r);
    });
    return x;
  });
}

function tidy<T extends Branch<T>>(root: T, ctx: Context<T>): TreeLayout<T> {
  const tree = outline(root, ctx);
  const heights: number[] = [];
  const measure = (o: Outline<T>, row: number) => {
    heights[row] = Math.max(heights[row] ?? 0, o.size.h);
    for (const k of o.kids) measure(k.outline, row + 1);
  };
  measure(tree, 0);
  const tops: number[] = [];
  let y = 0;
  for (const h of heights) {
    tops.push(y);
    y += h + ctx.gap.drop;
  }

  const nodes: PlacedNode<T>[] = [];
  const links: TreeLink[] = [];
  const place = (o: Outline<T>, mid: number, at: Place): CanvasBox => {
    const { w, h } = o.size;
    const top = tops[at.depth] as number;
    const box = { x: mid - w / 2, y: top, w, h };
    const placed: PlacedNode<T> = { ...box, ...at, node: o.node, span: box };
    nodes.push(placed);
    let [x1, x2, y2] = [box.x, box.x + w, top + h];
    o.kids.forEach((k, index) => {
      const x = mid + k.x;
      const row = tops[at.depth + 1] as number;
      const bus = row - ctx.gap.drop / 2;
      links.push({
        from: o.node.id,
        to: k.outline.node.id,
        points: route([
          { x: mid, y: top + h },
          { x: mid, y: bus },
          { x, y: bus },
          { x, y: row },
        ]),
      });
      const span = place(k.outline, x, {
        parent: o.node.id,
        depth: at.depth + 1,
        index,
        siblings: o.kids.length,
      });
      x1 = Math.min(x1, span.x);
      x2 = Math.max(x2, span.x + span.w);
      y2 = Math.max(y2, span.y + span.h);
    });
    placed.span = { x: x1, y: top, w: x2 - x1, h: y2 - top };
    return placed.span;
  };
  const left = Math.min(...tree.left);
  const span = place(tree, -left, ROOT);
  return { w: span.w, h: span.h, nodes, links };
}

// --- Stacked -----------------------------------------------------------------------------------

interface Block<T> extends TreeLayout<T> {
  /** Where the block's own node is centred. */
  mid: number;
}

/** Leaves share a few columns; children with a tree of their own stand side by side as far as they can. */
const columnsFor = <T extends Branch<T>>(children: readonly T[]): number => {
  const n = children.length;
  if (children.some((c) => (c.children ?? []).length > 0)) return Math.min(n, MAX_COLUMNS);
  return n <= 2 ? n : n <= 8 ? 2 : n <= 15 ? 3 : MAX_COLUMNS;
};

function stacked<T extends Branch<T>>(node: T, ctx: Context<T>, at: Place = ROOT): Block<T> {
  const { w, h } = ctx.size(node);
  const { gap } = ctx;
  const under = ctx.under(node);
  if (under.length === 0) {
    const box = { x: 0, y: 0, w, h };
    return { w, h, mid: w / 2, nodes: [{ ...box, ...at, node, span: box }], links: [] };
  }

  const kids = under.map((child, index) =>
    stacked(child, ctx, { parent: node.id, depth: at.depth + 1, index, siblings: under.length }),
  );
  const count = columnsFor(under);
  const railed = kids.length > count;
  const gutter = railed ? RAIL : 0;
  const top = h + gap.drop;
  const bus = h + gap.drop / 2;

  /** Each child's corner, and its line from the bus on. */
  const corners: { x: number; y: number }[] = [];
  const ends: TreeLink['points'][] = [];
  let x = 0;
  let bottom = 0;
  for (let c = 0; c < count; c++) {
    let y = top;
    let widest = 0;
    for (let i = c; i < kids.length; i += count) {
      const kid = kids[i] as Block<T>;
      const own = kid.nodes[0] as PlacedNode<T>;
      const left = x + gutter;
      corners[i] = { x: left, y };
      const side = y + own.h / 2;
      ends[i] = railed
        ? [{ x: x + 0.5, y: bus }, { x: x + 0.5, y: side }, { x: left + own.x, y: side }]
        : [{ x: left + kid.mid, y: bus }, { x: left + kid.mid, y: top }];
      widest = Math.max(widest, kid.w);
      y += kid.h + gap.y;
    }
    bottom = Math.max(bottom, y - gap.y);
    x += gutter + widest + gap.x;
  }
  const width = x - gap.x;
  const first = (ends[0] as TreeLink['points'])[0] as { x: number };
  const last = (ends[count - 1] as TreeLink['points'])[0] as { x: number };
  const centre = railed ? (width + gutter) / 2 : (first.x + last.x) / 2;
  // A node wider than what it holds: everything under it moves in.
  const inset = Math.max(0, w / 2 - centre);
  const mid = centre + inset;

  const all = { w: Math.max(width + inset, mid + w / 2), h: bottom };
  const nodes: PlacedNode<T>[] = [
    { x: mid - w / 2, y: 0, w, h, ...at, node, span: { x: 0, y: 0, ...all } },
  ];
  const links: TreeLink[] = [];
  kids.forEach((kid, i) => {
    const corner = corners[i] as { x: number; y: number };
    const move = <P extends { x: number; y: number }>(p: P): P => ({
      ...p,
      x: p.x + corner.x + inset,
      y: p.y + corner.y,
    });
    nodes.push(...kid.nodes.map((n) => ({ ...move(n), span: move(n.span) })));
    links.push({
      from: node.id,
      to: (under[i] as T).id,
      points: route([
        { x: mid, y: h },
        { x: mid, y: bus },
        ...(ends[i] as TreeLink['points']).map((p) => ({ x: p.x + inset, y: p.y })),
      ]),
    });
    links.push(...kid.links.map((l) => ({ ...l, points: l.points.map(move) })));
  });
  return { ...all, mid, nodes, links };
}
