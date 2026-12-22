'use client';
import { ArrowDownIcon } from '@phosphor-icons/react';
import {
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Button } from '../controls/Button.tsx';
import { distanceToEnd, STICK_SLACK, sticksAfterScroll } from './stick.ts';

/**
 * The turns of a conversation, filling a flex column of a set height. It keeps to the end as the
 * content grows until the reader scrolls up or opens something in it, and takes hold again at the
 * end, on "Jump to latest", or when the reader sends a message.
 *
 * Screen readers hear that a reply has started and then the whole reply once, never its tokens.
 */
export function MessageList({
  children,
  streaming = false,
  label = 'Conversation',
  jumpLabel = 'Jump to latest',
  replyingLabel = 'Replying',
}: {
  children: ReactNode;
  /** A reply is awaited or being written; when it ends, the reply is read out. */
  streaming?: boolean;
  /** Accessible name. */
  label?: string;
  jumpLabel?: string;
  /** Read out when a reply starts. */
  replyingLabel?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const stuck = useRef(true);
  const lastTop = useRef(0);
  const lastSent = useRef<Element | undefined>(undefined);
  const [away, setAway] = useState(false);

  const toEnd = useCallback(() => {
    const el = scroller.current;
    if (el === null) return;
    stuck.current = true;
    el.scrollTop = el.scrollHeight;
    lastTop.current = el.scrollTop;
    setAway(false);
  }, []);

  // A resize observer runs after layout and before paint, so new text never flashes below the fold.
  useLayoutEffect(() => {
    const el = scroller.current;
    const inner = content.current;
    if (el === null || inner === null) return;
    const settle = () => {
      const sent = [...inner.querySelectorAll('[data-message="user"]')].at(-1);
      const justSent = sent !== lastSent.current;
      lastSent.current = sent;
      if (stuck.current || justSent || distanceToEnd(el) <= 1) toEnd();
      else setAway(distanceToEnd(el) > STICK_SLACK);
    };
    settle();
    const observer = new ResizeObserver(settle);
    observer.observe(el);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [toEnd]);

  const onScroll = () => {
    const el = scroller.current;
    if (el === null) return;
    stuck.current = sticksAfterScroll(stuck.current, lastTop.current, el);
    lastTop.current = el.scrollTop;
    setAway(!stuck.current && distanceToEnd(el) > STICK_SLACK);
  };
  // What the reader opens stays where they clicked instead of being scrolled past.
  const onClick = (e: MouseEvent) => {
    if (e.target instanceof Element && e.target.closest('[aria-expanded]') !== null) {
      stuck.current = false;
    }
  };

  const [spoken, setSpoken] = useState('');
  const was = useRef(false);
  useEffect(() => {
    if (was.current === streaming) return;
    was.current = streaming;
    const bodies = content.current?.querySelectorAll<HTMLElement>('[data-message-body]') ?? [];
    setSpoken(streaming ? replyingLabel : ([...bodies].at(-1)?.innerText ?? ''));
  }, [streaming, replyingLabel]);

  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col outline-offset-1 outline-accent has-[>[role=log]:focus-visible]:outline-2">
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scroller must take the arrow keys */}
      <div
        ref={scroller}
        role="log"
        aria-label={label}
        aria-live="off"
        tabIndex={0}
        onScroll={onScroll}
        onClick={onClick}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none"
      >
        <div ref={content} className="flex min-w-0 flex-col gap-2">
          {children}
        </div>
      </div>
      <p role="status" className="sr-only">
        {spoken}
      </p>
      {away && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center transition-opacity duration-150 ease-out starting:opacity-0">
          <Button
            variant="raised"
            className="pointer-events-auto pointer-coarse:h-10 pointer-coarse:px-3"
            onClick={() => {
              toEnd();
              // The button leaves with the click: the list takes the focus.
              scroller.current?.focus({ preventScroll: true });
            }}
          >
            <ArrowDownIcon size={12} aria-hidden />
            {jumpLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
