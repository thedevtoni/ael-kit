// The Workbench's System map, rebuilt from the library's parts.
import { ArrowSquareOutIcon, CodeIcon, GitDiffIcon, HeartbeatIcon, PushPinSimpleIcon, XIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import {
  Button,
  type CodeToken,
  ColorKey,
  codeTheme,
  EdgeLine,
  type EntityKind,
  FloatingPanel,
  IconButton,
  InlineSelect,
  Legend,
  type LineRange,
  Minimap,
  NodeCard,
  PaneHeader,
  PanelHeader,
  PaneToolbar,
  type Point,
  RelationLegendItem,
  SegmentedControl,
  SegmentedToggles,
  SHELL,
  SourcePane,
  ToggleButton,
  Tree,
  ZoomControls,
} from '../src/index.ts';
import { MINIMAP, TREE } from './data.ts';

interface Node {
  id: string;
  kind: EntityKind;
  title: string;
  x: number;
  y: number;
  w: number;
}
const H = 48;
const NODES: Node[] = [
  { id: 'interface.daemon_http', kind: 'interface', title: 'Daemon HTTP', x: 251, y: 0, w: 134 },
  { id: 'interface.cli_surface', kind: 'interface', title: 'CLI', x: 403, y: 0, w: 90 },
  { id: 'interface.wasm_wasi', kind: 'interface', title: 'WASM WASI', x: 0, y: 89, w: 121 },
  { id: 'component.cli', kind: 'component', title: 'AEL CLI', x: 265, y: 89, w: 106 },
  { id: 'component.wasm', kind: 'component', title: 'AEL WASM', x: 4, y: 178, w: 113 },
  { id: 'component.engine', kind: 'component', title: 'AEL Engine', x: 262, y: 178, w: 113 },
  { id: 'component.kcl', kind: 'component', title: 'AEL KCL', x: 7, y: 267, w: 107 },
  { id: 'component.ast', kind: 'component', title: 'AEL AST', x: 265, y: 267, w: 106 },
];
const node = (id: string) => NODES.find((n) => n.id === id) as Node;
const foot = (id: string): Point => ({ x: node(id).x + node(id).w / 2, y: node(id).y + H });
const head = (id: string): Point => ({ x: node(id).x + node(id).w / 2, y: node(id).y });

const LINES = [
  '"""ael3 — Top-level System Map"""',
  'import ael',
  'import ael.impl',
  'import ael.ref',
  '',
  '# --- Intent & Guarantees ---',
  '',
  'ael.Requirement("code_free_comprehension") {',
  '    title = "Code-free comprehension"',
  '}',
  '',
  'ael.Component("event_loop") {',
  '    title = "AE event loop"',
  '    forbids = [ref.component("networking")]',
  '}',
];
const quiet = { color: 'var(--ael-tertiary)' };
const DECL: Record<string, string> = {
  Requirement: 'var(--ael-layer-intent)',
  Component: 'var(--ael-layer-architecture)',
};
function paint(line: string): CodeToken[] {
  if (line.startsWith('"""')) return [{ content: line, color: 'var(--ael-secondary)', fontStyle: 'italic' }];
  if (line.startsWith('#')) return [{ content: line, ...codeTheme.comment }];
  if (line.startsWith('import ')) return [{ content: 'import', ...codeTheme.keyword, color: 'var(--ael-secondary)' }, { content: line.slice(6) }];
  const decl = /^ael\.(\w+)\((".*")\)( \{)$/.exec(line);
  if (decl !== null) {
    const [, kind = '', id = '', tail = ''] = decl;
    return [
      { content: 'ael.', ...quiet },
      { content: kind, color: DECL[kind], fontWeight: 600 },
      { content: '(', ...quiet },
      { content: id },
      { content: `)${tail}`, ...quiet },
    ];
  }
  const field = /^(\s+)(\w+)( = )(.*)$/.exec(line);
  if (field !== null) {
    const [, pad = '', name = '', eq = '', value = ''] = field;
    const color = name === 'forbids' ? 'var(--ael-forbid)' : 'var(--ael-field)';
    return [{ content: pad }, { content: name, color }, { content: eq, ...quiet }, { content: value }];
  }
  return [{ content: line, ...quiet }];
}

const TOKENS = LINES.map(paint);

export const MARKS = [
  { value: 'health', label: 'Health', icon: <HeartbeatIcon size={12} aria-hidden className="shrink-0" /> },
  { value: 'diff', label: 'Diff', icon: <GitDiffIcon size={12} aria-hidden className="shrink-0" /> },
  { value: 'pinned', label: 'Pinned', icon: <PushPinSimpleIcon size={12} aria-hidden className="shrink-0" /> },
] as const;

export function Workbench({ marks }: { marks: readonly string[] }) {
  const [group, setGroup] = useState<'facet' | 'component' | 'file'>('facet');
  const [current, setCurrent] = useState<string>();
  const [overlays, setOverlays] = useState<('boundaries' | 'flows')[]>(['boundaries', 'flows']);
  const [ports, setPorts] = useState(true);
  const [spotlight, setSpotlight] = useState(false);
  const [crossCutting, setCrossCutting] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [file, setFile] = useState('.ael/system.k');
  const [wrap, setWrap] = useState(true);
  const [range, setRange] = useState<LineRange>();
  const health = new Set(marks.includes('health') ? ['component.kcl'] : []);
  const shown = NODES.filter((n) => ports || n.kind !== 'interface');
  const edge = (from: string, to: string, rel: 'uses' | 'implements') =>
    (ports || rel === 'uses') && (
      <EdgeLine
        key={`${from}>${to}`}
        points={
          rel === 'uses'
            ? [foot(from), head(to)]
            : from === 'component.cli' && to === 'interface.cli_surface'
              ? [head(from), { x: head(from).x, y: 61 }, { x: foot(to).x, y: 61 }, foot(to)]
              : [head(from), foot(to)]
        }
        rel={rel}
        paint="railQuiet"
      />
    );
  return (
    <div className="flex min-h-0 flex-1">
      <div className="flex shrink-0 bg-panel max-lg:hidden">
        <div className="flex shrink-0 flex-col" style={{ width: SHELL.minimap }}>
          <Minimap
            groups={MINIMAP}
            here={new Set(current === undefined ? [] : [current])}
            marks={{ health }}
            onSelect={setCurrent}
          />
        </div>
        <div
          className="flex min-w-0 flex-col border-resting border-x"
          style={{ width: SHELL.explorer.preferred + 1 }}
        >
          <PanelHeader title="Explorer" />
          <div className="flex shrink-0 flex-col gap-2 px-3 pb-2">
            <SegmentedControl
              label="Group by"
              fill
              value={group}
              onChange={setGroup}
              options={[
                { value: 'facet', label: 'Facet' },
                { value: 'component', label: 'Component' },
                { value: 'file', label: 'File' },
              ]}
            />
          </div>
          <Tree
            label="Entities"
            nodes={TREE}
            current={current}
            defaultOpen={['architecture']}
            onSelect={setCurrent}
          />
        </div>
      </div>
      <main aria-label="System map" className="relative min-w-0 flex-1 overflow-hidden">
        <div className="absolute top-3 left-3 max-w-[420px]">
          <FloatingPanel>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="t-strong">System</span>
              <SegmentedToggles
                label="Overlays"
                caption
                value={overlays}
                onChange={setOverlays}
                options={[
                  { value: 'boundaries', label: 'Boundaries' },
                  { value: 'flows', label: 'Flows' },
                ]}
              />
              <div className="flex flex-wrap items-center gap-2">
                <ToggleButton pressed={ports} onChange={setPorts}>
                  Interfaces
                </ToggleButton>
                <ToggleButton pressed={spotlight} onChange={setSpotlight}>
                  Spotlight
                </ToggleButton>
                <ToggleButton pressed={crossCutting} onChange={setCrossCutting}>
                  Cross-cutting
                </ToggleButton>
              </div>
            </div>
          </FloatingPanel>
        </div>
        <ZoomControls
          className="absolute top-3 right-3 max-sm:hidden"
          zoom={zoom}
          min={0.5}
          max={1.5}
          onIn={() => setZoom((z) => Math.min(1.5, z + 0.1))}
          onOut={() => setZoom((z) => Math.max(0.5, z - 0.1))}
          onFit={() => setZoom(1)}
          onReset={() => setZoom(1)}
        />
        <div
          className="absolute top-[150px] left-1/2 h-[315px] w-[492px]"
          style={{ transform: `translateX(-50%) scale(${zoom})` }}
        >
          <svg aria-hidden className="absolute inset-0 overflow-visible" width={492} height={315}>
            {overlays.includes('flows') && (
              <>
                {edge('component.cli', 'interface.daemon_http', 'implements')}
                {edge('component.cli', 'interface.cli_surface', 'implements')}
                {edge('component.wasm', 'interface.wasm_wasi', 'implements')}
                {edge('component.cli', 'component.engine', 'uses')}
                {edge('component.wasm', 'component.kcl', 'uses')}
                {edge('component.engine', 'component.ast', 'uses')}
              </>
            )}
            {overlays.includes('boundaries') &&
              [
                ['component.wasm', 'component.engine'],
                ['component.kcl', 'component.ast'],
              ].map(([a = '', b = '']) => {
                const start = { x: node(a).x + node(a).w, y: node(a).y + H / 2 };
                const end = { x: node(b).x, y: node(b).y + H / 2 };
                return (
                  <EdgeLine
                    key={`${a}!${b}`}
                    points={[start, end]}
                    curve={{
                      start,
                      c1: { x: start.x + 50, y: start.y + 14 },
                      c2: { x: end.x - 50, y: end.y },
                      end,
                    }}
                    rel="forbids"
                    paint="forbidQuiet"
                  />
                );
              })}
          </svg>
          {shown.map((n) => (
            <NodeCard
              key={n.id}
              kind={n.kind}
              title={n.title}
              selected={current === n.id}
              hasFindings={health.has(n.id)}
              spot={spotlight && current === n.id ? 'root' : undefined}
              onSelect={() => setCurrent(n.id)}
              className="absolute!"
              style={{ left: n.x, top: n.y, width: n.w, height: H }}
            />
          ))}
        </div>
        <FloatingPanel className="absolute right-3 bottom-3 px-2.5 py-1 max-sm:hidden">
          <Legend>
            <RelationLegendItem relation="uses" />
            <RelationLegendItem relation="forbids" />
            <RelationLegendItem relation="implements" />
          </Legend>
        </FloatingPanel>
      </main>
      <aside
        aria-label=".ael spec"
        className="flex shrink-0 flex-col border-resting border-l bg-ground max-xl:hidden"
        style={{ width: SHELL.sidePane.preferred }}
      >
        <PaneHeader
          actions={
            <>
              <IconButton label="Open file full screen">
                <ArrowSquareOutIcon size={14} aria-hidden />
              </IconButton>
              <IconButton label="Close pane">
                <XIcon size={14} aria-hidden />
              </IconButton>
            </>
          }
        >
          <InlineSelect
            label="Spec file"
            variant="mono"
            value={file}
            onChange={setFile}
            items={['.ael/system.k', '.ael/intent.k', '.ael/reasoning.k'].map((f) => ({ value: f, label: f }))}
          />
        </PaneHeader>
        <PaneToolbar position={range === undefined ? '' : `L${range.start}`}>
          <Button variant="quiet" aria-pressed={wrap} onClick={() => setWrap((v) => !v)}>
            Wrap
          </Button>
          <Button variant="quiet">Copy link</Button>
          <Button variant="quiet">Copy file</Button>
        </PaneToolbar>
        <SourcePane
          label={`Source of ${file}`}
          lines={LINES}
          tokens={TOKENS}
          meta={{ 12: { blockStart: true }, 14: { rail: 'forbid' } }}
          wrap={wrap}
          selected={range}
          onSelect={setRange}
        />
        <ColorKey
          items={[
            { label: 'Intent', layer: 'intent' },
            { label: 'Architecture', layer: 'architecture' },
            { label: 'Behavior', layer: 'behavior' },
            { label: 'Reasoning', layer: 'reasoning' },
            { label: 'Forbids', layer: 'forbid' },
          ]}
        />
      </aside>
    </div>
  );
}

export const specIcon = <CodeIcon size={14} aria-hidden />;
