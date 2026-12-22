'use client';
// Phosphor's icons need the client; a table or a figure that only shows data does not.
import { ArrowDownIcon, ArrowUpIcon } from '@phosphor-icons/react';

/** A 10px arrow. Decorative: say the direction beside it. */
export function Arrow({ to, className = '' }: { to: 'up' | 'down'; className?: string }) {
  const Icon = to === 'up' ? ArrowUpIcon : ArrowDownIcon;
  return <Icon size={10} aria-hidden className={`shrink-0 ${className}`} />;
}
