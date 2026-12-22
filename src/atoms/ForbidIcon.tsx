'use client';
// The forbids mark: a prohibit sign in the forbid red, the palette's only red. It marks a
// boundary a component must not cross, wherever one is drawn: margin, relation lists, the
// boundary chart, the matrix and the graph's key.
import { ProhibitIcon } from '@phosphor-icons/react';

/** Decorative: the relation is always named beside it. */
export function ForbidIcon({
  size = 14,
  className = '',
}: {
  size?: 12 | 14 | 16;
  className?: string;
}) {
  return (
    <ProhibitIcon
      size={size}
      weight="bold"
      aria-hidden
      data-forbid
      className={`shrink-0 text-forbid ${className}`}
    />
  );
}
