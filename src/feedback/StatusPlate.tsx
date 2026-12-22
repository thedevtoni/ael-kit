'use client';
import { CheckCircleIcon } from '@phosphor-icons/react';
import { HazardSwatch } from '../atoms/HazardSwatch.tsx';

export type Status =
  | { kind: 'clean'; waived?: number }
  | { kind: 'findings'; errors: number; warnings: number; waived?: number }
  | { kind: 'blocked' };

export interface StatusPlateProps {
  status: Status;
  /** What `clean` and `blocked` say. */
  labels?: { clean?: string; blocked?: string; blockedShort?: string };
  /** One line in on-bar colours, for the top bar. */
  compact?: boolean;
  /** Narrowest top bar: an icon when clean, counts when not, short band labels. */
  tiny?: boolean;
}

/** `1 error`, `2 errors`; undefined for zero, so a plate never says `0 warnings`. */
const countOf = (n: number, noun: string): string | undefined =>
  n === 0 ? undefined : `${n} ${noun}${n === 1 ? '' : 's'}`;

/**
 * The outcome of a check in one line. Severity is carried by form: errors on a hazard stripe,
 * warnings in an ink outline, clean as plain text with a check-circle. A blocked state is a
 * full-width hazard band with a label plate inset.
 */
export function StatusPlate({ status, labels = {}, compact = false, tiny = false }: StatusPlateProps) {
  const ink = compact ? 'text-on-bar' : 'text-ink';
  const { clean = 'All rules pass', blocked = 'Read-only' } = labels;
  switch (status.kind) {
    case 'blocked':
      return compact ? (
        <BarBand label={tiny ? (labels.blockedShort ?? blocked) : blocked} />
      ) : (
        <Band label={blocked} />
      );
    case 'clean':
      return (
        <p className="flex items-center gap-1.5 whitespace-nowrap">
          <CheckCircleIcon
            size={16}
            className={compact ? 'text-on-bar-secondary' : 'text-secondary'}
            aria-hidden
          />
          <span className={tiny ? 'sr-only' : `t-body ${ink}`}>{clean}</span>
          {!tiny && <Waived n={status.waived ?? 0} compact={compact} />}
        </p>
      );
    case 'findings': {
      const errors = countOf(status.errors, 'error');
      const warnings = countOf(status.warnings, 'warning');
      return (
        <p
          className="flex items-center gap-2 whitespace-nowrap"
          title={tiny ? [errors, warnings].filter(Boolean).join(', ') : undefined}
        >
          {errors !== undefined && (
            <span className="flex items-center gap-1.5">
              <HazardSwatch onBar={compact} />
              <span className={`t-strong ${ink}`}>{tiny ? String(status.errors) : errors}</span>
            </span>
          )}
          {warnings !== undefined && (
            <span
              className={`t-strong px-1.5 outline-[1.5px] -outline-offset-[1.5px] outline-solid ${compact ? 'text-on-bar outline-on-bar' : 'text-ink outline-ink'}`}
            >
              {tiny ? String(status.warnings) : warnings}
            </span>
          )}
          {!tiny && <Waived n={status.waived ?? 0} compact={compact} />}
        </p>
      );
    }
  }
}

function Waived({ n, compact }: { n: number; compact: boolean }) {
  if (n === 0) return null;
  return <span className={compact ? 't-note text-on-bar-secondary' : 't-note'}>{n} waived</span>;
}

/** The loudest thing in the system: stripe edge to edge, an ink-on-ground plate inset. */
function Band({ label }: { label: string }) {
  return (
    <div role="status" className="hazard w-full px-3 py-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 bg-ground px-3 py-2">
        <span className="t-caps text-ink">{label}</span>
      </div>
    </div>
  );
}

function BarBand({ label }: { label: string }) {
  return (
    <div role="status" className="hazard-on-bar px-1.5 py-1">
      <span className="t-caps block bg-on-bar px-1.5 text-bar">{label}</span>
    </div>
  );
}
