// Whether a scroller keeps to its end while its content grows. No React and no DOM: numbers in.

export interface ScrollBox {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
}

/** Scrolling down to within this many pixels of the end takes hold of it again. */
export const STICK_SLACK = 24;

export const distanceToEnd = (b: ScrollBox): number =>
  Math.max(0, b.scrollHeight - b.clientHeight - b.scrollTop);

/**
 * After a scroll from `from` to `box`: any move up lets go, so the next token does not pull the
 * reader back; reaching the end holds it. Growth alone moves nothing and changes nothing.
 */
export function sticksAfterScroll(stuck: boolean, from: number, box: ScrollBox): boolean {
  const rest = distanceToEnd(box);
  if (rest <= 1) return true;
  if (box.scrollTop < from) return false;
  return stuck || rest <= STICK_SLACK;
}
