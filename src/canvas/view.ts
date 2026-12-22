// Where a canvas stands: its offset and zoom, and every move between two of them. No DOM: the
// frame and the drawing come in as sizes, so the same maths runs outside React.

/** The drawing's origin in the frame, in px, and its zoom (1 is 100%). */
export interface CanvasView {
  x: number;
  y: number;
  z: number;
}
export interface CanvasSize {
  w: number;
  h: number;
}
/** A box in canvas coordinates. */
export interface CanvasBox extends CanvasSize {
  x: number;
  y: number;
}
export interface ZoomRange {
  min: number;
  max: number;
}

/** Air kept around a drawing or a box brought into view; the top leaves room for the zoom controls. */
const EDGE = 24;
const TOP = 56;
/** A box is revealed no smaller than this, and a span is never shrunk below `LEGIBLE` to fit. */
const READABLE = 0.8;
const LEGIBLE = 0.6;
/** How much of the drawing a drag leaves in the frame. */
const IN_SIGHT = 48;

export const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

export const sameView = (a: CanvasView, b: CanvasView): boolean =>
  a.x === b.x && a.y === b.y && a.z === b.z;

/** The zoom at which a box just fits the frame. */
const fitting = (frame: CanvasSize, box: CanvasSize): number =>
  Math.max(
    0,
    Math.min(
      (frame.w - EDGE * 2) / Math.max(1, box.w),
      (frame.h - TOP - EDGE) / Math.max(1, box.h),
    ),
  );

/** The whole drawing, never enlarged, centred across and from the top. */
export function fitView(frame: CanvasSize, drawing: CanvasSize, { min, max }: ZoomRange): CanvasView {
  const z = clamp(fitting(frame, drawing), min, Math.max(min, Math.min(1, max)));
  return { z, x: (frame.w - drawing.w * z) / 2, y: TOP };
}

/** Where a drawing starts: fitted, but no smaller than can be read. */
export const startView = (frame: CanvasSize, drawing: CanvasSize, { min, max }: ZoomRange): CanvasView =>
  fitView(frame, drawing, { min: clamp(LEGIBLE, min, max), max });

/** Another zoom with the point under `at` (frame px) kept there. */
export function zoomAbout(
  view: CanvasView,
  zoom: number,
  at: { x: number; y: number },
  { min, max }: ZoomRange,
): CanvasView {
  const z = clamp(zoom, min, max);
  if (z === view.z) return view;
  const k = z / view.z;
  return { z, x: at.x - (at.x - view.x) * k, y: at.y - (at.y - view.y) * k };
}

/** After a layout moved a box from `before` to `after`: the view that leaves it where it was on screen. */
export const holdView = (view: CanvasView, before: CanvasBox, after: CanvasBox): CanvasView => ({
  ...view,
  x: view.x + (before.x - after.x) * view.z,
  y: view.y + (before.y - after.y) * view.z,
});

/**
 * The smallest move that shows `span`, zooming out if it must, though not past what can be read.
 * What does not fit gives way to `box`, its top first.
 */
export function showView(
  view: CanvasView,
  frame: CanvasSize,
  box: CanvasBox,
  span: CanvasBox,
  { min }: ZoomRange,
): CanvasView {
  const need = fitting(frame, span);
  const z = need >= view.z ? view.z : clamp(need, Math.min(view.z, Math.max(min, LEGIBLE)), view.z);
  // The zoom changes about the box, so it stays under the pointer.
  const mid = box.x + box.w / 2;
  let x = view.x + mid * (view.z - z);
  let y = view.y + box.y * (view.z - z);
  const across = span.w * z <= frame.w - EDGE * 2 ? span : box;
  x -= Math.max(0, x + (across.x + across.w) * z - (frame.w - EDGE));
  x += Math.max(0, EDGE - (x + across.x * z));
  y -= Math.max(0, y + (span.y + span.h) * z - (frame.h - EDGE));
  y += Math.max(0, TOP - (y + box.y * z));
  return { x, y, z };
}

/** The box in the middle of the frame, large enough to read. */
export function centreView(
  view: CanvasView,
  frame: CanvasSize,
  box: CanvasBox,
  { min, max }: ZoomRange,
): CanvasView {
  const z = clamp(Math.min(Math.max(view.z, READABLE), fitting(frame, box)), min, max);
  return {
    z,
    x: frame.w / 2 - (box.x + box.w / 2) * z,
    y: frame.h / 2 - (box.y + box.h / 2) * z,
  };
}

/** One axis of a scroll: `by` as far as the drawing has more to show on that side. */
function scrolled(at: number, length: number, room: number, by: number, lead: number): number {
  if (by < 0) return Math.min(0, Math.max(by, room - EDGE - (at + length)));
  return Math.max(0, Math.min(by, lead - at));
}

/** Moves the drawing as a scroller would: only towards what is out of the frame. The same view when nothing is. */
export function scrollView(
  view: CanvasView,
  frame: CanvasSize,
  drawing: CanvasSize,
  by: { x: number; y: number },
): CanvasView {
  const over = overflow(view, frame, drawing);
  const x = over.x ? scrolled(view.x, drawing.w * view.z, frame.w, by.x, EDGE) : 0;
  const y = over.y ? scrolled(view.y, drawing.h * view.z, frame.h, by.y, TOP) : 0;
  return x === 0 && y === 0 ? view : { ...view, x: view.x + x, y: view.y + y };
}

/** The axes along which part of the drawing is out of the frame. Half a pixel is rounding. */
export const overflow = (
  view: CanvasView,
  frame: CanvasSize,
  drawing: CanvasSize,
): { x: boolean; y: boolean } => ({
  x: view.x < -0.5 || view.x + drawing.w * view.z > frame.w + 0.5,
  y: view.y < -0.5 || view.y + drawing.h * view.z > frame.h + 0.5,
});

/** A free move, stopped before the drawing leaves the frame altogether. */
export function keepInSight(view: CanvasView, frame: CanvasSize, drawing: CanvasSize): CanvasView {
  const hold = (at: number, length: number, room: number) => {
    const left = Math.min(IN_SIGHT, length, room);
    return clamp(at, left - length, room - left);
  };
  return {
    ...view,
    x: hold(view.x, drawing.w * view.z, frame.w),
    y: hold(view.y, drawing.h * view.z, frame.h),
  };
}
