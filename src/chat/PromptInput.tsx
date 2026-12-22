'use client';
import { ArrowUpIcon, StopIcon } from '@phosphor-icons/react';
import { type KeyboardEvent, type ReactNode, type Ref, useImperativeHandle, useRef } from 'react';
import { Button } from '../controls/Button.tsx';
import { useCoarse } from '../theme/media.ts';
import { type Attachment, Attachments } from './Attachments.tsx';

/** The textarea and the copy of its text that sizes it wrap alike only with the same type and box. */
const TEXT =
  't-body col-start-1 row-start-1 min-w-0 max-h-[inherit] whitespace-pre-wrap wrap-break-word px-3 pt-2 pb-1 max-lg:text-[16px]';

/**
 * Where a message is written. Enter sends, Shift+Enter starts a line. `onSubmit` gets the trimmed
 * text; clearing `value` is the caller's. While `running` the send button stops instead, and the
 * next message can already be typed.
 */
export function PromptInput({
  value,
  onChange,
  onSubmit,
  running = false,
  onStop,
  disabled = false,
  tools,
  attachments = [],
  onRemoveAttachment,
  placeholder,
  maxHeight = 200,
  label = 'Message',
  submitLabel = 'Send',
  stopLabel = 'Stop',
  attachmentsLabel,
  removeLabel,
  ref,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (text: string) => void;
  running?: boolean;
  onStop?: () => void;
  disabled?: boolean;
  /** Controls at the lower left: attach, a model picker. */
  tools?: ReactNode;
  /** With at least one, a message without text can be sent. */
  attachments?: readonly Attachment[];
  onRemoveAttachment?: (id: string) => void;
  placeholder?: string;
  /** Pixels the text grows to before it scrolls. */
  maxHeight?: number;
  /** Accessible name of the textarea. */
  label?: string;
  submitLabel?: string;
  stopLabel?: string;
  attachmentsLabel?: string;
  removeLabel?: (name: string) => string;
  ref?: Ref<HTMLTextAreaElement>;
}) {
  const area = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => area.current as HTMLTextAreaElement, []);
  const coarse = useCoarse();

  const text = value.trim();
  const ready = !disabled && !running && (text !== '' || attachments.length > 0);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || e.shiftKey) return;
    // Enter that picks an IME candidate. Safari ends the composition first and leaves only 229.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    if (ready) onSubmit(text);
  };
  const remove = (id: string) => {
    onRemoveAttachment?.(id);
    // The chip takes its button with it, so focus goes to the text; on touch that would only
    // raise the keyboard.
    if (!coarse) area.current?.focus();
  };
  const action = running ? stopLabel : submitLabel;

  return (
    <div
      className={`flex min-w-0 flex-col border border-resting bg-ground outline-offset-1 outline-accent has-[textarea:focus-visible]:outline-2 ${disabled ? '' : 'hover:border-tertiary'}`}
    >
      {attachments.length > 0 && (
        <div className="px-2 pt-2">
          <Attachments
            items={attachments}
            label={attachmentsLabel}
            removeLabel={removeLabel}
            onRemove={onRemoveAttachment === undefined || disabled ? undefined : remove}
          />
        </div>
      )}
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)]" style={{ maxHeight }}>
        <div aria-hidden className={`${TEXT} invisible overflow-hidden`}>
          {/* The added newline gives a last empty line, and an empty value, their height. */}
          {`${value}\n`}
        </div>
        <textarea
          ref={area}
          rows={1}
          aria-label={label}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          enterKeyHint="send"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          className={`${TEXT} h-full w-full resize-none overflow-y-auto bg-transparent text-ink outline-none [--fade-size:16px] placeholder:text-tertiary disabled:text-tertiary`}
        />
      </div>
      <div className="flex items-end justify-between gap-2 p-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-1 self-center">{tools}</div>
        {/* One button that changes its act, only `aria-disabled` for want of text: focus stays. */}
        <Button
          variant="primary"
          aria-label={action}
          title={action}
          disabled={disabled}
          aria-disabled={!running && !ready}
          onClick={() => {
            if (running) onStop?.();
            else if (ready) {
              onSubmit(text);
              area.current?.focus();
            }
          }}
          className="size-7 shrink-0 justify-center px-0! aria-disabled:border-resting aria-disabled:bg-transparent aria-disabled:text-tertiary aria-disabled:active:scale-100 pointer-coarse:size-10!"
        >
          {running ? (
            <StopIcon size={12} weight="fill" aria-hidden />
          ) : (
            <ArrowUpIcon size={14} weight="bold" aria-hidden />
          )}
        </Button>
      </div>
    </div>
  );
}
