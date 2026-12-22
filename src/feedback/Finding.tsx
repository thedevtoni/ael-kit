'use client';
import { ArrowRightIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { Prose } from '../atoms/Prose.tsx';
import { RuleMark, type Severity } from '../atoms/RuleMark.tsx';
import { Lane } from '../layout/layout.tsx';

/**
 * One finding as a block, not a box: the rule's mark on the first line, everything else on the
 * 96px label lane under it.
 */
export function Finding({
  rule,
  severity,
  message,
  where,
  waiver,
  details = [],
}: {
  rule: string;
  severity: Severity;
  /** Backticks set mono. */
  message: string;
  /** What it is about and where: an `EntityRef`, an `Anchor`, on one line. */
  where?: ReactNode;
  /** What waived it: the mark is struck and the reason shown. */
  waiver?: { by: string; reason: string };
  /** Labelled lines under it: a fix, the decisions behind the rule, whom to ask. */
  details?: readonly { label: string; content: ReactNode }[];
}) {
  return (
    <article className="flex flex-col gap-1.5">
      <div className="flex items-center gap-3">
        <RuleMark rule={rule} severity={severity} waived={waiver !== undefined} />
      </div>
      <Lane>
        <Prose
          text={message}
          className={waiver !== undefined ? 't-body text-secondary' : 't-body'}
        />
        {where !== undefined && (
          <div className="flex flex-wrap items-baseline gap-x-3">{where}</div>
        )}
      </Lane>
      {waiver !== undefined && (
        <Lane label="Waived by">
          <span className="t-mono">{waiver.by}</span>
          <Prose text={waiver.reason} />
        </Lane>
      )}
      {details.map((d) => (
        <Lane key={d.label} label={d.label}>
          {typeof d.content === 'string' ? <Prose text={d.content} /> : d.content}
        </Lane>
      ))}
    </article>
  );
}

/** A verdict chip on a passage: hazard-edged for errors, ink-outlined for warnings. Opens them. */
export function FindingsButton({
  severity,
  label,
  children,
  onOpen,
}: {
  severity: Severity;
  /** The full wording, for assistive tech ("errors: broken anchor"). */
  label: string;
  children: ReactNode;
  onOpen?: () => void;
}) {
  const error = severity === 'error';
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onOpen}
      className={`touch-hit relative inline-flex h-5 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap pr-1.5 text-[12px] leading-4 text-ink transition-colors duration-100 ${error ? 'pl-0' : 'border-[1.5px] border-ink pl-1.5'} hover:bg-panel aria-pressed:bg-selection`}
    >
      {error && <span aria-hidden className="hazard h-5 w-2.5 shrink-0" />}
      <span>{children}</span>
      <ArrowRightIcon size={12} aria-hidden className="shrink-0 opacity-70" />
    </button>
  );
}
