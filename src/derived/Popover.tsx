'use client';
// Derived, not in AEL: free content on the `Menu` surface.
import { Popover as Base } from '@base-ui/react/popover';
import type { ReactElement, ReactNode } from 'react';

/** `trigger` must accept a ref and spread the props it is given (any button of this library). */
export function Popover({
  trigger,
  label,
  children,
  align = 'start',
  open,
  onOpenChange,
}: {
  trigger: ReactElement<Record<string, unknown>>;
  /** Accessible name of the popup. */
  label: string;
  children: ReactNode;
  align?: 'start' | 'end';
  /** Only to open or close it from outside or from its content; it keeps its own state without. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  return (
    <Base.Root open={open} onOpenChange={(next) => onOpenChange?.(next)}>
      <Base.Trigger render={trigger} />
      <Base.Portal>
        <Base.Positioner
          side="bottom"
          align={align}
          sideOffset={2}
          collisionPadding={8}
          className="z-50"
        >
          <Base.Popup
            aria-label={label}
            className="surface-popup motion-popup min-w-[var(--anchor-width)] max-w-[min(360px,calc(100vw-16px))]"
          >
            {/* Scrolls inside, as a scroller's edge fade would clip the surface's shadow. */}
            <div className="t-body max-h-[min(440px,var(--available-height))] overflow-y-auto p-3">
              {children}
            </div>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
