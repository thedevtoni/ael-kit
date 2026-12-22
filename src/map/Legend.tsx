import type { ReactNode } from 'react';
import type { Layer } from '../atoms/kinds.ts';
import { LayerSwatch } from '../atoms/LayerSwatch.tsx';
import { EdgeLine, REL_LABEL, type Relation } from './EdgeLine.tsx';

/** A key: marks beside the words for them, wrapping. */
export function Legend({ label = 'Key', children }: { label?: string; children: ReactNode }) {
  return (
    <ul aria-label={label} className="flex flex-wrap items-center gap-x-4 gap-y-1">
      {children}
    </ul>
  );
}

export function LegendItem({
  label,
  tone,
  children,
}: {
  label: string;
  tone?: 'forbid';
  /** The mark, as the view draws it. */
  children: ReactNode;
}) {
  return (
    <li className="flex items-center gap-1.5">
      {children}
      <span className={`t-label ${tone === 'forbid' ? 'text-forbid' : 'text-secondary'}`}>
        {label}
      </span>
    </li>
  );
}

/** A relation's line and its name. */
export function RelationLegendItem({ relation }: { relation: Relation }) {
  const forbid = relation === 'forbids';
  return (
    <LegendItem label={REL_LABEL[relation]} tone={forbid ? 'forbid' : undefined}>
      <svg aria-hidden width={32} height={12} className="overflow-visible">
        <EdgeLine
          points={[
            { x: 1, y: 6 },
            { x: 31, y: 6 },
          ]}
          rel={relation}
          paint={forbid ? 'forbid' : 'rail'}
        />
      </svg>
    </LegendItem>
  );
}

/** The strip at a pane's foot that names its colours. */
export function ColorKey({
  label = 'Color key',
  items,
}: {
  label?: string;
  items: readonly { label: string; layer: Layer | 'forbid' }[];
}) {
  return (
    <section
      aria-label={label}
      className="flex shrink-0 flex-wrap items-center gap-x-3.5 gap-y-1 border-resting border-t bg-panel px-3 py-1.5"
    >
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          <LayerSwatch layer={item.layer} />
          <span className="t-note text-secondary">{item.label}</span>
        </span>
      ))}
    </section>
  );
}
