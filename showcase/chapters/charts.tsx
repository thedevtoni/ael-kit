import type { ReactNode } from 'react';
import { BarChart } from '../../src/charts/BarChart.tsx';
import { LineChart } from '../../src/charts/LineChart.tsx';
import { Sparkline } from '../../src/charts/Sparkline.tsx';
import type { Chapter } from '../chapter.tsx';

const DAY = 86_400_000;
const START = Date.UTC(2026, 10, 2);
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const DAYS = Array.from({ length: 28 }, (_, i) => day.format(START + i * DAY));
const REQUESTS = [
  12400, 13100, 12850, 13900, 14200, 9100, 8700, 13600, 14100, 14800, 15200, 15100, 9800, 9400,
  14900, 15600, 16100, 15800, 16900, 10700, 10100, 16200, 17100, 17600, 18200, 17900, 11300, 10900,
];
const WEEKS = ['W40', 'W41', 'W42', 'W43', 'W44', 'W45', 'W46', 'W47'];
const LATENCY = [
  { id: 'gateway', label: 'Gateway', values: [42, 44, 41, 47, 45, 43, 40, 38] },
  { id: 'search', label: 'Search', values: [118, 112, 121, 109, 104, 98, 101, 96] },
  { id: 'export', label: 'Export', values: [196, 188, 201, 214, 192, 185, 172, 168] },
  { id: 'billing', label: 'Billing', values: [74, 79, 72, 70, 77, 71, 69, 66] },
];
const ms = (v: number) => `${v} ms`;
const percent = (v: number) => `${v}%`;

function Split({ children }: { children: ReactNode }) {
  return <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">{children}</div>;
}

function Titled({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="t-strong">{title}</span>
      {children}
    </div>
  );
}

export const chapter: Chapter = {
  id: 'charts',
  title: 'Charts',
  specimens: [
    {
      id: 'line',
      title: 'LineChart',
      view: () => (
        <Titled title="Requests per day">
          <LineChart
            label="Requests per day"
            pointLabel="Day"
            points={DAYS}
            series={[{ id: 'requests', label: 'Requests', values: REQUESTS }]}
            area
          />
        </Titled>
      ),
    },
    {
      id: 'lines',
      title: 'LineChart, several series',
      view: () => (
        <Titled title="Latency by service, p95">
          <LineChart
            label="Latency by service, p95"
            pointLabel="Week"
            points={WEEKS}
            series={LATENCY}
            formatValue={ms}
            fromZero
            height={260}
          />
        </Titled>
      ),
    },
    {
      id: 'line-emphasis',
      title: 'LineChart, one emphasised, ends too close to name',
      view: () => (
        <Titled title="Checks passed">
          <LineChart
            label="Checks passed"
            pointLabel="Week"
            points={WEEKS}
            formatValue={percent}
            series={[
              { id: 'now', label: 'This quarter', tone: 'accent', values: [81, 84, 83, 88, 91, 90, 94, 96] },
              { id: 'last', label: 'Last quarter', values: [78, 80, 85, 82, 86, 89, 92, 95] },
              { id: 'target', label: 'Target', values: WEEKS.map(() => 93) },
            ]}
          />
        </Titled>
      ),
    },
    {
      id: 'line-cases',
      title: 'LineChart, gaps, below zero, uneven dates, one point, no data',
      view: () => (
        <Split>
          <Titled title="Queue depth">
            <LineChart
              label="Queue depth"
              points={WEEKS}
              series={[{ id: 'q', label: 'Jobs', values: [12, 18, null, 9, null, null, 21, 16] }]}
              height={140}
            />
          </Titled>
          <Titled title="Net change">
            <LineChart
              label="Net change"
              points={WEEKS}
              series={[{ id: 'n', label: 'Change', values: [-4, 2, 6, -3, -8, 0, 5, 9] }]}
              area
              height={140}
            />
          </Titled>
          <Titled title="Bundle size by release">
            <LineChart
              label="Bundle size by release"
              points={[0, 3, 4, 19, 41, 44].map((d) => START + d * DAY)}
              formatPoint={(t) => day.format(t)}
              series={[{ id: 'size', label: 'Size', values: [0.412, 0.431, 0.428, 0.377, 0.391, 0.384] }]}
              formatValue={(v) => `${Math.round(v * 1000)} kB`}
              height={140}
            />
          </Titled>
          <Titled title="First reading">
            <LineChart
              label="First reading"
              points={['1 Dec']}
              series={[{ id: 'one', label: 'Builds', values: [7] }]}
              height={140}
            />
          </Titled>
          <Titled title="Nothing recorded">
            <LineChart
              label="Nothing recorded"
              points={WEEKS}
              series={[{ id: 'none', label: 'Builds', values: WEEKS.map(() => null) }]}
              height={140}
            />
          </Titled>
        </Split>
      ),
    },
    {
      id: 'columns',
      title: 'BarChart',
      view: () => (
        <Split>
          <Titled title="Builds per month">
            <BarChart
              label="Builds per month"
              pointLabel="Month"
              points={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
              series={[{ id: 'b', label: 'Builds', values: [312, 284, 390, 421, 468, 217] }]}
            />
          </Titled>
          <Titled title="Balance per month">
            <BarChart
              label="Balance per month"
              pointLabel="Month"
              points={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
              series={[{ id: 'b', label: 'Balance', values: [14, -6, 0, null, 22, -11] }]}
              showValues
            />
          </Titled>
        </Split>
      ),
    },
    {
      id: 'grouped',
      title: 'BarChart, grouped',
      view: () => (
        <Titled title="Median build time">
          <BarChart
            label="Median build time"
            pointLabel="Platform"
            points={['Linux', 'macOS', 'Windows', 'Containers on shared runners']}
            formatValue={(v) => `${v} s`}
            series={[
              { id: 'cold', label: 'Cold', values: [184, 231, 268, 142] },
              { id: 'warm', label: 'Warm', values: [61, 74, 97, 48] },
              { id: 'none', label: 'No change', values: [9, 12, 15, 6] },
            ]}
          />
        </Titled>
      ),
    },
    {
      id: 'stacked',
      title: 'BarChart, stacked',
      view: () => (
        <Titled title="Storage by type">
          <BarChart
            label="Storage by type"
            pointLabel="Week"
            points={WEEKS}
            stacked
            formatValue={(v) => `${v} GB`}
            series={[
              { id: 'logs', label: 'Logs', values: [40, 42, 45, 51, 38, 41, 44, 47] },
              { id: 'images', label: 'Images', values: [22, 25, 24, 28, 31, 33, 36, 35] },
              { id: 'backups', label: 'Backups', values: [18, 18, 27, 27, 27, 36, 36, 36] },
              { id: 'cache', label: 'Cache', values: [9, 14, 11, 16, 8, 12, 15, 13] },
              { id: 'other', label: 'Other', values: [5, 6, 5, 7, 6, 6, 8, 7] },
            ]}
          />
        </Titled>
      ),
    },
    {
      id: 'rows',
      title: 'BarChart, horizontal',
      view: () => (
        <Split>
          <Titled title="Open findings by area">
            <BarChart
              label="Open findings by area"
              pointLabel="Area"
              horizontal
              showValues
              emphasis={1}
              points={['Networking', 'Storage and replication', 'Scheduler', 'Command line', 'Docs']}
              series={[{ id: 'f', label: 'Findings', values: [18, 31, 12, 7, 0] }]}
            />
          </Titled>
          <Titled title="Review time by stage">
            <BarChart
              label="Review time by stage"
              pointLabel="Stage"
              horizontal
              points={['Waiting for a reviewer', 'In review', 'Changes requested']}
              formatValue={(v) => `${v} h`}
              series={[
                { id: 'small', label: 'Small', values: [3, 1, 2] },
                { id: 'large', label: 'Large', values: [9, 6, 14] },
              ]}
            />
          </Titled>
          <Titled title="Share of traffic">
            <BarChart
              label="Share of traffic"
              pointLabel="Region"
              horizontal
              stacked
              points={['North', 'South']}
              formatValue={percent}
              series={[
                { id: 'web', label: 'Web', values: [58, 41] },
                { id: 'api', label: 'API', values: [31, 44] },
                { id: 'jobs', label: 'Jobs', values: [11, 15] },
              ]}
            />
          </Titled>
          <Titled title="Change in usage">
            <BarChart
              label="Change in usage"
              pointLabel="Plan"
              horizontal
              showValues
              points={['Free', 'Team', 'Business']}
              formatValue={(v) => `${v > 0 ? '+' : ''}${v}%`}
              series={[{ id: 'c', label: 'Change', values: [-12, 8, 21] }]}
            />
          </Titled>
        </Split>
      ),
    },
    {
      id: 'sparkline',
      title: 'Sparkline',
      view: () => (
        <div className="flex max-w-[420px] flex-col">
          {(
            [
              ['Gateway', '38 ms', 'ink', LATENCY[0]?.values],
              ['Search', '96 ms', 'accent', LATENCY[1]?.values],
              ['With gaps', '16', 'secondary', [12, 18, null, 9, null, null, 21, 16]],
              ['Flat', '5', 'ink', [5, 5, 5, 5]],
              ['One point', '7', 'ink', [7]],
              ['No data', '–', 'ink', []],
            ] as const
          ).map(([name, value, tone, values]) => (
            <div key={name} className="flex h-8 items-center gap-3 border-resting border-b">
              <span className="t-body min-w-0 flex-1 truncate">{name}</span>
              <Sparkline label={`${name}, last 8 weeks`} values={values ?? []} tone={tone} />
              <span className="t-mono w-14 text-right">{value}</span>
            </div>
          ))}
        </div>
      ),
    },
  ],
};
