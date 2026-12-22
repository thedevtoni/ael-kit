import './showcase.css';
import { FileTextIcon, WarningDiamondIcon, XIcon } from '@phosphor-icons/react';
import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BranchLabel,
  CommandPalette,
  type CommandItem,
  IconButton,
  InlineSelect,
  MarksSwitch,
  PageHeader,
  PanelHeader,
  SHELL,
  Sheet,
  StatusPlate,
  ThemeSync,
  ThemeToggle,
  TopBar,
  Tree,
  type TreeNode,
  useMedia,
  ViewTabs,
} from '../src/index.ts';
import { ENTITIES, RULES } from './data.ts';
import { ChapterView } from './chapter.tsx';
import { chapter as canvas } from './chapters/canvas.tsx';
import { chapter as charts } from './chapters/charts.tsx';
import { chapter as chat } from './chapters/chat.tsx';
import { chapter as data } from './chapters/data.tsx';
import { chapter as feedback } from './chapters/feedback.tsx';
import { chapter as forms } from './chapters/forms.tsx';
import { chapter as navigation } from './chapters/navigation.tsx';
import { chapter as pickers } from './chapters/pickers.tsx';
import { chapters } from './specimens.tsx';
import { MARKS, Workbench } from './workbench.tsx';

const ITEMS: CommandItem[] = [
  ...ENTITIES.map((e) => ({ id: e.id, title: e.title, kind: e.kind, meta: e.id, metaMono: true })),
  ...['src/ae.c', 'src/networking.c'].map((f) => ({
    id: `file:${f}`,
    title: f,
    mono: true,
    icon: <FileTextIcon size={14} />,
    meta: 'Edit contract',
  })),
  ...RULES.map((r) => ({
    id: `rule:${r}`,
    title: r,
    mono: true,
    icon: <WarningDiamondIcon size={14} />,
    meta: 'Health check',
  })),
];

const ADDED = [forms, pickers, feedback, navigation, data, charts, canvas, chat];

function App() {
  const [view, setView] = useState<'components' | 'map'>(
    location.hash === '#map' ? 'map' : 'components',
  );
  const [jump, setJump] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [ws, setWs] = useState('self');
  const [marks, setMarks] = useState<('health' | 'diff' | 'pinned')[]>([]);
  const compact = useMedia(`(max-width: ${SHELL.compactBelow - 1}px)`, false);
  const list = useMemo(() => [...chapters(() => setJump(true)), ...ADDED], []);
  const nav: TreeNode[] = list.map((c) => ({
    type: 'group',
    id: c.id,
    title: c.title,
    layer: c.layer,
    children: c.specimens.map((s) => ({
      type: 'item',
      id: `${c.id}.${s.id}`,
      title: s.title,
      kind: 'component',
    })),
  }));
  const [at, setAt] = useState<string>();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setJump(true);
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const go = (id: string) => {
    setAt(id);
    setDrawer(false);
    document.getElementById(id)?.scrollIntoView({ block: 'start' });
  };
  const tree = (
    <Tree label="Components" nodes={nav} current={at} defaultOpen={list.map((c) => c.id)} onSelect={go} />
  );
  return (
    <div className="flex h-dvh flex-col [--page-top:0px]">
      <ThemeSync />
      <header>
        <TopBar
          brand="AEL"
          compact={compact}
          onJump={() => setJump(true)}
          onMenu={compact ? () => setDrawer(true) : undefined}
          start={
            <>
              <InlineSelect
                label="Workspace"
                value={ws}
                onChange={setWs}
                items={['self', 'sqlite', 'redis', 'tokio'].map((v) => ({ value: v, label: v }))}
              />
              {!compact && <BranchLabel name="main" dirty />}
            </>
          }
          end={
            <>
              {!compact && <MarksSwitch onBar options={MARKS} value={marks} onChange={setMarks} />}
              <ThemeToggle className={compact ? 'touch-hit shrink-0 text-secondary' : undefined} />
              {marks.includes('health') && (
                <StatusPlate status={{ kind: 'findings', errors: 1, warnings: 0 }} compact tiny={compact} />
              )}
            </>
          }
        />
        <ViewTabs
          label="Views"
          current={view}
          onSelect={setView}
          tabs={[
            { id: 'components', label: 'Components' },
            { id: 'map', label: 'System map' },
          ]}
        />
      </header>
      {view === 'map' ? (
        <Workbench marks={marks} />
      ) : (
        <div className="flex min-h-0 flex-1">
          <nav
            aria-label="Explorer"
            className="flex shrink-0 flex-col border-resting border-r bg-panel max-lg:hidden"
            style={{ width: SHELL.explorer.preferred }}
          >
            <PanelHeader title="Explorer" />
            {tree}
          </nav>
          <main className="min-w-0 flex-1 overflow-y-auto">
            <div
              className="flex flex-col gap-12 py-6 pr-6 pl-10 max-lg:px-5"
              style={{ maxWidth: SHELL.main + 64 }}
            >
              <PageHeader title="Components" />
              {list.map((c) => (
                <ChapterView key={c.id} chapter={c} />
              ))}
            </div>
          </main>
        </div>
      )}
      <Sheet kind="left" label="Explorer" open={drawer} onClose={() => setDrawer(false)}>
        <PanelHeader
          title="Explorer"
          action={
            <IconButton label="Close explorer" size="large" onClick={() => setDrawer(false)}>
              <XIcon size={18} aria-hidden />
            </IconButton>
          }
        />
        {tree}
      </Sheet>
      <CommandPalette open={jump} onOpenChange={setJump} items={ITEMS} onPick={(item) => setAt(item.id)} />
    </div>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
