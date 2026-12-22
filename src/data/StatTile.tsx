// A figure with its name, and a row of them with hairlines between.
import type { ReactNode } from 'react';
import { Arrow } from './Arrow.tsx';

const plain = (x: number) => x.toLocaleString('en-US');

/** An arrow and a sign: which way it went, not whether that is good. */
function Change({ value, format }: { value: number; format: (size: number) => string }) {
  return (
    <span className="t-label inline-flex items-center gap-1 whitespace-nowrap text-ink tabular-nums">
      {value !== 0 && <Arrow to={value > 0 ? 'up' : 'down'} />}
      {value > 0 ? '+' : value < 0 ? '−' : ''}
      {format(Math.abs(value))}
    </span>
  );
}

export function StatTile({
  label,
  value,
  change,
  formatChange = plain,
  note,
  chart,
}: {
  label: string;
  value: ReactNode;
  /** Since the last period; its sign draws the arrow. */
  change?: number;
  /** Writes the change's size; the sign is already there. */
  formatChange?: (size: number) => string;
  note?: string;
  /** A small chart, as wide as the tile. */
  chart?: ReactNode;
}) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 flex-col px-3 py-2.5">
      <span className="t-label truncate">{label}</span>
      <span className="flex flex-wrap items-baseline gap-x-2">
        <span className="t-title min-w-0 tabular-nums wrap-anywhere">{value}</span>
        {change !== undefined && <Change value={change} format={formatChange} />}
      </span>
      {note !== undefined && <span className="t-note">{note}</span>}
      {chart !== undefined && <div className="mt-auto pt-2">{chart}</div>}
    </div>
  );
}

/** Tiles side by side in one hairline frame, wrapping when they get narrower than `minWidth`. */
export function StatRow({ minWidth = 150, children }: { minWidth?: number; children: ReactNode }) {
  return (
    <div className="overflow-hidden border border-resting">
      {/* Each tile draws its right and bottom hairline; the outermost ones fall under the frame. */}
      <div
        className="-mr-px -mb-px grid *:border-resting *:border-r *:border-b"
        style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(${minWidth}px, 100%), 1fr))` }}
      >
        {children}
      </div>
    </div>
  );
}
