import { ArrowClockwiseIcon, CheckIcon, CopyIcon, PaperclipIcon } from '@phosphor-icons/react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { type Attachment, Attachments } from '../../src/chat/Attachments.tsx';
import { formatDuration } from '../../src/chat/duration.ts';
import { Message, MessageText } from '../../src/chat/Message.tsx';
import { MessageList } from '../../src/chat/MessageList.tsx';
import { PromptInput } from '../../src/chat/PromptInput.tsx';
import { Suggestions } from '../../src/chat/Suggestions.tsx';
import { ToolCall, type ToolStatus } from '../../src/chat/ToolCall.tsx';
import { IconButton } from '../../src/controls/Button.tsx';
import { InlineSelect } from '../../src/controls/Select.tsx';
import { CodeBlock } from '../../src/document/CodeLines.tsx';
import type { Chapter } from '../chapter.tsx';

const FILES: readonly Attachment[] = [
  { id: 'log', name: 'deploy-1204.log', note: '18 KB' },
  { id: 'config', name: 'checkout-service.staging.values.yaml', note: '3 KB' },
];

const QUERY = `{
  "service": "checkout",
  "window": "13:30-14:00",
  "metric": "http.server.duration.p95"
}`;

const REPLY = [
  'The slowdown starts at 13:42, two minutes after release `1204` went out. Median latency is flat; only the slowest tenth of requests moved, from 180 ms to 940 ms.',
  'All of the slow requests wait for a database connection. The release lowered `pool.max` from 40 to 10, so under load requests queue for a free one.',
  'I would set `pool.max` back to 40 and release again. If the smaller pool was meant to protect the database, 25 keeps the queue empty at the traffic of the last week.',
  'Two things to watch after the release: the number of open connections, which should settle near 22, and the queue time, which should return to zero within a minute.',
].join('\n\n');

interface Turn {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  time: string;
  files?: readonly Attachment[];
  tool?: ToolStatus;
}

const FIRST: readonly Turn[] = [
  { id: 1, role: 'user', time: '14:02', text: 'Did anything change in checkout today?' },
  {
    id: 2,
    role: 'assistant',
    time: '14:02',
    text: 'One release: `1204` at 13:40. It updates the payment client and changes the connection pool.',
  },
];

function Copy({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <IconButton
      label={copied ? 'Copied' : 'Copy'}
      onClick={() => void navigator.clipboard.writeText(text).then(() => setCopied(true))}
    >
      {copied ? <CheckIcon size={14} aria-hidden /> : <CopyIcon size={14} aria-hidden />}
    </IconButton>
  );
}

/** Text alone goes in as a string; with a tool or files before it, as blocks. */
function body(t: Turn, streaming: boolean): ReactNode {
  const files = t.files ?? [];
  if (t.tool === undefined && files.length === 0) return t.text;
  return (
    <>
      {t.tool !== undefined && (
        <ToolCall
          name="query_metrics"
          status={t.tool}
          duration={t.tool === 'done' ? formatDuration(1240) : undefined}
        >
          {QUERY}
        </ToolCall>
      )}
      <Attachments items={files} />
      {t.text !== '' && <MessageText text={t.text} streaming={streaming} />}
    </>
  );
}

function Conversation() {
  const [turns, setTurns] = useState(FIRST);
  const [draft, setDraft] = useState('');
  const [files, setFiles] = useState<readonly Attachment[]>([]);
  const [model, setModel] = useState('fast');
  const [running, setRunning] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const nextId = useRef(3);
  useEffect(() => () => clearTimeout(timer.current), []);

  const patch = (id: number, change: (t: Turn) => Partial<Turn>) =>
    setTurns((all) => all.map((t) => (t.id === id ? { ...t, ...change(t) } : t)));
  const reply = (id: number) => {
    setRunning(true);
    const write = (at: number) => {
      patch(id, () => ({ text: REPLY.slice(0, at), tool: 'done' }));
      if (at >= REPLY.length) setRunning(false);
      else timer.current = setTimeout(() => write(at + 6), 30);
    };
    timer.current = setTimeout(() => {
      patch(id, () => ({ tool: 'running' }));
      timer.current = setTimeout(() => write(6), 1200);
    }, 600);
  };
  const send = (text: string) => {
    const id = nextId.current;
    nextId.current += 2;
    setTurns((all) => [
      ...all,
      { id, role: 'user', time: '14:05', text, files },
      { id: id + 1, role: 'assistant', time: '14:05', text: '' },
    ]);
    setDraft('');
    setFiles([]);
    reply(id + 1);
  };
  const stop = () => {
    clearTimeout(timer.current);
    setRunning(false);
    patch(nextId.current - 1, (t) => ({
      text: t.text === '' ? 'Stopped' : t.text,
      tool: t.tool === 'running' ? 'failed' : t.tool,
    }));
  };
  const retry = (id: number) => {
    patch(id, () => ({ text: '', tool: undefined }));
    reply(id);
  };

  return (
    <div className="flex h-[520px] flex-col gap-3 border border-resting p-3">
      <MessageList streaming={running}>
        {turns.map((t, i) => (
          <Message
            key={t.id}
            role={t.role}
            time={t.time}
            streaming={running && i === turns.length - 1}
            actions={
              t.role === 'assistant' ? (
                <>
                  <Copy text={t.text} />
                  {t.id === nextId.current - 1 && t.id > 2 && (
                    <IconButton label="Retry" onClick={() => retry(t.id)}>
                      <ArrowClockwiseIcon size={14} aria-hidden />
                    </IconButton>
                  )}
                </>
              ) : undefined
            }
          >
            {body(t, running && i === turns.length - 1)}
          </Message>
        ))}
      </MessageList>
      {turns.length === FIRST.length && (
        <Suggestions
          items={['Why is checkout slow since 13:40?', 'Compare with yesterday', 'Draft a rollback note']}
          onSelect={(text) => {
            setDraft(text);
            input.current?.focus();
          }}
        />
      )}
      <PromptInput
        ref={input}
        value={draft}
        onChange={setDraft}
        onSubmit={send}
        running={running}
        onStop={stop}
        placeholder="Ask about a service"
        attachments={files}
        onRemoveAttachment={(id) => setFiles((all) => all.filter((f) => f.id !== id))}
        tools={
          <>
            <IconButton label="Attach files" onClick={() => setFiles(FILES)}>
              <PaperclipIcon size={14} aria-hidden />
            </IconButton>
            <InlineSelect
              label="Model"
              variant="mono"
              value={model}
              onChange={setModel}
              items={[
                { value: 'fast', label: 'fast' },
                { value: 'thorough', label: 'thorough' },
              ]}
            />
          </>
        }
      />
    </div>
  );
}

function Prompts() {
  const [draft, setDraft] = useState('Compare the two releases and list what changed in the pool settings.');
  const [files, setFiles] = useState(FILES);
  const none = () => {};
  return (
    <div className="flex max-w-[560px] flex-col gap-4">
      <PromptInput label="Empty" value="" onChange={none} onSubmit={none} placeholder="Ask about a service" />
      <PromptInput
        label="With files"
        value={draft}
        onChange={setDraft}
        onSubmit={() => setDraft('')}
        attachments={files}
        onRemoveAttachment={(id) => setFiles((all) => all.filter((f) => f.id !== id))}
      />
      <PromptInput label="Running" value="" onChange={none} onSubmit={none} running />
      <PromptInput label="Disabled" value="" onChange={none} onSubmit={none} disabled placeholder="Read only" />
    </div>
  );
}

const retryAction = (
  <IconButton label="Retry">
    <ArrowClockwiseIcon size={14} aria-hidden />
  </IconButton>
);

export const chapter: Chapter = {
  id: 'chat',
  title: 'Chat',
  specimens: [
    { id: 'conversation', title: 'MessageList, PromptInput, Suggestions', view: () => <Conversation /> },
    { id: 'prompt', title: 'PromptInput', view: () => <Prompts /> },
    {
      id: 'message',
      title: 'Message',
      view: () => (
        <div className="flex flex-col gap-2">
          <Message role="user" time="14:02">
            {'Which setting did `1204` change?\nOnly the ones that matter for latency.'}
          </Message>
          <Message
            role="assistant"
            author="Release helper"
            time="14:02"
            actions={
              <>
                <Copy text="pool.max" />
                {retryAction}
              </>
            }
          >
            <p>One setting, in the staging and production values:</p>
            <CodeBlock start={12} lines={['pool:', '  max: 10', '  idleTimeout: 30s']} />
          </Message>
          <Message role="assistant" streaming>
            {'The release lowered `pool.max` from 40 to'}
          </Message>
          <Message role="assistant" streaming />
          <Message
            role="assistant"
            error="The connection closed before the reply was complete."
            actions={retryAction}
          >
            The slowdown starts at 13:42, two minutes
          </Message>
        </div>
      ),
    },
    {
      id: 'tool',
      title: 'ToolCall',
      view: () => (
        <div className="flex flex-col gap-1">
          <ToolCall name="query_metrics" status="done" duration={formatDuration(1240)} defaultOpen>
            {QUERY}
          </ToolCall>
          <ToolCall name="read_release" status="done" duration={formatDuration(340)} />
          <ToolCall name="compare_configuration" status="running" duration={formatDuration(12_000)} />
          <ToolCall name="open_rollback" status="failed" duration={formatDuration(125_000)}>
            <p className="t-body">Release 1203 is no longer in the registry.</p>
          </ToolCall>
        </div>
      ),
    },
    {
      id: 'suggestions',
      title: 'Suggestions',
      view: () => (
        <Suggestions
          items={[
            'Summarise the incident',
            'Who is on call?',
            'List every service that reads from the orders database and its pool size',
          ]}
          onSelect={() => {}}
        />
      ),
    },
  ],
};
