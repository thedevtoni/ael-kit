'use client';
// Derived, not in AEL: a menu on the `Select` popup, a tooltip on the minimap's hover label, and a
// dialog on the command palette's surface.
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { Menu as BaseMenu } from '@base-ui/react/menu';
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import { XIcon } from '@phosphor-icons/react';
import type { ReactElement, ReactNode } from 'react';
import { Glide } from '../atoms/Glide.tsx';
import { POPUP } from '../controls/Select.tsx';

export type MenuItem =
  | {
      id: string;
      label: string;
      /** A 14px icon. */
      icon?: ReactNode;
      note?: string;
      disabled?: boolean;
      onSelect: () => void;
    }
  | { id: string; separator: true };

/** `trigger` must accept a ref and spread the props it is given (any button of this library). */
export function Menu({
  trigger,
  items,
  align = 'start',
}: {
  trigger: ReactElement<Record<string, unknown>>;
  items: readonly MenuItem[];
  align?: 'start' | 'end';
}) {
  return (
    <BaseMenu.Root>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner side="bottom" align={align} sideOffset={2} className="z-50">
          <BaseMenu.Popup className={`${POPUP} min-w-[160px] outline-none`}>
            <Glide source="highlighted" fill="bg-selection">
              {items.map((i) =>
                'separator' in i ? (
                  <BaseMenu.Separator key={i.id} className="my-1 h-px bg-resting" />
                ) : (
                  <BaseMenu.Item
                    key={i.id}
                    disabled={i.disabled}
                    onClick={i.onSelect}
                    className="t-body flex h-7 cursor-default items-center gap-2 px-3 outline-none data-disabled:text-tertiary pointer-coarse:h-10"
                  >
                    {i.icon !== undefined && (
                      <span aria-hidden className="flex shrink-0 text-secondary">
                        {i.icon}
                      </span>
                    )}
                    <span className="min-w-0 truncate">{i.label}</span>
                    {i.note !== undefined && (
                      <span className="t-note ml-auto shrink-0 pl-3">{i.note}</span>
                    )}
                  </BaseMenu.Item>
                ),
              )}
            </Glide>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

/** A short label on hover or focus. `trigger` keeps its own accessible name. */
export function Tooltip({
  trigger,
  children,
  side = 'bottom',
}: {
  trigger: ReactElement<Record<string, unknown>>;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
}) {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger delay={250} render={trigger} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={6} collisionPadding={8} className="z-50">
          <BaseTooltip.Popup className="surface-popup motion-popup t-body max-w-[320px] px-2 py-0.5">
            {children}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}

export function Dialog({
  open,
  onOpenChange,
  title,
  children,
  actions,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  /** Buttons at the foot, the primary one last. */
  actions?: ReactNode;
}) {
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-40 min-h-dvh bg-bar opacity-30 supports-[-webkit-touch-callout:none]:absolute" />
        <BaseDialog.Viewport className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto px-4 pt-12 pb-4">
          <BaseDialog.Popup className="surface-popup motion-popup relative flex w-[480px] max-w-full flex-col gap-3 p-4">
            <BaseDialog.Title className="t-subtitle pr-8">{title}</BaseDialog.Title>
            <div className="t-body flex flex-col gap-3">{children}</div>
            {actions !== undefined && (
              <div className="flex flex-wrap justify-end gap-1.5 pt-1">{actions}</div>
            )}
            <BaseDialog.Close
              aria-label="Close"
              className="absolute top-0 right-0 flex size-10 items-center justify-center text-secondary hover:text-ink"
            >
              <XIcon size={16} aria-hidden />
            </BaseDialog.Close>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
