import { ArrowUpRightIcon, CaretDownIcon, CaretUpIcon, UsersIcon } from '@phosphor-icons/react';
import { useRef, useState } from 'react';
import { Canvas, type CanvasHandle } from '../../src/canvas/Canvas.tsx';
import {
  TreeCanvas,
  type TreeCanvasHandle,
  type TreeNodeState,
} from '../../src/canvas/TreeCanvas.tsx';
import type { CanvasView } from '../../src/canvas/view.ts';
import { Button, TextLink } from '../../src/controls/Button.tsx';
import type { Chapter } from '../chapter.tsx';

const STOPS = [
  { id: 'intake', title: 'Intake', note: 'Dock 1', x: 0, y: 0 },
  { id: 'sorting', title: 'Sorting', note: 'Hall A', x: 260, y: 90 },
  { id: 'cold', title: 'Cold store', note: 'Hall B', x: 520, y: 0 },
  { id: 'packing', title: 'Packing', note: 'Hall C', x: 520, y: 200 },
  { id: 'dispatch', title: 'Dispatch', note: 'Dock 4', x: 800, y: 110 },
];
const STOP = { w: 176, h: 72 };

function Floor() {
  const canvas = useRef<CanvasHandle>(null);
  const [view, setView] = useState<CanvasView>();
  const [picked, setPicked] = useState('sorting');
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <Button onClick={() => canvas.current?.fit()}>Fit</Button>
        <Button
          onClick={() => {
            setPicked('dispatch');
            canvas.current?.reveal({ x: 800, y: 110, ...STOP });
          }}
        >
          Find dispatch
        </Button>
        {view !== undefined && (
          <span className="t-mono-s" data-view>
            {Math.round(view.x)}, {Math.round(view.y)}
          </span>
        )}
      </div>
      <Canvas
        ref={canvas}
        label="Warehouse floor"
        width={976}
        height={272}
        view={view}
        onViewChange={setView}
        className="h-[320px] border border-resting"
      >
        <svg aria-hidden width={976} height={272} className="absolute inset-0">
          <path
            d="M 176 36 H 218 V 126 H 260 M 436 126 H 478 V 36 H 520 M 478 126 V 236 H 520 M 696 36 H 748 V 146 H 800 M 696 236 H 748 V 146"
            className="fill-none stroke-rail"
            strokeWidth={1.25}
          />
        </svg>
        {STOPS.map((s) => (
          <div
            key={s.id}
            className={`absolute flex flex-col border bg-raised ${picked === s.id ? 'border-accent outline-1 outline-accent' : 'border-resting'}`}
            style={{ left: s.x, top: s.y, width: STOP.w, height: STOP.h }}
          >
            <button
              type="button"
              aria-pressed={picked === s.id}
              onClick={() => setPicked(s.id)}
              className="t-strong min-h-0 flex-1 px-3 text-left hover:bg-selection"
            >
              {s.title}
            </button>
            <span className="flex items-center justify-between border-resting border-t px-3 py-1">
              <span className="t-note">{s.note}</span>
              <TextLink href={`#${s.id}`}>Plan</TextLink>
            </span>
          </div>
        ))}
      </Canvas>
    </div>
  );
}

interface Unit {
  id: string;
  title: string;
  note?: string;
  children?: Unit[];
}

const unit = (title: string, note?: string, children?: Unit[]): Unit => ({
  id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  title,
  note,
  children,
});

const ORG = unit('Harbour Works', undefined, [
  unit('Operations', 'Head of operations', [
    unit('Quay crew', 'Shift lead', [
      unit('Crane operator', 'Two shifts'),
      unit('Signaller', 'Day shift'),
      unit('Rigger', 'Day shift'),
      unit('Stevedore', 'Two shifts'),
      unit('Deckhand', 'Night shift'),
    ]),
    unit('Yard', 'Yard manager', [
      unit('Dispatcher', 'Day shift'),
      unit('Forklift driver', 'Two shifts'),
    ]),
    unit('Gate', 'Gate supervisor'),
  ]),
  unit('Engineering', 'Chief engineer', [
    unit('Electrical', 'Senior electrician'),
    unit('Hydraulics', 'Senior fitter'),
    unit('Workshop', 'Workshop lead'),
  ]),
  unit('Planning', 'Head of planning', [
    unit('Berth planner', 'Day shift'),
    unit('Tide analyst', 'Part time'),
  ]),
  unit('Finance', 'Controller'),
  unit('People', 'Head of people', [unit('Recruiter', 'Part time'), unit('Trainer', 'Contract')]),
]);

const orgSize = (u: Unit) => (u === ORG ? { w: 176, h: 56 } : { w: 224, h: 88 });

const foldable = (u: Unit): string[] => [
  ...(u.children === undefined ? [] : [u.id]),
  ...(u.children ?? []).flatMap(foldable),
];

const frame = (s: TreeNodeState) =>
  `size-full border bg-raised hover:bg-selection ${s.selected ? 'border-accent outline-1 outline-accent' : s.open ? 'border-ink' : 'border-resting'}`;

function UnitCard({ unit: u, state }: { unit: Unit; state: TreeNodeState }) {
  const Caret = state.open ? CaretUpIcon : CaretDownIcon;
  if (u === ORG) {
    return (
      <span className={`${frame(state)} t-subtitle flex items-center justify-center`}>{u.title}</span>
    );
  }
  const n = u.children?.length ?? 0;
  return (
    <span className={`${frame(state)} flex flex-col`}>
      <span className="flex min-h-0 flex-1 flex-col justify-center px-3">
        <span className="t-strong truncate">{u.title}</span>
        <span className="t-note truncate">{u.note}</span>
      </span>
      <span className="flex h-8 items-center gap-1.5 border-resting border-t px-3">
        <UsersIcon size={14} aria-hidden className="text-secondary" />
        <span className="t-note">{n === 0 ? 'No reports' : n === 1 ? '1 report' : `${n} reports`}</span>
        {state.folds ? (
          <Caret size={14} aria-hidden className="ml-auto text-secondary" />
        ) : (
          <a
            href={`#${u.id}`}
            aria-label={`Open ${u.title}`}
            className="touch-hit ml-auto text-secondary hover:text-ink"
          >
            <ArrowUpRightIcon size={14} aria-hidden />
          </a>
        )}
      </span>
    </span>
  );
}

function OrgChart() {
  const canvas = useRef<TreeCanvasHandle>(null);
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set([ORG.id]));
  const [selected, setSelected] = useState<string>();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5">
        <Button onClick={() => setOpen(new Set(foldable(ORG)))}>Open all</Button>
        <Button
          onClick={() => {
            setSelected('deckhand');
            canvas.current?.reveal('deckhand');
          }}
        >
          Find deckhand
        </Button>
      </div>
      <TreeCanvas
        ref={canvas}
        label="Departments"
        root={ORG}
        size={orgSize}
        arrangement="stacked"
        open={open}
        onOpenChange={setOpen}
        selected={selected}
        onSelect={(u) => setSelected(u.children === undefined ? u.id : undefined)}
        onReset={() => {
          setOpen(new Set([ORG.id]));
          setSelected(undefined);
          canvas.current?.fit();
        }}
        className="h-[480px] border border-resting"
      >
        {(u, state) => <UnitCard unit={u} state={state} />}
      </TreeCanvas>
    </div>
  );
}

const PARTS = unit('Pump station', '1', [
  unit('Pump', '2', [
    unit('Impeller', '2'),
    unit('Shaft', '2', [unit('Bearing', '4'), unit('Seal', '4')]),
    unit('Casing', '2'),
  ]),
  unit('Motor', '2'),
  unit('Control cabinet', '1', [unit('Relay', '6'), unit('Breaker', '3')]),
]);

const partSize = (u: Unit) => ({ w: Math.max(72, u.title.length * 7 + 48), h: 28 });

function Parts() {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(foldable(PARTS)));
  return (
    <TreeCanvas
      label="Parts"
      root={PARTS}
      size={partSize}
      gap={{ x: 12, drop: 32 }}
      open={open}
      onOpenChange={setOpen}
      className="h-[320px] border border-resting"
    >
      {(u, state) => (
        <span
          className={`flex size-full items-center justify-between gap-2 border bg-raised px-2 ${state.folds ? 'hover:bg-selection' : ''} ${state.open ? 'border-ink' : 'border-resting'}`}
        >
          <span className="t-body truncate">{u.title}</span>
          <span className="t-mono-s">{state.folds && !state.open ? '+' : u.note}</span>
        </span>
      )}
    </TreeCanvas>
  );
}

export const chapter: Chapter = {
  id: 'canvas',
  title: 'Canvas',
  specimens: [
    { id: 'canvas', title: 'Canvas', view: () => <Floor /> },
    { id: 'tree-stacked', title: 'TreeCanvas, stacked', view: () => <OrgChart /> },
    { id: 'tree-tidy', title: 'TreeCanvas, tidy', view: () => <Parts /> },
  ],
};
