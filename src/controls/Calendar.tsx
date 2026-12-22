'use client';
// A month at a time, as a grid with one tab stop: arrows move by day and week, Home and End to the
// week's ends, Page Up and Down by month (with Shift, by year), Enter or Space picks.
import {
  CaretDoubleLeftIcon,
  CaretDoubleRightIcon,
  CaretLeftIcon,
  CaretRightIcon,
} from '@phosphor-icons/react';
import {
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { IconButton } from './Button.tsx';
import {
  addDays,
  addMonths,
  clampDay,
  type DateRange,
  dayNumbers,
  endOfWeek,
  formatFullDay,
  formatMonth,
  type ISODay,
  monthWeeks,
  orderDays,
  startOfWeek,
  today,
  validDay,
  type Weekday,
  weekdayNames,
  weekStartOf,
} from './dates.ts';

export interface CalendarLabels {
  previousYear: string;
  previousMonth: string;
  nextMonth: string;
  nextYear: string;
}

const LABELS: CalendarLabels = {
  previousYear: 'Previous year',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  nextYear: 'Next year',
};

/** What every calendar and date field takes. Days are 'YYYY-MM-DD'. */
export interface CalendarOptions {
  min?: ISODay;
  max?: ISODay;
  /** Days that cannot be picked, besides those outside `min` and `max`. */
  isDayDisabled?: (day: ISODay) => boolean;
  /** 0 is Sunday. Default: the locale's. */
  weekStart?: Weekday;
  /** A BCP 47 tag. Default: the reader's; pass one when rendering on a server. */
  locale?: string;
  labels?: Partial<CalendarLabels>;
}

const never = () => () => {};
/** Null on the server and while hydrating: the server's day may not be the reader's. */
const useToday = (): ISODay | null => useSyncExternalStore(never, today, () => null);

const DAY =
  'relative h-7 w-8 cursor-default p-0 text-center align-middle select-none focus-visible:z-10 pointer-coarse:size-10';

function Month({
  value,
  marked,
  onPick,
  onPoint,
  multiple = false,
  label,
  min,
  max,
  isDayDisabled = () => false,
  weekStart,
  locale,
  labels,
}: CalendarOptions & {
  /** What the grid opens on, and follows when it changes. */
  value: DateRange | null;
  /** What is drawn as picked. */
  marked: DateRange | null;
  onPick: (day: ISODay) => void;
  /** The day under the pointer or the focus. */
  onPoint?: (day: ISODay) => void;
  multiple?: boolean;
  label?: string;
}) {
  const now = useToday();
  const table = useRef<HTMLTableElement>(null);
  const refocus = useRef(false);
  const [cursor, setCursor] = useState<ISODay | null>(null);

  const key = value === null ? '' : `${value.start}/${value.end}`;
  const [followed, setFollowed] = useState(key);
  if (key !== followed) {
    setFollowed(key);
    if (value !== null && cursor !== null && (cursor < value.start || cursor > value.end))
      setCursor(value.start);
  }

  const start = cursor ?? value?.start ?? now;
  // The one day in the tab order. Without any day yet, a hidden month keeps the space.
  const at = clampDay(start ?? '2000-01-01', min, max);
  const first = weekStart ?? weekStartOf(locale);
  const names = useMemo(() => weekdayNames(first, locale), [first, locale]);
  const numbers = useMemo(() => dayNumbers(locale), [locale]);
  const text = { ...LABELS, ...labels };
  const month = formatMonth(at, locale);

  const allowed = (day: ISODay) => clampDay(day, min, max) === day && !isDayDisabled(day);
  const pick = (day: ISODay) => {
    if (!allowed(day)) return;
    setCursor(day);
    onPick(day);
  };

  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    table.current?.querySelector<HTMLElement>(`[data-day="${at}"]`)?.focus();
  }, [at]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(at);
      return;
    }
    const moves: Record<string, (() => ISODay) | undefined> = {
      ArrowLeft: () => addDays(at, -1),
      ArrowRight: () => addDays(at, 1),
      ArrowUp: () => addDays(at, -7),
      ArrowDown: () => addDays(at, 7),
      Home: () => startOfWeek(at, first),
      End: () => endOfWeek(at, first),
      PageUp: () => addMonths(at, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(at, e.shiftKey ? 12 : 1),
    };
    const to = moves[e.key]?.();
    if (to === undefined) return;
    e.preventDefault();
    const next = clampDay(to, min, max);
    if (next === at) return;
    refocus.current = true;
    setCursor(next);
  };

  const turn = (name: string, months: number, icon: typeof CaretLeftIcon) => {
    const Icon = icon;
    const next = clampDay(addMonths(at, months), min, max);
    // Not `disabled`: the button would drop the focus as the last month is reached.
    const stuck = next.slice(0, 7) === at.slice(0, 7);
    return (
      <IconButton
        label={name}
        aria-disabled={stuck || undefined}
        onClick={() => {
          if (!stuck) setCursor(next);
        }}
        className="aria-disabled:text-tertiary pointer-coarse:size-10"
      >
        <Icon size={12} aria-hidden />
      </IconButton>
    );
  };

  return (
    <div className={`flex w-fit flex-col gap-1 ${start === null ? 'invisible' : ''}`}>
      <div className="flex items-center">
        {turn(text.previousYear, -12, CaretDoubleLeftIcon)}
        {turn(text.previousMonth, -1, CaretLeftIcon)}
        <span aria-live="polite" className="t-strong min-w-0 flex-1 truncate text-center">
          {month}
        </span>
        {turn(text.nextMonth, 1, CaretRightIcon)}
        {turn(text.nextYear, 12, CaretDoubleRightIcon)}
      </div>
      <table
        ref={table}
        // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: the ARIA date grid
        role="grid"
        aria-label={label === undefined ? month : `${label}, ${month}`}
        aria-multiselectable={multiple || undefined}
        onKeyDown={onKeyDown}
        className="border-collapse"
      >
        <thead>
          <tr>
            {names.map((n) => (
              <th
                key={n.long}
                scope="col"
                abbr={n.long}
                className="t-note h-6 p-0 text-center align-middle"
              >
                {n.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(at, first).map((week, w) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a week is its place in the grid
            <tr key={w}>
              {week.map((day, d) => {
                // biome-ignore lint/suspicious/noArrayIndexKey: as above
                if (day === null) return <td key={d} className={DAY} />;
                const can = allowed(day);
                const within = marked !== null && day >= marked.start && day <= marked.end;
                const end = within && (day === marked.start || day === marked.end);
                return (
                  <td
                    // biome-ignore lint/suspicious/noArrayIndexKey: as above
                    key={d}
                    role="gridcell"
                    data-day={day}
                    tabIndex={day === at ? 0 : -1}
                    aria-label={formatFullDay(day, locale)}
                    aria-selected={within}
                    aria-disabled={!can || undefined}
                    aria-current={day === now ? 'date' : undefined}
                    onClick={() => pick(day)}
                    onFocus={() => {
                      // A press can focus a disabled day too; the keys go on from there.
                      if (clampDay(day, min, max) === day) setCursor(day);
                      onPoint?.(day);
                    }}
                    onPointerEnter={() => onPoint?.(day)}
                    className={`${DAY} t-body ${
                      end
                        ? 'bg-invert text-on-invert'
                        : within
                          ? 'bg-selection'
                          : can
                            ? 'hover:bg-selection'
                            : ''
                    } ${can || end ? '' : 'text-tertiary line-through'}`}
                  >
                    {numbers[Number(day.slice(8)) - 1]}
                    {day === now && (
                      <span
                        aria-hidden
                        className="absolute bottom-[3px] left-1/2 h-[1.5px] w-3 -translate-x-1/2 bg-current"
                      />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One day. */
export function Calendar({
  value,
  onChange,
  ...rest
}: CalendarOptions & {
  value: ISODay | null;
  onChange: (day: ISODay) => void;
  /** Accessible name, before the month's. */
  label?: string;
}) {
  const day = validDay(value);
  const range = day === null ? null : { start: day, end: day };
  return <Month {...rest} value={range} marked={range} onPick={onChange} />;
}

/** Two days and those between: the first press starts a range, the second ends it, in any order. */
export function RangeCalendar({
  value,
  onChange,
  ...rest
}: CalendarOptions & {
  value: DateRange | null;
  /** Called once both ends are picked. Disabled days may lie between them. */
  onChange: (range: DateRange) => void;
  /** Accessible name, before the month's. */
  label?: string;
}) {
  const [from, setFrom] = useState<ISODay | null>(null);
  const [point, setPoint] = useState<ISODay | null>(null);
  const range = validRange(value);
  return (
    <Month
      {...rest}
      multiple
      value={range}
      marked={from === null ? range : orderDays(from, point ?? from)}
      onPoint={setPoint}
      onPick={(day) => {
        if (from === null) {
          setFrom(day);
          setPoint(day);
          return;
        }
        setFrom(null);
        onChange(orderDays(from, day));
      }}
    />
  );
}

export function validRange(range: DateRange | null): DateRange | null {
  const start = validDay(range?.start);
  const end = validDay(range?.end);
  return start === null || end === null ? null : orderDays(start, end);
}
