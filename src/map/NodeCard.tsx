'use client';
import { ArrowRightIcon, ProhibitIcon } from '@phosphor-icons/react';
import type { ComponentPropsWithRef, CSSProperties, ReactNode } from 'react';
import { KindIcon } from '../atoms/KindIcon.tsx';
import { type EntityKind, kindLabel, type Layer, layerOf } from '../atoms/kinds.ts';
import { useLinkComponent } from '../atoms/link.tsx';
import { TONE } from '../atoms/tone.ts';

const SPOT_FILL = {
  root: 'bg-invert text-on-invert',
  kept: 'bg-yellow text-bar',
  related: 'bg-ground text-secondary',
} as const;

/**
 * An entity on a canvas: a 1.5px frame in its facet's colour, the kind over the title. The caller
 * places it (`style`: left, top, width, height). AEL sizes a card from its text: 43px of chrome
 * plus the text's width, capped at 136px, and 13px plus 18px a line; a longer title takes two
 * `lines`.
 */
export function NodeCard({
  kind,
  title,
  lines = [title],
  showKind = true,
  mono = false,
  owner,
  href,
  selected = false,
  faded = false,
  external = false,
  forbidden = false,
  hasFindings = false,
  spot,
  step,
  facts,
  corner,
  controls,
  onSelect,
  className = '',
  ...rest
}: Omit<ComponentPropsWithRef<'div'>, 'title' | 'onSelect'> & {
  kind: EntityKind;
  title: string;
  /** The title as broken into lines (two at most). */
  lines?: readonly string[];
  /** The kind over the title. AEL leaves it out on a map whose cards are all of one kind. */
  showKind?: boolean;
  mono?: boolean;
  /** What it belongs to, after the kind. */
  owner?: string;
  href?: string;
  /** An accent outline 3px off the frame. */
  selected?: boolean;
  /** Outside the current focus. */
  faded?: boolean;
  /** Stands for something outside this map: dashed. */
  external?: boolean;
  /** Across a forbidden boundary from what is in focus. */
  forbidden?: boolean;
  /** A hazard edge down its left. */
  hasFindings?: boolean;
  /** Its part in a spotlight. */
  spot?: keyof typeof SPOT_FILL;
  /** Its number in a sequence, tagged on its corner. */
  step?: number | string;
  /** A closed container's line: what it holds, how much it uses and forbids. */
  facts?: { text: string; uses?: number; forbids?: number };
  /** Small glyphs tagged on its top edge. */
  corner?: ReactNode;
  /** Icon buttons at its right edge; see `NodeCardButton`. */
  controls?: ReactNode;
  onSelect?: () => void;
}) {
  const Link = useLinkComponent();
  const { border: hue, text } = TONE[layerOf(kind)];
  const inverse = spot === 'root' || spot === 'kept';
  const border = forbidden
    ? 'border-dashed border-forbid'
    : external
      ? 'border-dashed border-rail'
      : spot === 'related'
        ? `border-dashed ${hue}`
        : hue;
  const fill =
    spot !== undefined
      ? SPOT_FILL[spot]
      : forbidden
        ? 'bg-forbid-tint text-ink'
        : external
          ? 'bg-ground text-secondary'
          : 'bg-ground text-ink';
  const iconTone = spot === 'root' ? 'text-on-invert' : spot === 'kept' ? 'text-bar' : '';
  const quiet = inverse ? '' : 'text-secondary';
  const face = (
    <>
      <KindIcon kind={kind} className={`shrink-0 mt-0.5 ${iconTone}`} />
      <span className="flex min-w-0 flex-1 flex-col">
        {(showKind || owner !== undefined) && (
          <span className="t-note truncate leading-[18px]">
            {showKind && <span className={inverse ? quiet : text}>{kindLabel(kind)}</span>}
            {showKind && owner !== undefined && <span className={quiet}> / </span>}
            {owner !== undefined && <span className={quiet}>{owner}</span>}
          </span>
        )}
        {lines.map((line) => (
          <span
            key={line}
            className={`truncate leading-[18px] ${mono ? 't-mono' : 't-strong'}`}
          >
            {line}
          </span>
        ))}
        {facts !== undefined && (
          <span
            className={`t-mono flex items-center gap-2.5 whitespace-nowrap leading-4 ${quiet}`}
          >
            <span>{facts.text}</span>
            {(facts.uses ?? 0) > 0 && (
              <span className="flex items-center gap-[3px]">
                <ArrowRightIcon size={12} aria-hidden />
                {facts.uses}
              </span>
            )}
            {(facts.forbids ?? 0) > 0 && (
              <span className={`flex items-center gap-[3px] ${inverse ? '' : 'text-forbid'}`}>
                <ProhibitIcon size={12} aria-hidden />
                {facts.forbids}
              </span>
            )}
          </span>
        )}
      </span>
    </>
  );
  const target = {
    onClick: onSelect,
    title,
    'aria-current': selected ? ('true' as const) : undefined,
    className:
      'flex min-w-0 flex-1 outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent items-start gap-1.5 px-2.5 py-[3.5px]',
  };
  return (
    <div
      {...rest}
      className={`relative flex items-stretch border-[1.5px] ${border} ${fill} ${faded ? 'opacity-20' : ''} ${selected ? 'outline-[1.5px] outline-accent outline-offset-[3px]' : ''} ${className}`}
    >
      {forbidden && (
        <span
          aria-hidden
          className="pointer-events-none absolute -top-2 -right-2 z-10 flex size-[18px] items-center justify-center border border-forbid bg-forbid-tint text-forbid"
        >
          <ProhibitIcon size={11} weight="bold" aria-hidden />
        </span>
      )}
      {hasFindings && (
        <span aria-hidden className="hazard pointer-events-none absolute inset-y-0 left-0 w-1" />
      )}
      {step !== undefined && (
        <span
          aria-hidden
          className="t-note pointer-events-none absolute -top-2.5 -left-2 z-10 bg-invert px-1 font-medium text-on-invert"
        >
          {step}
        </span>
      )}
      {corner !== undefined && !forbidden && (
        <span className="pointer-events-none absolute -top-2 z-10 flex h-4 items-center px-0.5 text-ink right-2 bg-ground">
          {corner}
        </span>
      )}
      {href !== undefined ? (
        <Link href={href} draggable={false} {...target}>
          {face}
        </Link>
      ) : (
        <button type="button" {...target} className={`${target.className} text-left`}>
          {face}
        </button>
      )}
      {controls}
    </div>
  );
}

/** A control at a card's right edge, ruled off in the card's facet colour. */
export function NodeCardButton({
  kind,
  label,
  framed = false,
  className = '',
  ...rest
}: Omit<ComponentPropsWithRef<'button'>, 'aria-label' | 'title'> & {
  /** The card's kind. */
  kind: EntityKind;
  label: string;
  /** On a `NodeFrame`'s edge: without the rule. */
  framed?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`touch-hit flex w-7 shrink-0 items-center justify-center ${framed ? '' : `border-l-[1.5px] ${TONE[layerOf(kind)].border}`} hover:bg-selection focus-visible:outline-2 focus-visible:outline-accent ${className}`}
      {...rest}
    />
  );
}
const PLATE: Record<Layer, string> = {
  intent: '--ael-plate-intent',
  architecture: '--ael-plate-architecture',
  behavior: '--ael-plate-behavior',
  reasoning: '--ael-plate-reasoning',
};

/**
 * An open container: a hairline frame in its facet's colour, a recessed plate inside it, and its
 * title and controls notched into the top edge. The caller places it like a card, and draws the
 * cards it holds after it; they start 40px below its top. Nested frames alternate plate and ground.
 */
export function NodeFrame({
  kind,
  title,
  depth = 0,
  selected = false,
  faded = false,
  controls,
  onSelect,
  className = '',
  style,
}: {
  kind: EntityKind;
  title: string;
  /** How many frames it lies in. */
  depth?: number;
  selected?: boolean;
  faded?: boolean;
  /** `NodeCardButton`s, with `framed`. */
  controls?: ReactNode;
  onSelect?: () => void;
  className?: string;
  style?: CSSProperties;
}) {
  const layer = layerOf(kind);
  const body = depth % 2 === 0 ? PLATE[layer] : '--ael-ground';
  const outer = depth % 2 === 0 ? '--ael-ground' : PLATE[layer];
  const below = faded
    ? `color-mix(in oklab, var(${body}) 35%, var(${outer}))`
    : `var(${body})`;
  const notch = `bg-(image:--notch) text-ink ${faded ? '*:opacity-20' : ''}`;
  const notched = {
    '--notch': `linear-gradient(var(${outer}) 50%, ${below} 50%)`,
  } as CSSProperties;
  return (
    <div className={`relative ${className}`} style={{ ...style, ...notched }}>
      <div
        aria-hidden
        className={`pointer-events-none absolute border ${TONE[layer].border} ${faded ? 'opacity-35' : ''}`}
        style={{ inset: '16px 0 0', backgroundColor: `var(${body})` }}
      />
      {selected && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 outline-[1.5px] outline-accent outline-offset-[3px]"
        />
      )}
      <div className="relative flex h-8 items-stretch">
        <button
          type="button"
          title={title}
          aria-current={selected ? 'true' : undefined}
          onClick={onSelect}
          className="flex min-w-0 flex-1 outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent items-center pl-2"
        >
          <span className={`flex h-5 min-w-0 items-center gap-1.5 px-1.5 ${notch}`}>
            <KindIcon kind={kind} className="shrink-0" />
            <span className="t-strong truncate leading-[18px]">{title}</span>
          </span>
        </button>
        {controls !== undefined && (
          <span className={`mr-2 flex h-5 self-center ${notch}`}>{controls}</span>
        )}
      </div>
    </div>
  );
}
