'use client';
// Who is signed in, and what they can do about it: in a top bar as the avatar alone, in a
// sidebar's foot with the name.
import { CaretDownIcon } from '@phosphor-icons/react';
import { Avatar } from '../atoms/Avatar.tsx';
import type { MenuItem } from '../derived/popups.tsx';
import { NavMenu } from './NavMenu.tsx';

export interface UserMenuProps {
  name: string;
  /** Under the name in the menu: an email, a role. */
  note?: string;
  /** The picture's address. */
  src?: string;
  items: readonly MenuItem[];
  /** The name next to the avatar. */
  showName?: boolean;
  align?: 'start' | 'end';
  /** Leads the trigger's accessible name. */
  label?: string;
}

export function UserMenu({
  name,
  note,
  src,
  items,
  showName = false,
  align = 'end',
  label = 'Account',
}: UserMenuProps) {
  return (
    <NavMenu
      align={align}
      items={items}
      heading={
        <span className="flex items-center gap-2.5">
          <Avatar name={name} src={src} decorative />
          <span className="flex min-w-0 flex-col">
            <span className="t-strong truncate" title={name}>
              {name}
            </span>
            {note !== undefined && (
              <span className="t-note truncate" title={note}>
                {note}
              </span>
            )}
          </span>
        </span>
      }
      trigger={
        <button
          type="button"
          aria-label={`${label}: ${name}`}
          title={name}
          className={`group flex h-7 min-w-0 max-w-full items-center gap-2 text-ink pointer-coarse:h-10 ${showName ? '' : 'touch-hit shrink-0'}`}
        >
          <Avatar name={name} src={src} size="small" decorative />
          {showName && (
            <>
              <span className="t-body truncate">{name}</span>
              <CaretDownIcon
                size={10}
                aria-hidden
                className="shrink-0 text-secondary group-hover:text-ink"
              />
            </>
          )}
        </button>
      }
    />
  );
}
