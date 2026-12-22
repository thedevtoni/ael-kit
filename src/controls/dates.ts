// Calendar arithmetic on ISO 'YYYY-MM-DD' strings, with no React and no local time: every step runs
// in UTC, so neither a time zone nor a clock change can move a day. ISO days of four-digit years
// sort as text, which is how they are compared.

/** A day as 'YYYY-MM-DD'. */
export type ISODay = string;

/** Both ends included, in order. */
export interface DateRange {
  start: ISODay;
  end: ISODay;
}

/** 0 is Sunday, as in `Date.getDay`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const FIRST_DAY: ISODay = '0001-01-01';
export const LAST_DAY: ISODay = '9999-12-31';

const pad = (n: number, size: number) => String(n).padStart(size, '0');

const utc = (day: ISODay): Date => {
  const date = new Date(0);
  // Not Date.UTC, which reads the years 0 to 99 as 1900 to 1999.
  date.setUTCFullYear(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8)));
  return date;
};

const iso = (date: Date): ISODay => {
  const year = date.getUTCFullYear();
  if (year < 1) return FIRST_DAY;
  if (year > 9999) return LAST_DAY;
  return `${pad(year, 4)}-${pad(date.getUTCMonth() + 1, 2)}-${pad(date.getUTCDate(), 2)}`;
};

/** The text itself when it names a real day, else null ('2026-02-30', ''). */
export const validDay = (text: string | null | undefined): ISODay | null =>
  text != null && /^\d{4}-\d\d-\d\d$/.test(text) && text >= FIRST_DAY && iso(utc(text)) === text
    ? text
    : null;

/** The day it is now where the reader is. */
export const today = (now = new Date()): ISODay =>
  `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1, 2)}-${pad(now.getDate(), 2)}`;

export function addDays(day: ISODay, days: number): ISODay {
  const date = utc(day);
  date.setUTCDate(date.getUTCDate() + days);
  return iso(date);
}

/** The same day of another month, or that month's last day when it is shorter. */
export function addMonths(day: ISODay, months: number): ISODay {
  const date = utc(day);
  const dayOfMonth = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const first = iso(date);
  return `${first.slice(0, 8)}${pad(Math.min(dayOfMonth, daysInMonth(first)), 2)}`;
}

export function daysInMonth(day: ISODay): number {
  const date = utc(day);
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + 1);
  date.setUTCDate(0);
  return date.getUTCDate();
}

export const weekdayOf = (day: ISODay): Weekday => utc(day).getUTCDay() as Weekday;

export const startOfWeek = (day: ISODay, weekStart: Weekday): ISODay =>
  addDays(day, -((weekdayOf(day) - weekStart + 7) % 7));

export const endOfWeek = (day: ISODay, weekStart: Weekday): ISODay =>
  addDays(day, (weekStart + 6 - weekdayOf(day) + 7) % 7);

export const clampDay = (day: ISODay, min: ISODay = FIRST_DAY, max: ISODay = LAST_DAY): ISODay =>
  day < min ? min : day > max ? max : day;

export const orderDays = (a: ISODay, b: ISODay): DateRange =>
  a <= b ? { start: a, end: b } : { start: b, end: a };

/** The month's days by week. Always six weeks, so a calendar keeps its height; null is no day. */
export function monthWeeks(day: ISODay, weekStart: Weekday): (ISODay | null)[][] {
  const month = day.slice(0, 8);
  const lead = (weekdayOf(`${month}01`) - weekStart + 7) % 7;
  const count = daysInMonth(day);
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, column) => {
      const n = week * 7 + column - lead + 1;
      return n < 1 || n > count ? null : `${month}${pad(n, 2)}`;
    }),
  );
}

// For engines without `Intl.Locale.getWeekInfo` (CLDR). Everywhere else the week starts on Monday.
const SUNDAY =
  'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW';
const SATURDAY = 'AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY';

type WeekInfo = { firstDay: number };

/** The day a locale's week starts on. */
export function weekStartOf(locale = 'en-US'): Weekday {
  const known = new Intl.Locale(locale);
  const { getWeekInfo, weekInfo } = known as Intl.Locale & {
    getWeekInfo?: () => WeekInfo;
    weekInfo?: WeekInfo;
  };
  const info = getWeekInfo?.call(known) ?? weekInfo;
  if (info !== undefined) return (info.firstDay % 7) as Weekday;
  const region = known.maximize().region ?? '';
  return SUNDAY.split(' ').includes(region) ? 0 : SATURDAY.split(' ').includes(region) ? 6 : 1;
}

// The grid is Gregorian, so its names are too, whatever calendar the locale prefers.
const format = (locale = 'en-US', options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { calendar: 'gregory', timeZone: 'UTC', ...options });

const DATE = { day: 'numeric', month: 'short', year: 'numeric' } as const;

/** "Dec 24, 2026", in the locale's order. */
export const formatDay = (day: ISODay, locale?: string): string =>
  format(locale, DATE).format(utc(day));

// Engines differ in the space around the dash (thin or plain), which would break hydration.
export const formatRange = ({ start, end }: DateRange, locale?: string): string =>
  format(locale, DATE).formatRange(utc(start), utc(end)).replace(/\u{2009}/gu, ' ');

/** The day in full, weekday included, for assistive tech. */
export const formatFullDay = (day: ISODay, locale?: string): string =>
  format(locale, { dateStyle: 'full' }).format(utc(day));

export const formatMonth = (day: ISODay, locale?: string): string =>
  format(locale, { month: 'long', year: 'numeric' }).format(utc(day));

/** 1 to 31 in the locale's digits. */
export function dayNumbers(locale = 'en-US'): string[] {
  const digits = new Intl.NumberFormat(locale, { useGrouping: false });
  return Array.from({ length: 31 }, (_, i) => digits.format(i + 1));
}

/** The seven weekdays from `weekStart`, short and in full. */
export function weekdayNames(weekStart: Weekday, locale?: string): { short: string; long: string }[] {
  const short = format(locale, { weekday: 'short' });
  const long = format(locale, { weekday: 'long' });
  // 1 January 2023 was a Sunday.
  return Array.from({ length: 7 }, (_, i) => {
    const date = utc(addDays('2023-01-01', weekStart + i));
    return { short: short.format(date), long: long.format(date) };
  });
}
