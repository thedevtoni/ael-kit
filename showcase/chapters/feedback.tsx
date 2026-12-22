import { ArrowClockwiseIcon, TrayIcon } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { Button, type ButtonVariant } from '../../src/controls/Button.tsx';
import { TextField } from '../../src/derived/fields.tsx';
import { Popover } from '../../src/derived/Popover.tsx';
import { ConfirmDialog } from '../../src/feedback/ConfirmDialog.tsx';
import { EmptyState } from '../../src/feedback/EmptyState.tsx';
import { Skeleton, SkeletonBlock } from '../../src/feedback/Skeleton.tsx';
import { Spinner } from '../../src/feedback/Spinner.tsx';
import { ToastProvider, useToast } from '../../src/feedback/Toast.tsx';
import { Lane } from '../../src/layout/layout.tsx';
import type { Chapter } from '../chapter.tsx';

const later = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

function Toasts() {
  const { show, close } = useToast();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button onClick={() => show({ title: 'Draft saved' })}>Title</Button>
      <Button
        onClick={() =>
          show({ title: 'Export ready', description: '1,204 rows, as a CSV file of 312 KB.' })
        }
      >
        Description
      </Button>
      <Button
        onClick={() =>
          show({
            title: 'Report archived',
            action: { label: 'Undo', onClick: () => show({ title: 'Report restored' }) },
          })
        }
      >
        Action
      </Button>
      <Button
        onClick={() =>
          show({
            tone: 'error',
            title: 'The import stopped at row 88',
            description: 'The date column holds “31 June”.',
            action: { label: 'Open row', onClick: () => {} },
          })
        }
      >
        Error
      </Button>
      <Button onClick={() => show({ title: 'Offline', timeout: 0 })}>Stays</Button>
      <Button variant="quiet" onClick={() => close()}>
        Dismiss all
      </Button>
    </div>
  );
}

function Confirms() {
  const { show } = useToast();
  const [ask, setAsk] = useState<'plain' | 'slow' | 'fails'>();
  const [last, setLast] = useState(ask);
  const open = (kind: 'plain' | 'slow' | 'fails') => {
    setAsk(kind);
    setLast(kind);
  };
  const confirm = {
    plain: () => show({ title: 'Report deleted' }),
    slow: () => later(1500).then(() => show({ title: 'Report deleted' })),
    fails: async () => {
      await later(800);
      show({ tone: 'error', title: 'The report is open in another window' });
      throw new Error('locked');
    },
  };
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => open('plain')}>Confirm</Button>
      <Button onClick={() => open('slow')}>Takes a while</Button>
      <Button onClick={() => open('fails')}>Fails</Button>
      <ConfirmDialog
        open={ask !== undefined}
        onOpenChange={(next) => {
          if (!next) setAsk(undefined);
        }}
        title="Delete the report?"
        confirmLabel="Delete"
        cancelLabel="Keep"
        onConfirm={confirm[last ?? 'plain']}
      >
        <p>Its 14 comments go with it.</p>
      </ConfirmDialog>
    </div>
  );
}

function Popovers() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Weekly summary');
  const [draft, setDraft] = useState(name);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Popover trigger={<Button>Details</Button>} label="Details">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4">
          <dt className="t-label">Created</dt>
          <dd>12 March</dd>
          <dt className="t-label">Rows</dt>
          <dd>1,204</dd>
        </dl>
      </Popover>
      <Popover
        trigger={<Button>Rename</Button>}
        label="Rename"
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setDraft(name);
        }}
      >
        <form
          className="flex w-[240px] flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            setName(draft);
            setOpen(false);
          }}
        >
          <TextField label="Name" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="flex justify-end">
            <Button variant="primary" type="submit">
              Rename
            </Button>
          </div>
        </form>
      </Popover>
      <span className="t-body">{name}</span>
    </div>
  );
}

const VARIANTS: ButtonVariant[] = ['outline', 'raised', 'quiet', 'text', 'primary'];

function LoadingButtons() {
  const [saving, setSaving] = useState(false);
  const [saves, setSaves] = useState(0);
  useEffect(() => {
    if (!saving) return;
    const timer = setTimeout(() => setSaving(false), 1500);
    return () => clearTimeout(timer);
  }, [saving]);
  return (
    <div className="flex flex-col gap-3">
      {VARIANTS.map((v) => (
        <Lane key={v} label={v}>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant={v}>Save changes</Button>
            <Button variant={v} loading>
              Save changes
            </Button>
          </div>
        </Lane>
      ))}
      <Lane label="press">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="raised"
            loading={saving}
            onClick={() => {
              setSaving(true);
              setSaves((n) => n + 1);
            }}
          >
            <ArrowClockwiseIcon size={12} aria-hidden />
            Refresh
          </Button>
          <span className="t-note">{saves}</span>
        </div>
      </Lane>
    </div>
  );
}

export const chapter: Chapter = {
  id: 'messages',
  title: 'Messages and waiting',
  specimens: [
    {
      id: 'toast',
      title: 'ToastProvider, useToast',
      derived: true,
      view: () => (
        <ToastProvider>
          <Toasts />
        </ToastProvider>
      ),
    },
    {
      id: 'confirm',
      title: 'ConfirmDialog',
      derived: true,
      view: () => (
        <ToastProvider>
          <Confirms />
        </ToastProvider>
      ),
    },
    { id: 'popover', title: 'Popover', derived: true, view: () => <Popovers /> },
    { id: 'loading', title: 'Button loading', derived: true, view: () => <LoadingButtons /> },
    {
      id: 'skeleton',
      title: 'Skeleton, SkeletonBlock, Spinner',
      derived: true,
      view: () => (
        <div className="flex flex-col gap-5">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-3">
              <Skeleton width={160} />
              <Skeleton lines={3} />
            </div>
            <div className="flex gap-3">
              <SkeletonBlock width={72} height={72} />
              <div className="min-w-0 flex-1">
                <Skeleton lines={3} />
              </div>
            </div>
          </div>
          <Spinner label="Loading" />
        </div>
      ),
    },
    {
      id: 'empty',
      title: 'EmptyState',
      derived: true,
      view: () => (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="border border-resting">
            <EmptyState
              title="No reports yet"
              icon={<TrayIcon size={20} />}
              note="Reports you create or receive are listed here."
              action={<Button>New report</Button>}
            />
          </div>
          <div className="flex flex-col justify-center border border-resting">
            <EmptyState title="Nothing matches “quarter”" />
          </div>
        </div>
      ),
    },
  ],
};
