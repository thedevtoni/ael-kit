'use client';
// Three ways to fold: a quiet caret line inside a block, a full-width row that carries a summary,
// and a strip of labels that opens one group at a time.
import { CaretDownIcon, CaretRightIcon } from '@phosphor-icons/react';
import { type ReactNode, useId, useState } from 'react';
import { CapsLabel } from '../atoms/text.tsx';

/** A caret and a phrase; what it holds opens under a hairline. */
export function Disclosure({
  label,
  defaultOpen = false,
  children,
}: {
  label: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="flex flex-col gap-1.5 pt-0.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="t-label flex items-center gap-1 self-start text-secondary hover:text-ink pointer-coarse:h-10"
      >
        <CaretRightIcon
          size={10}
          aria-hidden
          className={`shrink-0 transition-transform duration-150 motion-reduce:transition-none ${open ? 'rotate-90' : ''}`}
        />
        {label}
      </button>
      {open && (
        <div className="border-resting border-l pl-3 transition-[opacity,translate] duration-150 ease-out starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none">
          {children}
        </div>
      )}
    </div>
  );
}

/** A row that says what it folds: its label, a figure, and the latest of it. */
export function FoldRow({
  label,
  figure,
  summary,
  defaultOpen = false,
  children,
}: {
  label: string;
  figure?: ReactNode;
  summary?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panel = useId();
  return (
    <section aria-label={label} className="flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panel}
        onClick={() => setOpen((o) => !o)}
        className="group -mx-2 flex min-h-9 items-center gap-x-3 px-2 text-left focus-inset hover:bg-panel pointer-coarse:min-h-11"
      >
        <h3 className="t-caps shrink-0 text-secondary">{label}</h3>
        <span className="t-body flex min-w-0 flex-1 flex-wrap items-baseline gap-x-1.5">
          {figure !== undefined && <span className="font-medium text-ink">{figure}</span>}
          {summary !== undefined && (
            <span className="min-w-0 truncate text-secondary">{summary}</span>
          )}
        </span>
        <CaretDownIcon
          size={12}
          aria-hidden
          className={`shrink-0 text-secondary transition-transform duration-200 group-hover:text-ink ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        id={panel}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="min-h-0 overflow-hidden">{open && children}</div>
      </div>
    </section>
  );
}

/** Labels in one row between hairlines, each opening its group below, one at a time. */
export function DisclosureStrip({
  label,
  groups,
}: {
  /** Accessible name of the strip. */
  label: string;
  groups: readonly { id: string; label: string; content: ReactNode }[];
}) {
  const [open, setOpen] = useState<string>();
  if (groups.length === 0) return null;
  const shown = groups.find((g) => g.id === open);
  return (
    <section aria-label={label} className="mt-4 flex flex-col gap-3 border-resting border-y py-2">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        {groups.map((g) => (
          <button
            key={g.id}
            type="button"
            aria-expanded={open === g.id}
            onClick={() => setOpen((o) => (o === g.id ? undefined : g.id))}
            className={`flex items-center gap-1.5 focus-inset pointer-coarse:h-10 ${open === g.id ? 'text-ink' : 'text-secondary hover:text-ink'}`}
          >
            <CapsLabel>{g.label}</CapsLabel>
            {open === g.id ? (
              <CaretDownIcon size={10} aria-hidden className="shrink-0" />
            ) : (
              <CaretRightIcon size={10} aria-hidden className="shrink-0" />
            )}
          </button>
        ))}
      </div>
      {shown !== undefined && <div className="pb-2">{shown.content}</div>}
    </section>
  );
}
