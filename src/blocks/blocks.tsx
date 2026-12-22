import type { ReactNode } from 'react';
import { Prose } from '../atoms/Prose.tsx';
import { Disclosure } from '../controls/Disclosure.tsx';

/** A block with its rule down its left: the system's card. `children` sit 6 apart. */
export function RuledBlock({ children }: { children: ReactNode }) {
  return <article className="flex flex-col gap-1.5 border-rail border-l pl-4">{children}</article>;
}

/** Nested in a `RuledBlock`: a quiet label over what it says, under a lighter rule. */
export function RuledNote({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-resting border-l pl-3">
      <span className="t-label text-secondary">{label}</span>
      {children}
    </div>
  );
}

/** Rejected alternatives: the name struck in mono, the reason under it. */
export function RejectedList({ rejected }: { rejected: Record<string, string> }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {Object.entries(rejected).map(([name, reason]) => (
        <li key={name} className="flex flex-col">
          <span className="t-mono text-secondary line-through">{name}</span>
          <Prose text={reason} />
        </li>
      ))}
    </ul>
  );
}

/**
 * A decision as one block: what was chosen and why, what it rests on, and the alternatives it
 * rejected, folded inside it until asked for.
 */
export function DecisionCard({
  heading,
  statement,
  rationale,
  assumes,
  rejected = {},
}: {
  /** An `EntityRef`, or any title. */
  heading: ReactNode;
  statement: string;
  rationale: string;
  /** References in a row. */
  assumes?: ReactNode;
  rejected?: Record<string, string>;
}) {
  const count = Object.keys(rejected).length;
  return (
    <RuledBlock>
      {heading}
      <Prose text={statement} />
      <Prose text={rationale} className="t-body text-secondary" />
      {assumes !== undefined && (
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="t-label text-secondary">Assumes</span>
          <span className="flex flex-wrap gap-x-3 gap-y-1">{assumes}</span>
        </p>
      )}
      {count > 0 && (
        <Disclosure label={count === 1 ? '1 rejected alternative' : `${count} rejected alternatives`}>
          <RejectedList rejected={rejected} />
        </Disclosure>
      )}
    </RuledBlock>
  );
}

/** A 1.5px ink outline around something in force right now: the one box in a document. */
export function Envelope({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5 p-3 outline-[1.5px] -outline-offset-[1.5px] outline-solid outline-ink">
      <h3 className="t-strong">{title}</h3>
      {children}
    </section>
  );
}
