import { DotsThreeIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { Stamp } from '../../src/atoms/Stamp.tsx';
import { Button, IconButton } from '../../src/controls/Button.tsx';
import { FilterBar } from '../../src/data/FilterBar.tsx';
import { type Filter, type FilterState, filterRows, NO_FILTERS } from '../../src/data/filter.ts';
import { Pagination } from '../../src/data/Pagination.tsx';
import { StatRow, StatTile } from '../../src/data/StatTile.tsx';
import { type Sort, sortRows } from '../../src/data/sort.ts';
import { Menu } from '../../src/derived/popups.tsx';
import { type Column, DataTable } from '../../src/layout/DataTable.tsx';
import type { Chapter } from '../chapter.tsx';

interface Job {
  id: string;
  name: string;
  status: 'queued' | 'running' | 'done' | 'failed';
  region: 'north' | 'south' | 'west';
  rows: number;
  /** Seconds; none until it has run. */
  took?: number;
}

const NAMES = ['Import orders', 'Rebuild index', 'Export ledger', 'Sync catalogue', 'Archive logs', 'Refresh rates', 'Merge contacts'];
const STATUS = ['done', 'running', 'done', 'failed', 'queued'] as const;
const REGION = ['north', 'south', 'west'] as const;
const JOBS: Job[] = Array.from({ length: 43 }, (_, i) => {
  const status = STATUS[i % 5] as Job['status'];
  return {
    id: `job-${i + 1}`,
    name: NAMES[i % 7] as string,
    status,
    region: REGION[i % 3] as Job['region'],
    rows: ((i * 7919) % 23000) + 40,
    took: status === 'done' || status === 'failed' ? ((i * 37) % 290) + 4 : undefined,
  };
});

const COLUMNS: Column<Job>[] = [
  { id: 'id', header: 'Job', type: 'mono', cell: (j) => j.id, sortBy: (j) => j.id },
  { id: 'name', header: 'Name', cell: (j) => j.name, sortBy: (j) => j.name },
  { id: 'status', header: 'Status', cell: (j) => j.status, sortBy: (j) => j.status },
  { id: 'rows', header: 'Rows', align: 'end', cell: (j) => j.rows.toLocaleString('en-US'), sortBy: (j) => j.rows },
  { id: 'took', header: 'Seconds', align: 'end', cell: (j) => j.took ?? '–', sortBy: (j) => j.took },
];

const FILTERS: Filter[] = [
  {
    id: 'status',
    label: 'Status',
    multiple: true,
    options: ['queued', 'running', 'done', 'failed'].map((s) => ({ value: s, label: s })),
  },
  {
    id: 'region',
    label: 'Region',
    options: REGION.map((r) => ({ value: r, label: r })),
  },
];

function Sorted() {
  const [sort, setSort] = useState<Sort>({ column: 'rows', direction: 'desc' });
  return (
    <DataTable
      label="Largest jobs"
      columns={COLUMNS}
      rows={sortRows(JOBS.slice(0, 5), sort, COLUMNS)}
      rowKey={(j) => j.id}
      sort={sort}
      onSortChange={setSort}
      minWidth={440}
    />
  );
}

function Actions({ job }: { job: Job }) {
  return (
    <span className="-my-0.5 flex justify-end">
      <Menu
        align="end"
        trigger={
          <IconButton label={`Actions for ${job.id}`}>
            <DotsThreeIcon size={14} aria-hidden />
          </IconButton>
        }
        items={[
          { id: 'run', label: 'Run again', onSelect: () => {} },
          { id: 'stop', label: 'Stop', disabled: job.status !== 'running', onSelect: () => {} },
        ]}
      />
    </span>
  );
}

/** Everything together: filter, sort, tick, open, page. */
function Jobs() {
  const [filter, setFilter] = useState<FilterState>({ query: '', values: { status: ['done', 'failed'] } });
  const [sort, setSort] = useState<Sort>();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(['job-3']));
  const [active, setActive] = useState<string>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const found = filterRows(JOBS, filter, {
    text: (j) => `${j.id} ${j.name}`,
    value: (j, id) => (id === 'status' ? j.status : j.region),
  });
  const shown = sortRows(found, sort, COLUMNS).slice((page - 1) * pageSize, page * pageSize);
  return (
    <div className="flex flex-col gap-3">
      <FilterBar
        label="Filter jobs"
        filters={FILTERS}
        value={filter}
        onChange={(next) => {
          setFilter(next);
          setPage(1);
        }}
      >
        <span className="t-label">{selected.size} selected</span>
      </FilterBar>
      <DataTable
        label="Jobs"
        columns={[
          ...COLUMNS,
          { id: 'actions', header: '', align: 'end', cell: (j) => <Actions job={j} /> },
        ]}
        rows={shown}
        rowKey={(j) => j.id}
        sort={sort}
        onSortChange={setSort}
        selected={selected}
        onSelectedChange={setSelected}
        activeRow={active}
        onRowClick={(j) => setActive(j.id)}
        empty="No jobs match"
        minWidth={560}
      />
      <Pagination
        label="Jobs pages"
        page={page}
        onChange={setPage}
        total={found.length}
        pageSize={pageSize}
        pageSizes={[5, 10, 20]}
        onPageSizeChange={(size, next) => {
          setPageSize(size);
          setPage(next);
        }}
      />
    </div>
  );
}

function Loading() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex flex-col items-start gap-5">
      <Button onClick={() => setLoading((l) => !l)}>{loading ? 'Finish' : 'Load'}</Button>
      <DataTable label="Reloading" columns={COLUMNS} rows={JOBS.slice(0, 3)} rowKey={(j) => j.id} loading={loading} minWidth={440} />
      <DataTable label="First load" columns={COLUMNS} rows={[]} rowKey={(j) => j.id} loading={loading} empty="No jobs yet" minWidth={440} />
    </div>
  );
}

function Pages() {
  const [page, setPage] = useState(6);
  const [short, setShort] = useState(1);
  return (
    <div className="flex flex-col gap-4">
      <Pagination label="Many pages" page={page} onChange={setPage} pageCount={24} />
      <Pagination label="Few pages" page={short} onChange={setShort} total={58} pageSize={20} />
      <Pagination label="No rows" page={1} onChange={() => {}} total={0} pageSize={20} />
    </div>
  );
}

function Filters() {
  const [value, setValue] = useState<FilterState>(NO_FILTERS);
  return <FilterBar filters={FILTERS} value={value} onChange={setValue} />;
}

function Spark({ points }: { points: readonly number[] }) {
  const top = Math.max(...points);
  return (
    <svg aria-hidden viewBox="0 0 100 24" preserveAspectRatio="none" className="block h-6 w-full text-secondary">
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
        points={points.map((p, i) => `${(i / (points.length - 1)) * 100},${23 - (p / top) * 22}`).join(' ')}
      />
    </svg>
  );
}

export const chapter: Chapter = {
  id: 'data',
  title: 'Data',
  specimens: [
    { id: 'jobs', title: 'FilterBar, DataTable, Pagination', view: () => <Jobs /> },
    {
      id: 'plain',
      title: 'DataTable',
      view: () => (
        <DataTable
          label="Transitions"
          rowKey={(r) => r.from + r.to}
          rows={[
            { from: 'idle', to: 'running', note: 'a check is requested' },
            { from: 'running', to: 'idle', note: 'the report is written' },
          ]}
          columns={[
            { id: 'from', header: 'from', type: 'mono', cell: (r) => r.from },
            { id: 'to', header: 'to', type: 'mono', cell: (r) => r.to },
            { id: 'io', header: 'effect', cell: () => <Stamp tone="direct">io</Stamp> },
            { id: 'when', header: 'condition', type: 'note', cell: (r) => r.note },
          ]}
        />
      ),
    },
    { id: 'sort', title: 'DataTable, sorted', view: () => <Sorted /> },
    {
      id: 'sticky',
      title: 'DataTable, sticky header',
      view: () => (
        <DataTable label="All jobs" columns={COLUMNS} rows={JOBS} rowKey={(j) => j.id} minWidth={440} maxHeight={200} />
      ),
    },
    { id: 'loading', title: 'DataTable, loading and empty', view: () => <Loading /> },
    { id: 'pages', title: 'Pagination', view: () => <Pages /> },
    { id: 'filters', title: 'FilterBar', view: () => <Filters /> },
    {
      id: 'stats',
      title: 'StatRow, StatTile',
      view: () => (
        <div className="flex flex-col gap-5">
          <StatRow>
            <StatTile label="Jobs run" value="1,284" change={96} note="vs last week" />
            <StatTile label="Failure rate" value="2.1%" change={-0.4} formatChange={(x) => `${x} pt`} note="vs last week" />
            <StatTile label="Median time" value="38 s" change={0} note="vs last week" />
            <StatTile label="Queue" value="7" />
          </StatRow>
          <StatRow>
            <StatTile label="Rows written" value="4.2 M" change={12} formatChange={(x) => `${x}%`} chart={<Spark points={[3, 5, 4, 7, 6, 9, 11]} />} />
            <StatTile label="Storage" value="318 GB" change={-3} formatChange={(x) => `${x}%`} chart={<Spark points={[9, 9, 8, 8, 7, 7, 6]} />} />
          </StatRow>
        </div>
      ),
    },
  ],
};
