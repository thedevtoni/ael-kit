import {
  ArrowsInSimpleIcon,
  ArrowsOutSimpleIcon,
  CopyIcon,
  PencilSimpleIcon,
  TrashIcon,
  XIcon,
} from '@phosphor-icons/react';
import { type ReactNode, useState } from 'react';
import {
  Anchor,
  Banner,
  BranchLabel,
  Button,
  type ButtonVariant,
  CapsLabel,
  Checkbox,
  CodeBlock,
  DataTable,
  DecisionCard,
  Dialog,
  Disclosure,
  DisclosureStrip,
  EntityRef,
  EntityTitle,
  Envelope,
  ErrorMessage,
  FileLink,
  Finding,
  FindingsButton,
  FoldRow,
  ForbidIcon,
  Glide,
  Group,
  HazardSwatch,
  IconButton,
  InlineSelect,
  KIND_ORDER,
  KindIcon,
  kindLabel,
  LAYER_ORDER,
  Lane,
  Legend,
  LayerSwatch,
  layerLabel,
  MarksSwitch,
  Menu,
  Meter,
  MonoList,
  NamedRows,
  NodeCard,
  NodeCardButton,
  NodeFrame,
  Passage,
  Peek,
  Prose,
  REL_LABEL,
  type Relation,
  RelationLegendItem,
  RefRow,
  Row,
  Rows,
  RuledBlock,
  RuledHeading,
  RuledNote,
  RuleMark,
  SegmentedControl,
  SegmentedToggles,
  Select,
  Sheet,
  SourcePane,
  Stamp,
  Statements,
  StatusPlate,
  TextArea,
  TextField,
  TextLink,
  Timeline,
  ToggleButton,
  Tooltip,
  ZoomControls,
} from '../src/index.ts';
import { MARKS } from './workbench.tsx';

const SURFACES = ['ground', 'panel', 'raised', 'bar', 'invert', 'selection'] as const;
const INKS = ['ink', 'secondary', 'tertiary', 'rail', 'resting'] as const;
const SIGNALS = ['accent', 'yellow', 'forbid', 'forbid-tint', 'field', 'binding'] as const;
const TYPE = [
  ['t-title', 'Geist Serif 26/32'],
  ['t-subtitle', 'Geist Serif 20/26'],
  ['t-lead', 'Inter 15/22'],
  ['t-body', 'Inter 13/20'],
  ['t-strong', 'Inter 13/20 medium'],
  ['t-label', 'Inter 12/20'],
  ['t-caps', 'Inter 11/16 semibold'],
  ['t-note', 'Inter 11/16'],
  ['t-mono', 'Geist Mono 12/20'],
  ['t-mono-s', 'Geist Mono 11/16'],
] as const;

function Swatches({ names }: { names: readonly string[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-6">
      {names.map((n) => (
        <div key={n} className="flex min-w-0 flex-col gap-1">
          <span className="h-10 border border-resting" style={{ background: `var(--ael-${n})` }} />
          <span className="t-mono-s truncate">{n}</span>
        </div>
      ))}
    </div>
  );
}

const engine = (
  <EntityRef
    kind="component"
    title="AEL Engine"
    href="#engine"
    peek={
      <Peek
        kind="component"
        title="AEL Engine"
        id="component.engine"
        statement="Compares the spec with syntax trees and reports drift, with no model calls."
        facts={[
          { field: 'runtime', value: 'native', mono: true },
          { field: 'visibility', value: 'internal', mono: true },
        ]}
      />
    }
  />
);
const decision = <EntityRef kind="decision" title="Threaded I/O without parallel execution" href="#d" />;

export interface Specimen {
  id: string;
  title: string;
  derived?: boolean;
  view: () => ReactNode;
}
export interface Chapter {
  id: string;
  title: string;
  layer?: 'intent' | 'architecture' | 'behavior' | 'reasoning';
  /** Set in the document's reading scope, as AEL sets its entity pages. */
  reading?: boolean;
  specimens: Specimen[];
}

function Buttons() {
  const variants: ButtonVariant[] = ['outline', 'raised', 'quiet', 'text', 'primary'];
  return (
    <div className="flex flex-col gap-3">
      {variants.map((v) => (
        <Lane key={v} label={v}>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant={v}>Read in document</Button>
            <Button variant={v} disabled>
              Disabled
            </Button>
          </div>
        </Lane>
      ))}
      <Lane label="icon">
        <div className="flex items-center gap-2">
          <IconButton label="Copy">
            <CopyIcon size={14} aria-hidden />
          </IconButton>
          <IconButton label="Close" size="large">
            <XIcon size={18} aria-hidden />
          </IconButton>
          <TextLink href="#graph">Graph</TextLink>
        </div>
      </Lane>
    </div>
  );
}

function Switches() {
  const [order, setOrder] = useState<'facet' | 'component' | 'file'>('facet');
  const [overlays, setOverlays] = useState<('boundaries' | 'flows' | 'trust')[]>(['boundaries']);
  const [strict, setStrict] = useState(true);
  const [marks, setMarks] = useState<('health' | 'diff' | 'pinned')[]>(['health']);
  const options = [
    { value: 'facet', label: 'Facet' },
    { value: 'component', label: 'Component' },
    { value: 'file', label: 'File' },
  ] as const;
  return (
    <div className="flex flex-col items-start gap-3">
      <SegmentedControl label="Group by" value={order} onChange={setOrder} options={options} />
      <div className="w-[256px]">
        <SegmentedControl label="Group by" fill value={order} onChange={setOrder} options={options} />
      </div>
      <SegmentedToggles
        label="Overlays"
        caption
        value={overlays}
        onChange={setOverlays}
        options={[
          { value: 'boundaries', label: 'Boundaries' },
          { value: 'flows', label: 'Flows' },
          { value: 'trust', label: 'Trust' },
        ]}
      />
      <MarksSwitch options={MARKS} value={marks} onChange={setMarks} />
      <ToggleButton pressed={strict} onChange={setStrict}>
        Strict
      </ToggleButton>
    </div>
  );
}

const REVISIONS = [
  { value: 'head', label: 'HEAD' },
  { value: '4601933', label: '4601933', note: 'feat(contract): surface per-symbol ownership' },
  { value: 'd29237d', label: 'd29237d', note: 'feat(engine): add symbol-first ownership' },
  { value: 'c970613', label: 'c970613', note: 'refactor(schema): unify impl.Bind' },
];

function Selects() {
  const [base, setBase] = useState('head');
  const [ws, setWs] = useState('self');
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Select label="Base" value={base} onChange={setBase} items={REVISIONS} />
      <InlineSelect
        label="Workspace"
        value={ws}
        onChange={setWs}
        items={['self', 'sqlite', 'redis', 'tokio'].map((v) => ({ value: v, label: v }))}
      />
    </div>
  );
}

function Zoom() {
  const [zoom, setZoom] = useState(1);
  return (
    <ZoomControls
      zoom={zoom}
      min={0.5}
      max={2}
      onIn={() => setZoom((z) => Math.min(2, z + 0.25))}
      onOut={() => setZoom((z) => Math.max(0.5, z - 0.25))}
      onFit={() => setZoom(1)}
      onReset={() => setZoom(1)}
    />
  );
}

function Passages() {
  const [at, setAt] = useState<string>();
  return (
    <div className="pl-[22px]">
      <Glide fill="bg-panel" className="flex flex-col gap-5">
        {(
          [
            ['requirement', 'Code-free comprehension', 'Humans can understand, review, and steer system changes from `.ael/` diffs without reading every line of implementation code.'],
            ['component', 'AEL Engine', 'Compares the spec with syntax trees and reports broken boundaries, changed signatures and missing anchors.'],
            ['decision', 'Syntax trees only', 'Drift is decided from syntax trees, so `ael check` is deterministic.'],
          ] as const
        ).map(([kind, title, text]) => (
          <Passage
            key={title}
            kind={kind}
            title={title}
            showKind
            selected={at === title}
            onOpen={() => setAt((t) => (t === title ? undefined : title))}
          >
            <Prose text={text} />
          </Passage>
        ))}
      </Glide>
    </div>
  );
}

function Forms() {
  const [strict, setStrict] = useState(true);
  const [some, setSome] = useState(false);
  return (
    <div className="flex max-w-[360px] flex-col gap-3">
      <TextField label="Name" placeholder="Event loop" />
      <TextField label="Glob" mono defaultValue="src/ae*" />
      <TextField label="Id" mono defaultValue="event loop" error="An id has no spaces" />
      <TextArea label="Statement" defaultValue="Portable reactor driving all file and timer events." rows={3} />
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        <Checkbox label="Strict" checked={strict} onChange={setStrict} />
        <Checkbox label="All files" checked={some} indeterminate={!some} onChange={setSome} />
        <Checkbox label="Disabled" checked disabled onChange={() => {}} />
      </div>
    </div>
  );
}

function Overlays({ onPalette }: { onPalette: () => void }) {
  const [dialog, setDialog] = useState(false);
  const [sheet, setSheet] = useState<'bottom' | 'left'>();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button onClick={onPalette}>Command palette</Button>
      <Button onClick={() => setSheet('left')}>Drawer</Button>
      <Button onClick={() => setSheet('bottom')}>Bottom sheet</Button>
      <Sheet
        kind={sheet ?? 'left'}
        open={sheet !== undefined}
        onClose={() => setSheet(undefined)}
        label="Explorer"
      >
        <div className="flex h-10 shrink-0 items-center justify-between pr-1 pl-3">
          <CapsLabel>Explorer</CapsLabel>
          <IconButton label="Close explorer" size="large" onClick={() => setSheet(undefined)}>
            <XIcon size={18} aria-hidden />
          </IconButton>
        </div>
      </Sheet>
      <Dialog
        open={dialog}
        onOpenChange={setDialog}
        title="Revoke the waiver?"
        actions={
          <>
            <Button onClick={() => setDialog(false)}>Keep</Button>
            <Button variant="primary" onClick={() => setDialog(false)}>
              Revoke
            </Button>
          </>
        }
      >
        <p>Findings it covers count as errors again on the next check.</p>
      </Dialog>
      <Button data-testid="dialog" onClick={() => setDialog(true)}>
        Dialog
      </Button>
      <Menu
        trigger={<Button>Menu</Button>}
        items={[
          { id: 'edit', label: 'Edit', icon: <PencilSimpleIcon size={14} />, note: 'E', onSelect: () => {} },
          { id: 'copy', label: 'Copy link', icon: <CopyIcon size={14} />, onSelect: () => {} },
          { id: 's', separator: true },
          { id: 'delete', label: 'Delete', icon: <TrashIcon size={14} />, onSelect: () => {} },
        ]}
      />
      <Tooltip trigger={<Button>Tooltip</Button>}>Opens the entity's page</Tooltip>
    </div>
  );
}

export const chapters = (onPalette: () => void): Chapter[] => [
  {
    id: 'foundations',
    title: 'Foundations',
    layer: 'intent',
    specimens: [
      { id: 'surfaces', title: 'Surfaces', view: () => <Swatches names={SURFACES} /> },
      { id: 'inks', title: 'Inks and rules', view: () => <Swatches names={INKS} /> },
      { id: 'signals', title: 'Signals', view: () => <Swatches names={SIGNALS} /> },
      {
        id: 'facets',
        title: 'Facets',
        view: () => (
          <div className="flex flex-col gap-4">
            <Swatches names={LAYER_ORDER.map((l) => `layer-${l}`)} />
            <Swatches names={LAYER_ORDER.map((l) => `tint-${l}`)} />
          </div>
        ),
      },
      {
        id: 'type',
        title: 'Type roles',
        view: () => (
          <div className="flex flex-col gap-2">
            {TYPE.map(([role, spec]) => (
              <div key={role} className="grid grid-cols-[96px_minmax(0,1fr)] items-baseline gap-3 sm:grid-cols-[96px_minmax(0,1fr)_160px]">
                <span className="t-mono-s">{role}</span>
                <span className="min-w-0">
                  <span className={role}>Agentic Engineering Language</span>
                </span>
                <span className="t-note max-sm:hidden">{spec}</span>
              </div>
            ))}
          </div>
        ),
      },
    ],
  },
  {
    id: 'atoms',
    title: 'Atoms',
    layer: 'architecture',
    specimens: [
      {
        id: 'kinds',
        title: 'KindIcon',
        view: () => (
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-4">
            {KIND_ORDER.map((k) => (
              <span key={k} className="t-body flex items-center gap-1.5">
                <KindIcon kind={k} />
                {kindLabel(k)}
              </span>
            ))}
          </div>
        ),
      },
      {
        id: 'ref',
        title: 'EntityRef',
        view: () => (
          <RefRow>
            {engine}
            <EntityRef kind="requirement" title="Code-free comprehension" href="#r" />
            <EntityRef kind="operation" title="ael check" mono href="#o" />
            <EntityRef kind="component" title="Networking" tone="forbid" href="#n" />
          </RefRow>
        ),
      },
      {
        id: 'stamp',
        title: 'Stamp',
        view: () => (
          <div className="flex flex-wrap items-center gap-1.5">
            <Stamp tone="direct">io</Stamp>
            <Stamp tone="inherited">pinned</Stamp>
            <Stamp tone="forbidden">network</Stamp>
          </div>
        ),
      },
      {
        id: 'rulemark',
        title: 'RuleMark, HazardSwatch, ForbidIcon',
        view: () => (
          <div className="flex flex-wrap items-center gap-3">
            <RuleMark rule="arch/forbidden-dep" severity="error" />
            <RuleMark rule="bind/unowned-file" severity="warning" />
            <RuleMark rule="arch/visibility" severity="error" waived />
            <RuleMark rule="spec/orphan" severity="warning" waived />
            <HazardSwatch />
            <ForbidIcon />
          </div>
        ),
      },
      {
        id: 'anchor',
        title: 'Anchor, FileLink',
        view: () => (
          <div className="flex flex-col items-start gap-2">
            <Anchor symbol="ael_engine::run_check" file="crates/ael-engine/src/lib.rs" start={12} end={40} pinned="signature" href="#a" />
            <Anchor file="src/ae.c" start={1} state="dirty" href="#b" />
            <Anchor state="unresolved" symbol="ael_engine::session::warm_cache" />
            <FileLink path="crates/ael-cli/src/render/check.rs" href="#c" />
          </div>
        ),
      },
      {
        id: 'swatch',
        title: 'LayerSwatch',
        view: () => (
          <div className="flex flex-wrap gap-4">
            {LAYER_ORDER.map((l) => (
              <span key={l} className="inline-flex items-center gap-1.5">
                <LayerSwatch layer={l} />
                <span className="t-label text-ink">{layerLabel(l)}</span>
              </span>
            ))}
          </div>
        ),
      },
    ],
  },
  {
    id: 'controls',
    title: 'Controls',
    layer: 'behavior',
    specimens: [
      { id: 'button', title: 'Button, IconButton, TextLink', view: () => <Buttons /> },
      { id: 'segmented', title: 'SegmentedControl, SegmentedToggles, MarksSwitch, ToggleButton', view: () => <Switches /> },
      { id: 'select', title: 'Select, InlineSelect', view: () => <Selects /> },
      { id: 'zoom', title: 'ZoomControls', view: () => <Zoom /> },
      {
        id: 'disclosure',
        title: 'Disclosure, FoldRow, DisclosureStrip',
        view: () => (
          <div className="flex flex-col gap-3">
            <Disclosure label="1 rejected alternative">
              <Prose text="Separate loops per thread would need cross-thread command handoff." />
            </Disclosure>
            <FoldRow label="History" figure="8 changes" summary="latest Dec 6 by alice">
              <div className="py-2">
                <Prose text="Introduced with the first engine release." />
              </div>
            </FoldRow>
            <DisclosureStrip
              label="Grounding"
              groups={[
                { id: 'code', label: 'code', content: <Anchor file="src/ae.c" start={1} end={48} /> },
                { id: 'referenced', label: 'referenced by', content: <RefRow>{engine}</RefRow> },
              ]}
            />
          </div>
        ),
      },
      { id: 'overlays', title: 'CommandPalette, Sheet', view: () => <Overlays onPalette={onPalette} /> },
    ],
  },
  {
    id: 'document',
    title: 'Document',
    reading: true,
    layer: 'reasoning',
    specimens: [
      {
        id: 'entity',
        title: 'EntityTitle',
        view: () => (
          <EntityTitle
            kind="component"
            title="AE event loop"
            id="component.event_loop"
            statement="Portable `epoll`/`kqueue`/`select` reactor driving all file and timer events."
          />
        ),
      },
      { id: 'passage', title: 'Passage', view: () => <Passages /> },
      {
        id: 'rows',
        title: 'Rows, NamedRows, Statements, MonoList',
        view: () => (
          <div>
            <Rows>
              <Row label="component">{engine}</Row>
              <Row label="mode">
                <span className="t-mono">async</span>
              </Row>
              <Row label="phases">
                <MonoList items={['idle', 'draining', 'closed']} />
              </Row>
            </Rows>
            <Group label="preconditions">
              <Statements items={['The spec compiles.', 'No other `ael pin` is running.']} />
            </Group>
            <Group label="errors">
              <NamedRows
                entries={{
                  SpecInvalid: 'The spec does not compile; nothing is checked.',
                  AnchorMissing: 'A bound symbol is gone from the source.',
                }}
              />
            </Group>
          </div>
        ),
      },
      {
        id: 'table',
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
              { id: 'via', header: 'via', cell: () => <EntityRef kind="operation" title="Check" href="#x" /> },
              { id: 'when', header: 'condition', type: 'note', cell: (r) => r.note },
            ]}
          />
        ),
      },
      {
        id: 'decision',
        title: 'DecisionCard, RuledBlock, Envelope',
        view: () => (
          <div className="flex flex-col gap-5">
            <DecisionCard
              heading={decision}
              statement="Use optional I/O threads only for socket reads, parsing, and reply writes."
              rationale="Socket syscalls dominate CPU at high connection counts; one main loop preserves lock-free atomicity."
              assumes={<EntityRef kind="assumption" title="Commands are short" href="#s" />}
              rejected={{ per_thread_event_loops: 'Would require cross-thread command handoff.' }}
            />
            <RuledBlock>
              <EntityRef kind="assumption" title="Commands are short" href="#s" />
              <RuledNote label="If broken">
                <Prose text="One slow command stalls every client." />
              </RuledNote>
            </RuledBlock>
            <Envelope title="Retire the legacy reactor">
              <Lane label="Base">
                <span className="t-mono">4601933</span>
              </Lane>
            </Envelope>
          </div>
        ),
      },
      {
        id: 'code',
        title: 'CodeBlock',
        view: () => (
          <CodeBlock
            start={3}
            lines={['int aeProcessEvents(void) {', '    connClose();', '    return 0;', '}']}
          />
        ),
      },
      {
        id: 'source',
        title: 'SourcePane',
        view: () => (
          <div className="flex h-[180px] flex-col border border-resting">
            <SourcePane
              label="src/ae.c"
              lines={['int aeProcessEvents(aeEventLoop *eventLoop, int flags) {', '    if (!flags) return 0;', '', '    connClose();', '    return 0;', '}']}
              selected={{ start: 2, end: 2 }}
              meta={{
                1: {
                  rail: 'accent',
                  before: (
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span className="t-caps text-secondary">Code</span>
                      <EntityRef kind="component" title="AE event loop" href="#e" />
                    </span>
                  ),
                },
                2: { rail: 'accent' },
                3: { rail: 'accent' },
                4: { rail: 'forbid', after: <RuleMark rule="arch/forbidden-dep" severity="error" /> },
                5: { rail: 'accent' },
                6: { rail: 'accent' },
              }}
            />
          </div>
        ),
      },
      {
        id: 'timeline',
        title: 'Timeline',
        view: () => (
          <Timeline
            thisYear={2026}
            entries={[
              { id: '4601933', date: '2026-12-06', event: 'amended', subject: 'Surface per-symbol ownership', author: 'alice', body: 'Contracts now name the owner of each symbol.', files: ['.ael/engine/engine.k'] },
              { id: '757b1c3', date: '2026-11-21', event: 'referenced', subject: 'Add a warm-versus-cold parity suite', author: 'bob' },
              { id: '43729ef', date: '2026-10-02', event: 'renamed', subject: 'Move language tests into pack crates', author: 'alice', formerly: 'component.checker' },
              { id: '2f1a0cd', date: '2025-08-14', event: 'introduced', subject: 'Draft the engine component', author: 'bob' },
            ]}
          />
        ),
      },
    ],
  },
  {
    id: 'feedback',
    title: 'Feedback',
    specimens: [
      {
        id: 'status',
        title: 'StatusPlate',
        view: () => (
          <div className="flex flex-col items-start gap-3">
            <StatusPlate status={{ kind: 'clean', waived: 2 }} />
            <StatusPlate status={{ kind: 'findings', errors: 1, warnings: 3 }} />
            <StatusPlate status={{ kind: 'blocked' }} labels={{ blocked: 'Spec is read-only' }} />
          </div>
        ),
      },
      { id: 'meter', title: 'Meter', view: () => <Meter value={412} total={1177} label="public symbols modelled" /> },
      {
        id: 'finding',
        title: 'Finding, FindingsButton',
        view: () => (
          <div className="flex flex-col gap-5">
            <Finding
              rule="arch/forbidden-dep"
              severity="error"
              message="`src/ae.c` imports `connection.h`, which `component.event_loop` forbids."
              where={
                <>
                  <EntityRef kind="component" title="AE event loop" href="#e" />
                  <Anchor file="src/ae.c" start={1} href="#l" />
                </>
              }
              details={[
                { label: 'Decisions', content: decision },
                { label: 'Fix in code', content: 'Route through an allowed intermediary.' },
              ]}
            />
            <Finding
              rule="bind/unowned-file"
              severity="warning"
              message="`src/legacy.c` has no owner."
              waiver={{ by: 'change.retire_legacy', reason: 'Removed in the next release.' }}
            />
            <div className="flex gap-3">
              <FindingsButton severity="error" label="errors: forbidden dep">
                forbidden dep
              </FindingsButton>
              <FindingsButton severity="warning" label="warnings: unowned file">
                unowned file
              </FindingsButton>
            </div>
          </div>
        ),
      },
      {
        id: 'messages',
        title: 'Banner, ErrorMessage',
        view: () => (
          <div className="flex flex-col gap-3">
            <Banner title="The spec has an error; parts of it may be missing" lines={['.ael/system.k:14: expected "}"']} />
            <ErrorMessage message="No workspace is served here." code="workspace_not_found" />
          </div>
        ),
      },
    ],
  },
  {
    id: 'map',
    title: 'Map',
    layer: 'architecture',
    specimens: [
      {
        id: 'node',
        title: 'NodeCard',
        view: () => (
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-3">
            <NodeCard kind="component" title="AEL Engine" />
            <NodeCard kind="requirement" title="Code drift grounding" selected />
            <NodeCard kind="component" title="Networking" forbidden />
            <NodeCard kind="interface" title="Daemon HTTP" external />
            <NodeCard kind="decision" title="Syntax trees only" spot="root" />
            <NodeCard kind="invariant" title="Deterministic check" spot="kept" />
            <NodeCard kind="state" title="Symbol index" spot="related" />
            <NodeCard kind="operation" title="ael check" mono hasFindings step={2} owner="AEL CLI" />
            <NodeCard
              kind="component"
              title="AEL Model"
              controls={
                <NodeCardButton kind="component" label="Expand AEL Model">
                  <ArrowsOutSimpleIcon size={14} aria-hidden />
                </NodeCardButton>
              }
            />
          </div>
        ),
      },
      {
        id: 'frame',
        title: 'NodeFrame',
        view: () => (
          <div className="relative h-[164px] max-w-[300px]">
            <NodeFrame
              kind="component"
              title="AEL Core Engine"
              className="absolute! inset-0"
              controls={
                <NodeCardButton kind="component" framed label="Collapse AEL Core Engine">
                  <ArrowsInSimpleIcon size={14} aria-hidden />
                </NodeCardButton>
              }
            />
            <NodeCard kind="component" title="AEL KCL" showKind={false} className="absolute!" style={{ left: 20, top: 44 }} />
            <NodeCard
              kind="component"
              title="Zod Schema Validator"
              lines={['Zod Schema', 'Validator']}
              showKind={false}
              className="absolute!"
              style={{ left: 134, top: 44 }}
            />
            <NodeCard
              kind="component"
              title="Packs"
              showKind={false}
              facts={{ text: '4 components', uses: 2, forbids: 1 }}
              className="absolute!"
              style={{ left: 20, top: 104 }}
            />
          </div>
        ),
      },
      {
        id: 'legend',
        title: 'EdgeLine, Legend',
        view: () => (
          <Legend>
            {(Object.keys(REL_LABEL) as Relation[]).map((r) => (
              <RelationLegendItem key={r} relation={r} />
            ))}
          </Legend>
        ),
      },
      {
        id: 'branch',
        title: 'BranchLabel',
        view: () => <BranchLabel name="main" dirty />,
      },
    ],
  },
  {
    id: 'derived',
    title: 'Derived',
    specimens: [
      { id: 'fields', title: 'TextField, TextArea, Checkbox', view: () => <Forms /> },
      { id: 'popups', title: 'Dialog, Menu, Tooltip', view: () => <Overlays onPalette={onPalette} /> },
    ],
  },
];

export function ChapterView({ chapter }: { chapter: Chapter }) {
  return (
    <section id={chapter.id} className="flex scroll-mt-4 flex-col gap-8">
      <RuledHeading title={chapter.title} layer={chapter.layer} />
      {chapter.specimens.map((s) => (
        <div key={s.id} id={`${chapter.id}.${s.id}`} className="flex scroll-mt-4 flex-col gap-3">
          <h3 className="t-mono-s">{s.title}</h3>
          <div className={chapter.reading ? 'reading' : undefined}>{s.view()}</div>
        </div>
      ))}
    </section>
  );
}
