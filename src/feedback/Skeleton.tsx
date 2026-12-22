// Placeholders for content on its way, hidden from assistive tech: set `aria-busy` on the region
// they stand in.
import type { CSSProperties } from 'react';

const FILL = 'animate-pulse bg-resting/80';

/** Lines of text, each on the body's 20px line, so real text takes their place without a jump. */
export function Skeleton({
  lines = 1,
  width = '100%',
}: {
  /** More than one ends on a short line. */
  lines?: number;
  width?: CSSProperties['width'];
}) {
  return (
    <span aria-hidden className="flex max-w-full flex-col" style={{ width }}>
      {Array.from({ length: lines }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: identical lines have no other identity
        <span key={i} className="flex h-5 items-center">
          <span className={`h-2 ${FILL} ${lines > 1 && i === lines - 1 ? 'w-3/5' : 'w-full'}`} />
        </span>
      ))}
    </span>
  );
}

/** A box: a figure, a card, a control. */
export function SkeletonBlock({
  width = '100%',
  height,
}: {
  width?: CSSProperties['width'];
  height: CSSProperties['height'];
}) {
  return <span aria-hidden className={`block max-w-full ${FILL}`} style={{ width, height }} />;
}
