import { useEffect, useState } from 'react';
import { Calendar, RangeCalendar } from '../../src/controls/Calendar.tsx';
import { Combobox } from '../../src/controls/Combobox.tsx';
import { DatePicker, DateRangePicker } from '../../src/controls/DatePicker.tsx';
import { type DateRange, weekdayOf } from '../../src/controls/dates.ts';
import { MultiSelect } from '../../src/controls/MultiSelect.tsx';
import type { SelectItem } from '../../src/controls/Select.tsx';
import type { Chapter } from '../chapter.tsx';

const REGIONS: SelectItem[] = [
  { value: 'eu-north', label: 'North Europe', note: '18 ms' },
  { value: 'eu-west', label: 'West Europe', note: '24 ms' },
  { value: 'eu-south', label: 'South Europe', note: '31 ms' },
  { value: 'us-east', label: 'US East', note: '92 ms' },
  { value: 'us-west', label: 'US West', note: '148 ms' },
  { value: 'sa-east', label: 'South America', note: '203 ms' },
  { value: 'af-south', label: 'Southern Africa', note: '176 ms' },
  { value: 'ap-south', label: 'South Asia', note: '134 ms' },
  { value: 'ap-east', label: 'East Asia', note: '221 ms' },
  { value: 'ap-southeast', label: 'Southeast Asia', note: '187 ms' },
  { value: 'au-east', label: 'Australia', note: '262 ms' },
];

const TOPICS: SelectItem[] = [
  'Accessibility',
  'Billing',
  'Data model',
  'Deployment',
  'Documentation',
  'Event loop',
  'Networking',
  'Persistence',
  'Replication',
  'Security',
  'Testing',
].map((label) => ({ value: label.toLowerCase().replaceAll(' ', '-'), label }));

const PACKAGES: SelectItem[] = ['cache', 'client', 'cluster', 'codec', 'config', 'core', 'cron', 'crypto'].map(
  (n) => ({ value: n, label: n, note: `packages/${n}` }),
);

function Comboboxes() {
  const [region, setRegion] = useState<string | null>('eu-west');
  const [backup, setBackup] = useState<string | null>(null);
  return (
    <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      <Combobox
        label="Region"
        hint="Round trip from this browser"
        value={region}
        onChange={setRegion}
        items={REGIONS}
        clearable
      />
      <Combobox
        label="Backup region"
        placeholder="Search regions"
        value={backup}
        onChange={setBackup}
        items={REGIONS}
        error={backup === null ? 'Pick a backup region' : undefined}
      />
      <Combobox label="Disabled" value="us-east" onChange={() => {}} items={REGIONS} disabled />
      <ServerSearch />
    </div>
  );
}

function ServerSearch() {
  const [value, setValue] = useState<string | null>('core');
  const [query, setQuery] = useState('');
  const [found, setFound] = useState<{ query: string; items: SelectItem[] }>({ query: '', items: PACKAGES });
  const loading = found.query !== query;
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(
      () => setFound({ query, items: PACKAGES.filter((p) => p.label.includes(query.toLowerCase())) }),
      700,
    );
    return () => clearTimeout(timer);
  }, [query, loading]);
  return (
    <Combobox
      label="Package, searched on a server"
      placeholder="Search packages"
      value={value}
      onChange={setValue}
      items={found.items}
      onQuery={setQuery}
      loading={loading}
      clearable
    />
  );
}

function MultiSelects() {
  const [topics, setTopics] = useState(['billing', 'event-loop', 'replication', 'security', 'testing']);
  const [none, setNone] = useState<string[]>([]);
  return (
    <div className="grid items-start gap-x-6 gap-y-4 sm:grid-cols-2">
      <MultiSelect label="Topics" hint="In reading order" value={topics} onChange={setTopics} items={TOPICS} />
      <MultiSelect
        label="Reviewed topics"
        placeholder="Search topics"
        value={none}
        onChange={setNone}
        items={TOPICS}
        error={none.length === 0 ? 'Pick at least one topic' : undefined}
      />
      <MultiSelect label="Disabled" value={['billing', 'testing']} onChange={() => {}} items={TOPICS} disabled />
    </div>
  );
}

const weekend = (day: string) => weekdayOf(day) % 6 === 0;

function Calendars() {
  const [day, setDay] = useState('2026-12-24');
  const [range, setRange] = useState<DateRange>({ start: '2026-12-08', end: '2026-12-17' });
  const [workday, setWorkday] = useState('2027-02-10');
  return (
    <div className="flex flex-wrap items-start gap-x-10 gap-y-6">
      <Calendar label="Release" value={day} onChange={setDay} locale="en-GB" />
      <RangeCalendar label="Freeze" value={range} onChange={setRange} locale="en-GB" />
      <Calendar
        label="Termin"
        value={workday}
        onChange={setWorkday}
        locale="de"
        min="2027-02-03"
        max="2027-04-20"
        isDayDisabled={weekend}
        labels={{
          previousYear: 'Voriges Jahr',
          previousMonth: 'Voriger Monat',
          nextMonth: 'Nächster Monat',
          nextYear: 'Nächstes Jahr',
        }}
      />
    </div>
  );
}

function DatePickers() {
  const [due, setDue] = useState<string | null>('2026-12-24');
  const [review, setReview] = useState<string | null>(null);
  const [period, setPeriod] = useState<DateRange | null>({ start: '2026-12-21', end: '2027-01-08' });
  const [empty, setEmpty] = useState<DateRange | null>(null);
  return (
    <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      <DatePicker label="Due" hint="End of day, UTC" value={due} onChange={setDue} locale="en-GB" clearable />
      <DatePicker
        label="Review"
        value={review}
        onChange={setReview}
        locale="en-GB"
        isDayDisabled={weekend}
        error={review === null ? 'Pick a weekday' : undefined}
      />
      <DateRangePicker
        label="Period"
        hint="Both days included"
        value={period}
        onChange={setPeriod}
        locale="en-GB"
        clearable
      />
      <DateRangePicker label="Next period" value={empty} onChange={setEmpty} locale="en-GB" />
      <DatePicker label="Disabled" value="2026-11-02" onChange={() => {}} locale="en-GB" disabled />
    </div>
  );
}

export const chapter: Chapter = {
  id: 'pickers',
  title: 'Pickers',
  layer: 'behavior',
  specimens: [
    { id: 'combobox', title: 'Combobox', derived: true, view: () => <Comboboxes /> },
    { id: 'multiselect', title: 'MultiSelect', derived: true, view: () => <MultiSelects /> },
    { id: 'calendar', title: 'Calendar, RangeCalendar', derived: true, view: () => <Calendars /> },
    { id: 'datepicker', title: 'DatePicker, DateRangePicker', derived: true, view: () => <DatePickers /> },
  ],
};
