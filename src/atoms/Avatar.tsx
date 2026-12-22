'use client';
// A person as a square: their picture, or their initials until it loads and when it cannot. Filled
// with `ground`, so it takes the top bar's colours when it sits on the bar.
import { Avatar as Base } from '@base-ui/react/avatar';
import type { ReactNode } from 'react';
import { initials } from '../nav/initials.ts';

const SIZE = {
  /** 24: in a bar or a row. */
  small: { box: 'size-6', more: 'h-6 min-w-6', text: 't-note', badge: 'size-3' },
  /** 36: on a card, beside two lines. */
  medium: { box: 'size-9', more: 'h-9 min-w-9', text: 't-label', badge: 'size-4' },
  /** 48: at the head of a page. */
  large: { box: 'size-12', more: 'h-12 min-w-12', text: 't-lead', badge: 'size-5' },
} as const;

export type AvatarSize = keyof typeof SIZE;

export interface AvatarProps {
  name: string;
  /** The picture's address. */
  src?: string;
  size?: AvatarSize;
  /** A small mark on the corner: an icon or an image, with its own accessible name. */
  badge?: ReactNode;
  /** The name is written next to it: hidden from assistive tech. */
  decorative?: boolean;
}

export function Avatar({ name, src, size = 'medium', badge, decorative = false }: AvatarProps) {
  const look = SIZE[size];
  return (
    <span className={`relative flex shrink-0 ${look.box}`}>
      <Base.Root
        {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name, title: name })}
        className="flex size-full items-center justify-center overflow-hidden border border-resting bg-ground"
      >
        {src !== undefined && <Base.Image src={src} alt="" className="size-full object-cover" />}
        <Base.Fallback className={`${look.text} whitespace-nowrap font-medium text-ink`}>
          {initials(name)}
        </Base.Fallback>
      </Base.Root>
      {badge !== undefined && (
        <span
          className={`absolute -right-1 -bottom-1 flex items-center justify-center overflow-hidden border border-resting bg-ground text-ink ${look.badge}`}
        >
          {badge}
        </span>
      )}
    </span>
  );
}

export interface AvatarGroupProps {
  people: readonly { id: string; name: string; src?: string }[];
  /** Avatars before "+3". A single one left over is shown, as it takes the same room. */
  max?: number;
  size?: AvatarSize;
  /** Accessible name of the list ("Reviewers"). */
  label: string;
}

/** Squares in one strip, sharing their hairlines; past `max` the rest is a figure. */
export function AvatarGroup({ people, max = 4, size = 'small', label }: AvatarGroupProps) {
  const shown = people.length <= max + 1 ? people : people.slice(0, max);
  const rest = people
    .slice(shown.length)
    .map((p) => p.name)
    .join(', ');
  return (
    <ul aria-label={label} className="flex pl-px">
      {shown.map((p) => (
        <li key={p.id} className="-ml-px flex">
          <Avatar name={p.name} src={p.src} size={size} />
        </li>
      ))}
      {shown.length < people.length && (
        <li
          title={rest}
          className={`relative -ml-px flex items-center justify-center border border-resting bg-ground px-1 text-secondary ${SIZE[size].more} ${SIZE[size].text}`}
        >
          <span aria-hidden>+{people.length - shown.length}</span>
          <span className="sr-only">{rest}</span>
        </li>
      )}
    </ul>
  );
}
