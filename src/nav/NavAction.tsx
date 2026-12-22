'use client';
// One place to go: a link when it has an address, a button when it only acts.
import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { useLinkComponent } from '../atoms/link.tsx';

export interface NavTarget {
  id: string;
  label: string;
  /** With an address it is a link; without one, a button. */
  href?: string;
  onSelect?: () => void;
}

export function NavAction({
  href,
  onAct,
  onClick,
  ...rest
}: ComponentPropsWithRef<'a'> & { onAct?: () => void }) {
  const Link = useLinkComponent();
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    onAct?.();
  };
  if (href !== undefined) return <Link href={href} onClick={click} {...rest} />;
  const button = { ...rest, onClick: click } as unknown as ComponentPropsWithRef<'button'>;
  return <button type="button" {...button} />;
}
