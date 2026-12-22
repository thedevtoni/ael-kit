'use client';
// A history down a hairline rail, newest first, one line per entry. The events double as filters,
// and an entry opens in place to its body, id, author and files.
import { Toggle } from '@base-ui/react/toggle';
import { useState } from 'react';

export type TimelineEvent = 'introduced' | 'renamed' | 'amended' | 'referenced';

export interface TimelineEntry {
  id: string;
  /** `YYYY-MM-DD`, or an ISO date-time; only the day is shown. */
  date: string;
  event: TimelineEvent;
  subject: string;
  body?: string;
  author?: string;
  /** The id as printed (a short hash). Default: `id`. */
  shortId?: string;
  files?: readonly string[];
  /** An earlier name, shown as `as <name>`. */
  formerly?: string;
}

const EVENTS: readonly TimelineEvent[] = ['introduced', 'renamed', 'amended', 'referenced'];

/** Entries listed before "Show all". */
const SHOWN = 8;
/** Files listed in an opened entry before the count of the rest. */
const FILES_SHOWN = 6;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * `Dec 6` from `2026-12-06`, with the year only when it is not `thisYear`. Read from the string,
 * so it never shifts with the reader's zone or locale.
 */
export function shortDate(date: string, thisYear: number): string {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number);
  if (y === undefined || m === undefined || d === undefined) return date;
  const md = `${MONTHS[m - 1] ?? m} ${d}`;
  return y === thisYear ? md : `${md}, ${y}`;
}

/** The event's mark: introduced a filled square, renamed a diamond, amended a bar, referenced a ring. */
function EventMark({ event }: { event: TimelineEvent }) {
  const size = 7;
  const h = size / 2;
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="shrink-0"
    >
      {event === 'introduced' && <rect width={size} height={size} className="fill-ink" />}
      {event === 'renamed' && (
        <polygon
          points={`${h},0.75 ${size - 0.75},${h} ${h},${size - 0.75} 0.75,${h}`}
          className="fill-none stroke-ink"
          strokeWidth={1.25}
        />
      )}
      {event === 'amended' && (
        <rect x={0} y={size * 0.25} width={size} height={size * 0.5} className="fill-secondary" />
      )}
      {event === 'referenced' && (
        <rect
          x={0.75}
          y={0.75}
          width={size - 1.5}
          height={size - 1.5}
          className="fill-none stroke-tertiary"
          strokeWidth={1.25}
        />
      )}
    </svg>
  );
}

export function Timeline({
  entries,
  thisYear = new Date().getFullYear(),
}: {
  entries: readonly TimelineEntry[];
  /** Dates in this year leave the year out. */
  thisYear?: number;
}) {
  const rows = entries.toSorted((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const events = EVENTS.filter((e) => rows.some((r) => r.event === e));
  const [hidden, setHidden] = useState<ReadonlySet<TimelineEvent>>(new Set());
  const [all, setAll] = useState(false);
  const [opened, setOpened] = useState<string>();
  const kept = rows.filter((r) => !hidden.has(r.event));
  const shown = all ? kept : kept.slice(0, SHOWN);
  return (
    <div className="flex flex-col gap-2 pt-2 pb-1">
      {events.length > 1 && (
        <div role="group" aria-label="Events" className="flex flex-wrap items-center gap-1">
          {events.map((event) => (
            <Toggle
              key={event}
              pressed={!hidden.has(event)}
              onPressedChange={(on) =>
                setHidden((h) => {
                  const next = new Set(h);
                  if (on) next.delete(event);
                  else next.add(event);
                  return next;
                })
              }
              className="t-label inline-flex h-6 items-center gap-1.5 border border-transparent px-1.5 text-tertiary focus-inset hover:text-ink data-pressed:border-resting data-pressed:text-ink pointer-coarse:h-9"
            >
              <EventMark event={event} />
              {event}
            </Toggle>
          ))}
        </div>
      )}
      <ol className="relative flex flex-col">
        <span aria-hidden className="absolute top-2 bottom-2 left-[3px] w-px bg-resting" />
        {shown.map((r) => (
          <Entry
            key={r.id}
            row={r}
            thisYear={thisYear}
            open={opened === r.id}
            onToggle={() => setOpened((o) => (o === r.id ? undefined : r.id))}
          />
        ))}
      </ol>
      {kept.length > SHOWN && (
        <button
          type="button"
          onClick={() => setAll((a) => !a)}
          className="t-label self-start pl-5 text-secondary underline decoration-resting underline-offset-[3px] focus-inset hover:text-ink"
        >
          {all ? 'Show fewer' : `Show all ${kept.length}`}
        </button>
      )}
    </div>
  );
}

function Entry({
  row,
  thisYear,
  open,
  onToggle,
}: {
  row: TimelineEntry;
  thisYear: number;
  open: boolean;
  onToggle: () => void;
}) {
  const { formerly, files = [] } = row;
  const date = row.date.slice(0, 10);
  return (
    <li className="relative">
      <span aria-hidden className="absolute top-[9px] left-0 flex bg-ground">
        <EventMark event={row.event} />
      </span>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="group flex w-full min-w-0 items-baseline gap-3 py-1 pr-1 pl-5 text-left focus-inset hover:bg-panel pointer-coarse:py-2"
      >
        <time dateTime={row.date} className="t-mono-s w-[68px] shrink-0 text-tertiary">
          {shortDate(date, thisYear)}
        </time>
        <span
          className={`t-body min-w-0 flex-1 ${open ? 'text-ink' : 'truncate text-ink group-hover:text-ink'}`}
        >
          {row.subject}
        </span>
        <span className="t-label shrink-0 text-tertiary max-sm:hidden">{row.event}</span>
      </button>
      {open && (
        <div className="flex flex-col gap-1.5 pt-0.5 pb-2 pl-5 sm:pl-[100px]">
          {row.body !== undefined && row.body.trim() !== '' && (
            <p className="t-body whitespace-pre-line text-secondary">{row.body.trim()}</p>
          )}
          <p className="t-mono-s flex flex-wrap gap-x-2 text-secondary">
            <span className="text-ink">{row.shortId ?? row.id}</span>
            {row.author !== undefined && <span>{row.author}</span>}
            <span>{date}</span>
            <span className="sm:hidden">{row.event}</span>
            {formerly !== undefined && <span>as {formerly}</span>}
          </p>
          {files.length > 0 && (
            <ul className="flex flex-col">
              {files.slice(0, FILES_SHOWN).map((f) => (
                <li key={f} className="t-mono-s break-all text-tertiary">
                  {f}
                </li>
              ))}
              {files.length > FILES_SHOWN && (
                <li className="t-mono-s text-tertiary">+{files.length - FILES_SHOWN} more</li>
              )}
            </ul>
          )}
        </div>
      )}
    </li>
  );
}
