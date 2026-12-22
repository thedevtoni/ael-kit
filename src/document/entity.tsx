'use client';
// An entity as a document sets it: the head of its own page, and a passage among others.
import type { ReactNode } from 'react';
import { KindIcon } from '../atoms/KindIcon.tsx';
import { type EntityKind, kindLabel, layerOf } from '../atoms/kinds.ts';
import { Breakable } from '../atoms/Path.tsx';
import { Prose } from '../atoms/Prose.tsx';
import { CapsLabel } from '../atoms/text.tsx';
import { TONE } from '../atoms/tone.ts';

/** Breadcrumb, icon and serif title, id, then the statement at reading size. */
export function EntityTitle({
  kind,
  title,
  mono = false,
  id,
  statement,
}: {
  kind: EntityKind;
  title: string;
  mono?: boolean;
  id?: string;
  /** Backticks set mono. */
  statement?: string;
}) {
  return (
    <header className="flex flex-col">
      <CapsLabel>
        {layerOf(kind)} › {`${kind}s`}
      </CapsLabel>
      <h1 className="mt-1.5 flex items-center gap-2.5">
        <KindIcon kind={kind} size={22} />
        <span className={mono ? 'font-medium font-mono text-[22px] leading-[32px]' : 't-title'}>
          {title}
        </span>
      </h1>
      {id !== undefined && (
        <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
          <span className="t-mono-s">{id}</span>
        </p>
      )}
      {statement !== undefined && (
        <p className="mt-3 max-w-[640px]">
          <Prose text={statement} className="t-lead" />
        </p>
      )}
    </header>
  );
}

const TITLE = 'font-serif text-[16px] leading-[22px] font-medium tracking-[-0.01em]';
const TITLE_MONO = 'font-mono text-[14px] leading-[22px] font-medium';

/**
 * One entity as a passage: its title is the button that selects it, and its hit area stretches
 * over the passage; anything interactive in `children` sits above that area. The icon hangs in the
 * gutter, so leave 34px left of the column. Wrap a run of passages in
 * `<Glide fill="bg-panel" className="flex flex-col gap-5">` and a `reading` scope.
 */
export function Passage({
  id,
  kind,
  title,
  mono = false,
  selected = false,
  showKind = false,
  onOpen,
  children,
}: {
  /** Element id, for jumps. */
  id?: string;
  kind: EntityKind;
  title: string;
  mono?: boolean;
  selected?: boolean;
  /** Name the kind above the title, where the section does not. */
  showKind?: boolean;
  onOpen?: () => void;
  children?: ReactNode;
}) {
  return (
    <article
      id={id}
      data-glide-item
      className={`@container relative scroll-mt-[calc(var(--page-top)+92px)] scroll-mb-6 -my-1.5 -mr-3 -ml-[34px] py-1.5 pr-3 pl-[34px] ${selected ? 'bg-selection' : ''}`}
    >
      <div className="@container">
        <div className="flex min-w-0 flex-col gap-1">
          {showKind && (
            <span className={`t-note leading-none ${TONE[layerOf(kind)].text}`}>
              {kindLabel(kind)}
            </span>
          )}
          <div className="relative">
            <span className="absolute top-0 right-full mr-2 flex items-center h-[22px]">
              <KindIcon kind={kind} size={14} />
            </span>
            <button
              type="button"
              onClick={onOpen}
              aria-current={selected ? 'true' : undefined}
              className={`cursor-pointer text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent focus-visible:after:outline-offset-2 ${mono ? TITLE_MONO : TITLE}`}
            >
              <span className="box-decoration-clone">
                <Breakable text={title} />
              </span>
            </button>
          </div>
          {children !== undefined && (
            <div className="relative z-[1] flex flex-col gap-1.5">{children}</div>
          )}
        </div>
      </div>
    </article>
  );
}
