'use client';
// A surface larger than its frame. Drag, wheel, pinch and arrows move it; the page keeps every
// scroll the canvas has no use for. Children sit in canvas coordinates, from 0,0 to width,height.
//
// Moves asked for through the handle wait for the next commit, so `fit` after a state change sees
// the drawing that change made.
import {
  type KeyboardEvent,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import { ZoomControls } from '../controls/ZoomControls.tsx';
import {
  type CanvasBox,
  type CanvasSize,
  type CanvasView,
  centreView,
  clamp,
  fitView,
  holdView,
  keepInSight,
  overflow,
  sameView,
  scrollView,
  showView,
  startView,
  zoomAbout,
} from './view.ts';

export interface CanvasHandle {
  /** The whole drawing, never enlarged. */
  fit: () => void;
  /** This box in the middle, large enough to read. */
  reveal: (box: CanvasBox) => void;
  /**
   * After a layout moved a box from `before` to `after`: leaves it where it was on screen, then
   * makes the smallest move that shows `span`.
   */
  hold: (before: CanvasBox, after: CanvasBox, span?: CanvasBox) => void;
}

export interface CanvasProps {
  ref?: Ref<CanvasHandle>;
  /** Accessible name. */
  label: string;
  /** The drawing's size at 100%. */
  width: number;
  height: number;
  min?: number;
  max?: number;
  /** Where it stands, if the caller keeps it. Undefined, the drawing starts fitted, or as small as can be read. */
  view?: CanvasView;
  onViewChange?: (view: CanvasView) => void;
  /** Adds Reset to the zoom controls. */
  onReset?: () => void;
  /** The frame's size (`h-[420px]`, or `min-h-0 flex-1` in a column). */
  className?: string;
  children: ReactNode;
}

/** Pointer travel that turns a press into a drag. */
const DRAG = 4;
const STEP = 1.25;
/** An arrow key's pan, in px. */
const PAN = 64;
const ARROWS: Record<string, { x: number; y: number }> = {
  ArrowLeft: { x: PAN, y: 0 },
  ArrowRight: { x: -PAN, y: 0 },
  ArrowUp: { x: 0, y: PAN },
  ArrowDown: { x: 0, y: -PAN },
};
/** Wheel deltas in lines (Firefox, some mice) and pages, as px. */
const LINE = 16;

/** Safari reports a trackpad pinch only through its own gesture events. */
interface GestureEvent extends UIEvent {
  scale: number;
  clientX: number;
  clientY: number;
}

interface Spot {
  x: number;
  y: number;
}

/** Fields keep their own drags and keys. */
const isField = (el: EventTarget) =>
  el instanceof Element &&
  el.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])') !== null;

/** React events also bubble from popups opened by a child, which lie outside the canvas. */
const within = (e: { currentTarget: Element; target: EventTarget }) =>
  e.currentTarget.contains(e.target as Node);

export function Canvas({
  ref,
  label,
  width,
  height,
  min = 0.2,
  max = 1.5,
  view: given,
  onViewChange,
  onReset,
  className = 'size-full',
  children,
}: CanvasProps) {
  const frame = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState<CanvasView>({ x: 0, y: 0, z: 1 });
  const [room, setRoom] = useState<CanvasSize>({ w: 0, h: 0 });
  const [gliding, setGliding] = useState(false);
  const view = given ?? own;
  const drawing = { w: width, h: height };
  const range = { min, max };

  // Events arrive faster than renders: each move starts from the last one asked for.
  const latest = useRef(view);
  const glides = useRef(false);
  /** Still as it started, or as fitted: a frame that changes size places it so again. */
  const kept = useRef<'start' | 'fit'>(undefined);
  const jobs = useRef<(() => void)[]>([]);
  const [, commit] = useReducer((n: number) => n + 1, 0);

  const go = (next: CanvasView, glide: boolean) => {
    glides.current = glide;
    setGliding(glide);
    if (sameView(next, latest.current)) return;
    kept.current = undefined;
    latest.current = next;
    setOwn(next);
    onViewChange?.(next);
  };
  const size = (): CanvasSize => ({
    w: frame.current?.clientWidth ?? 0,
    h: frame.current?.clientHeight ?? 0,
  });
  const fit = () => {
    go(fitView(size(), drawing, range), true);
    kept.current = 'fit';
  };
  const place = (how: 'start' | 'fit') => {
    go((how === 'start' ? startView : fitView)(size(), drawing, range), false);
    kept.current = how;
  };
  /** The view on screen, which a glide has not yet brought to `latest`. */
  const seen = (): CanvasView => {
    if (!glides.current || plane.current === null) return latest.current;
    const m = new DOMMatrixReadOnly(getComputedStyle(plane.current).transform);
    return { x: m.e, y: m.f, z: m.a };
  };
  const zoomBy = (factor: number) => {
    const { w, h } = size();
    const from = latest.current;
    const next = zoomAbout(from, from.z * factor, { x: w / 2, y: h / 2 }, range);
    go(keepInSight(next, size(), drawing), true);
  };
  const queue = (...next: (() => void)[]) => {
    jobs.current.push(...next);
    commit();
  };

  // Listeners and queued jobs live longer than a render; they act through the newest one.
  const act = useRef({ go, fit, place, size, seen, drawing, range });
  useLayoutEffect(() => {
    act.current = { go, fit, place, size, seen, drawing, range };
    latest.current = view;
    const job = jobs.current.shift();
    if (job === undefined) return;
    job();
    if (jobs.current.length > 0) commit();
  });

  useImperativeHandle(
    ref,
    () => ({
      fit: () => queue(() => act.current.fit()),
      reveal: (box) =>
        queue(() => {
          const a = act.current;
          a.go(centreView(latest.current, a.size(), box, a.range), true);
        }),
      hold: (before, after, span) =>
        queue(
          () => act.current.go(holdView(act.current.seen(), before, after), false),
          ...(span === undefined
            ? []
            : [
                () => {
                  const a = act.current;
                  // The glide starts from the held place, so the browser has to have seen it.
                  if (plane.current !== null) void getComputedStyle(plane.current).transform;
                  a.go(showView(latest.current, a.size(), after, span, a.range), true);
                },
              ]),
        ),
    }),
    [],
  );

  // Placed before the first paint, or when the frame first has a size.
  const placed = useRef(given !== undefined);
  useLayoutEffect(() => {
    const el = frame.current;
    if (el === null) return;
    const measure = () => {
      const now = act.current.size();
      setRoom((r) => (r.w === now.w && r.h === now.h ? r : now));
      if (now.w === 0 || now.h === 0) return;
      const how = placed.current ? kept.current : 'start';
      placed.current = true;
      if (how !== undefined) act.current.place(how);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = frame.current;
    if (el === null) return;
    const spot = (e: { clientX: number; clientY: number }): Spot => {
      const box = el.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    // React's wheel and touch listeners are passive, and these must stop the page.
    const onWheel = (e: WheelEvent) => {
      const { go, seen, size, drawing, range } = act.current;
      const unit = e.deltaMode === 1 ? LINE : e.deltaMode === 2 ? size().h : 1;
      const from = seen();
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        // A pinch sends small deltas; a mouse wheel's notch is held to about one step.
        const by = clamp(e.deltaY * unit, -24, 24);
        const next = zoomAbout(from, from.z * Math.exp(-by * 0.01), spot(e), range);
        if (next !== from) go(keepInSight(next, size(), drawing), false);
        return;
      }
      const by = { x: -e.deltaX * unit, y: -e.deltaY * unit };
      const next = scrollView(from, size(), drawing, by);
      // The larger axis says whose scroll it is: a sideways drift does not hold the page.
      const moves = Math.abs(by.y) >= Math.abs(by.x) ? next.y !== from.y : next.x !== from.x;
      if (!moves) return;
      e.preventDefault();
      go(next, false);
    };
    // Two fingers are the canvas's, whatever one finger does.
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length > 1 && e.cancelable) e.preventDefault();
    };
    let base = 1;
    const onGesture = (event: Event) => {
      const e = event as GestureEvent;
      e.preventDefault();
      if (pointers.current.size > 0) return;
      const { go, seen, size, drawing, range } = act.current;
      const from = seen();
      if (e.type === 'gesturestart') base = from.z;
      const next = zoomAbout(from, base * e.scale, spot(e), range);
      if (next !== from) go(keepInSight(next, size(), drawing), false);
    };
    // The browser scrolls the clipped frame to a focused child; `onFocus` pans to it instead.
    const onScroll = () => el.scrollTo(0, 0);
    const active = { passive: false };
    el.addEventListener('wheel', onWheel, active);
    el.addEventListener('touchstart', onTouch, active);
    el.addEventListener('touchmove', onTouch, active);
    el.addEventListener('gesturestart', onGesture, active);
    el.addEventListener('gesturechange', onGesture, active);
    el.addEventListener('scroll', onScroll);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouch);
      el.removeEventListener('touchmove', onTouch);
      el.removeEventListener('gesturestart', onGesture);
      el.removeEventListener('gesturechange', onGesture);
      el.removeEventListener('scroll', onScroll);
    };
  }, []);

  // One finger scrolls the page along an axis on which the canvas has nothing out of view.
  const out = overflow(view, room, drawing);
  const touchAction = out.x && out.y ? 'none' : out.x ? 'pan-y' : out.y ? 'pan-x' : 'pan-x pan-y';

  /** The fingers (or the button) down, and whether this press has become a drag. */
  const pointers = useRef(new Map<number, Spot>());
  const dragged = useRef(false);
  /** The axes one finger moves: on the others the page may be about to scroll. */
  const axes = useRef({ x: true, y: true });

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!within(e)) return;
    if (e.isPrimary) {
      pointers.current.clear();
      dragged.current = false;
      axes.current = e.pointerType === 'touch' ? out : { x: true, y: true };
    }
    if (e.button !== 0 || isField(e.target)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size < 2) return;
    dragged.current = true;
    for (const id of pointers.current.keys()) e.currentTarget.setPointerCapture(id);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const from = pointers.current.get(e.pointerId);
    if (from === undefined) return;
    // Released outside the frame before it became a drag.
    if (e.buttons === 0) {
      pointers.current.delete(e.pointerId);
      return;
    }
    const to = { x: e.clientX, y: e.clientY };
    if (!dragged.current) {
      if (Math.hypot(to.x - from.x, to.y - from.y) < DRAG) return;
      dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    pointers.current.set(e.pointerId, to);
    const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1];
    const start = seen();
    let next = {
      ...start,
      x: start.x + (axes.current.x ? to.x - from.x : 0),
      y: start.y + (axes.current.y ? to.y - from.y : 0),
    };
    if (other !== undefined) {
      const box = e.currentTarget.getBoundingClientRect();
      const apart = (p: Spot) => Math.max(1, Math.hypot(p.x - other.x, p.y - other.y));
      const mid = (p: Spot) => ({ x: (p.x + other.x) / 2, y: (p.y + other.y) / 2 });
      const [a, b] = [mid(from), mid(to)];
      const moved = { ...start, x: start.x + b.x - a.x, y: start.y + b.y - a.y };
      const at = { x: b.x - box.left, y: b.y - box.top };
      next = zoomAbout(moved, (start.z * apart(to)) / apart(from), at, range);
    }
    go(keepInSight(next, size(), drawing), false);
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
  };
  // The click that ends a drag is not a press on the card under it. A keyboard's has no detail.
  const onClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    if (!dragged.current || e.detail === 0 || !within(e)) return;
    e.preventDefault();
    e.stopPropagation();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!within(e) || isField(e.target)) return;
    const pan = ARROWS[e.key];
    if (pan !== undefined) {
      const next = scrollView(latest.current, size(), drawing, pan);
      if (next === latest.current) return;
      go(next, true);
    } else if (e.key === '+' || e.key === '=') zoomBy(STEP);
    else if (e.key === '-') zoomBy(1 / STEP);
    else if (e.key === '0') fit();
    else return;
    e.preventDefault();
  };

  // Focus moved by keyboard onto something out of view brings it in.
  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    const { target, currentTarget } = e;
    const at = plane.current?.getBoundingClientRect();
    if (target === currentTarget || !within(e) || at === undefined || at.width === 0) return;
    if (!target.matches(':focus-visible')) return;
    const r = target.getBoundingClientRect();
    const k = at.width / width;
    const box = {
      x: (r.left - at.left) / k,
      y: (r.top - at.top) / k,
      w: r.width / k,
      h: r.height / k,
    };
    const next = showView(latest.current, size(), box, box, range);
    if (!sameView(next, latest.current)) go(next, true);
  };

  return (
    <div className={`relative ${className}`} onKeyDown={onKeyDown}>
      <div
        ref={frame}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="absolute inset-0 cursor-grab select-none overflow-hidden focus-inset active:cursor-grabbing"
        style={{ touchAction }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={onClickCapture}
        onFocus={onFocus}
        onDragStart={(e) => {
          // Links and images drag by default; a child that asks for it still does.
          if (!(e.target instanceof Element && e.target.getAttribute('draggable') === 'true')) {
            e.preventDefault();
          }
        }}
      >
        <div
          ref={plane}
          className={`absolute top-0 left-0 origin-top-left ${gliding ? 'transition-transform duration-200 ease-out' : ''}`}
          style={{
            width,
            height,
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})`,
          }}
          onTransitionEnd={(e) => {
            if (e.target !== e.currentTarget) return;
            glides.current = false;
            setGliding(false);
          }}
        >
          {children}
        </div>
      </div>
      <ZoomControls
        className="absolute top-3 right-3"
        zoom={view.z}
        min={min}
        max={max}
        onIn={() => zoomBy(STEP)}
        onOut={() => zoomBy(1 / STEP)}
        onFit={fit}
        onReset={onReset}
      />
    </div>
  );
}
