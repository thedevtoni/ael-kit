'use client';
// A reference to a thing with a page of its own: its icon, then its title underlined in its
// facet's colour, with an optional preview on hover or focus.
import { PreviewCard } from '@base-ui/react/preview-card';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { useCoarse } from '../theme/media.ts';
import { KindIcon } from './KindIcon.tsx';
import { type EntityKind, kindLabel, layerLabel, layerOf } from './kinds.ts';
import { useLinkComponent } from './link.tsx';
import { Breakable } from './Path.tsx';
import { PAIR, PAIR_LABEL, PAIRS } from './pair.ts';
import { TONE } from './tone.ts';

const PEEK_DELAY_MS = 250;

type AnchorProps = Omit<ComponentPropsWithRef<'a'>, 'title' | 'className' | 'children' | 'href'>;

export interface EntityRefProps extends AnchorProps {
  kind: EntityKind;
  title: string;
  /** Where it goes. Without one the reference only previews: it is a disabled link. */
  href?: string;
  /** The title is an identifier: set in mono. */
  mono?: boolean;
  /** `forbid`: a target across a forbidden boundary, its icon and underline in the forbid red. */
  tone?: 'forbid';
  /** Fit the enclosing box: a title too long for it truncates. */
  fit?: boolean;
  /** Content of the hover/focus preview card (never shown on a touch screen); see `Peek`. */
  peek?: ReactNode;
}

export function EntityRef({ peek, ...props }: EntityRefProps) {
  // A touch has no hover: the peek would open on the tap's focus and sit over what it selected.
  const coarse = useCoarse();
  const trigger = <RefLink {...props} />;
  if (peek === undefined || coarse) return trigger;
  return <HoverCard trigger={trigger}>{peek}</HoverCard>;
}

/** The preview card on its own: `trigger` must accept a ref and spread the props it is given. */
export function HoverCard({
  trigger,
  children,
}: {
  trigger: React.ReactElement<Record<string, unknown>>;
  children: ReactNode;
}) {
  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger delay={PEEK_DELAY_MS} render={trigger} />
      <PreviewCard.Portal>
        <PreviewCard.Positioner
          side="bottom"
          align="start"
          sideOffset={6}
          collisionPadding={8}
          className="z-50"
        >
          <PreviewCard.Popup className="surface-popup motion-popup w-[320px] p-3">
            {children}
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  );
}

/** Receives the PreviewCard trigger's props (ref, hover/focus handlers) and spreads them. */
function RefLink({ kind, title, href, mono = false, tone, fit = false, ...rest }: EntityRefProps) {
  const Link = useLinkComponent();
  const label = (
    <>
      <KindIcon kind={kind} className={tone === 'forbid' ? 'text-forbid' : undefined} />
      <span
        className={`${mono ? 't-mono' : 't-strong'} underline decoration-[1.5px] underline-offset-[3px] ${tone === 'forbid' ? 'decoration-forbid' : TONE[layerOf(kind)].decoration} ${fit ? 'min-w-0 truncate' : ''}`}
      >
        {fit ? title : <Breakable text={title} />}
      </span>
    </>
  );
  const shared = {
    title: `${kindLabel(kind)} (${layerLabel(layerOf(kind))}) — ${title}`,
    className: `inline-flex items-center gap-[5px] text-ink align-bottom ${fit ? 'min-w-0 max-w-full' : ''}`,
  };
  if (href === undefined) {
    return (
      <a {...rest} role="link" tabIndex={0} aria-disabled="true" {...shared}>
        {label}
      </a>
    );
  }
  return (
    <Link {...rest} href={href} {...shared}>
      {label}
    </Link>
  );
}

export interface PeekFact {
  field: string;
  value: ReactNode;
  mono?: boolean;
}

/** What a preview card says about an entity: kind, title, id, statement, then up to a few facts. */
export function Peek({
  kind,
  title,
  mono = false,
  id,
  statement,
  facts = [],
}: {
  kind: EntityKind;
  title: string;
  mono?: boolean;
  id?: string;
  statement?: string;
  facts?: readonly PeekFact[];
}) {
  return (
    <div className={`${PAIRS} flex flex-col gap-1.5`}>
      <EntityHeader kind={kind} title={title} mono={mono} id={id} />
      {statement !== undefined && <p className="t-body line-clamp-3">{statement}</p>}
      {facts.map((f) => (
        <div key={f.field} className={PAIR}>
          <span className={`t-label ${PAIR_LABEL}`}>{f.field}</span>
          <span className={f.mono ? 't-mono' : 't-body'}>{f.value}</span>
        </div>
      ))}
    </div>
  );
}

/** Icon, kind over title over id: the head of a peek or a side panel's summary. */
export function EntityHeader({
  kind,
  title,
  mono = false,
  id,
  action,
}: {
  kind: EntityKind;
  title: string;
  mono?: boolean;
  id?: string;
  /** At the end of the row (a close button). */
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start gap-2">
      <KindIcon kind={kind} size={18} className="mt-[14px] shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={`t-note leading-none ${TONE[layerOf(kind)].text}`}>{kindLabel(kind)}</span>
        <span className={mono ? 't-mono' : 't-strong'}>{title}</span>
        {id !== undefined && <span className="t-mono-s text-tertiary">{id}</span>}
      </div>
      {action}
    </div>
  );
}
