'use client';
import { MinusIcon, PlusIcon } from '@phosphor-icons/react';

const BUTTON =
  'touch-hit t-label flex h-7 min-w-7 items-center justify-center px-1.5 text-ink hover:bg-selection transition-transform duration-100 ease-out active:scale-[0.97] disabled:active:scale-100 focus-visible:outline-2 focus-visible:outline-accent disabled:text-tertiary pointer-coarse:h-9 pointer-coarse:min-w-9';

/** A canvas's zoom: out, the figure, in, fit and reset, in one hairline frame. */
export function ZoomControls({
  zoom,
  min,
  max,
  onIn,
  onOut,
  onFit,
  onReset,
  className = '',
}: {
  /** 1 is 100%. */
  zoom: number;
  min: number;
  max: number;
  onIn: () => void;
  onOut: () => void;
  onFit?: () => void;
  onReset?: () => void;
  /** Placement (`absolute top-3 right-3`). */
  className?: string;
}) {
  return (
    <div
      role="toolbar"
      aria-label="Zoom"
      className={`inline-flex items-center border border-resting bg-raised/95 ${className}`}
    >
      <button
        type="button"
        aria-label="Zoom out"
        title="Zoom out"
        onClick={onOut}
        disabled={zoom <= min}
        className={BUTTON}
      >
        <MinusIcon size={14} aria-hidden />
      </button>
      <span className="t-note w-10 text-center tabular-nums" aria-live="polite">
        {Math.round(zoom * 100)}%
      </span>
      <button
        type="button"
        aria-label="Zoom in"
        title="Zoom in"
        onClick={onIn}
        disabled={zoom >= max}
        className={BUTTON}
      >
        <PlusIcon size={14} aria-hidden />
      </button>
      {onFit !== undefined && (
        <button type="button" onClick={onFit} className={`${BUTTON} border-resting border-l`}>
          Fit
        </button>
      )}
      {onReset !== undefined && (
        <button type="button" onClick={onReset} className={`${BUTTON} border-resting border-l`}>
          Reset
        </button>
      )}
    </div>
  );
}
