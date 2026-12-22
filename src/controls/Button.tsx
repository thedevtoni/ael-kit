'use client';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { useLinkComponent } from '../atoms/link.tsx';

const PRESS = 'transition-transform duration-100 ease-out active:scale-[0.97]';

const VARIANT = {
  /** Outlined: a panel's action ("Read in document"). */
  outline: `t-label inline-flex items-center border border-resting px-2 py-0.5 text-ink hover:bg-selection ${PRESS} focus-visible:outline-2 focus-visible:outline-accent pointer-coarse:h-9 pointer-coarse:px-2.5`,
  /** Outlined on the raised surface, 24 high, small type: an action inside a pane header. */
  raised: `t-note inline-flex h-6 items-center gap-1 border border-resting bg-raised px-1.5 text-ink ${PRESS} hover:bg-selection`,
  /** Bare text: a toolbar's action ("Copy link"). */
  quiet: `t-label inline-flex h-[22px] items-center px-1.5 text-secondary focus-inset hover:text-ink ${PRESS} pointer-coarse:h-9 pointer-coarse:px-2.5`,
  /** Underlined text: "Show all". */
  text: 't-label self-start text-secondary underline decoration-resting underline-offset-[3px] focus-inset hover:text-ink',
  /** Derived, not in AEL: the pressed switch's fill as the one filled action of a form. */
  primary: `t-label inline-flex items-center border border-invert bg-invert px-2 py-0.5 text-on-invert ${PRESS} focus-visible:outline-2 focus-visible:outline-accent pointer-coarse:h-9 pointer-coarse:px-2.5`,
} as const;

export type ButtonVariant = keyof typeof VARIANT;

const DISABLED = 'disabled:pointer-events-none disabled:text-tertiary';
const DISABLED_PRIMARY =
  'disabled:pointer-events-none disabled:border-resting disabled:bg-transparent disabled:text-tertiary';

const classOf = (variant: ButtonVariant, className: string) =>
  `${VARIANT[variant]} ${variant === 'primary' ? DISABLED_PRIMARY : DISABLED} ${className}`;

export function Button({
  variant = 'outline',
  className = '',
  type = 'button',
  ...rest
}: ComponentPropsWithRef<'button'> & { variant?: ButtonVariant }) {
  return <button type={type} className={classOf(variant, className)} {...rest} />;
}

/** The same looks on a link, drawn by the app's link component. */
export function ButtonLink({
  variant = 'outline',
  className = '',
  ...rest
}: ComponentPropsWithRef<'a'> & { variant?: ButtonVariant }) {
  const Link = useLinkComponent();
  return <Link className={classOf(variant, className)} {...rest} />;
}

/** A text link in running UI, underlined in the accent. */
export function TextLink({ className = '', ...rest }: ComponentPropsWithRef<'a'>) {
  const Link = useLinkComponent();
  return (
    <Link
      className={`t-label underline decoration-accent decoration-[1.5px] underline-offset-[3px] ${className}`}
      {...rest}
    />
  );
}

const ICON_SIZE = {
  /** 24 square, for a 14px icon in a pane header. */
  small: `touch-hit flex size-6 items-center justify-center text-secondary ${PRESS} hover:text-ink`,
  /** 40 square, for an 18px icon that closes a drawer or a panel. */
  large: 'flex size-10 items-center justify-center text-secondary focus-inset hover:text-ink',
} as const;

/** An icon that acts. `label` is its accessible name and its tooltip. */
export function IconButton({
  label,
  size = 'small',
  className = '',
  children,
  ...rest
}: Omit<ComponentPropsWithRef<'button'>, 'aria-label' | 'title'> & {
  label: string;
  size?: keyof typeof ICON_SIZE;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`${ICON_SIZE[size]} disabled:pointer-events-none disabled:text-tertiary ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
