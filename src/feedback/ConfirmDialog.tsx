'use client';
// Derived, not in AEL: a question that has to be answered, on the `Dialog` surface. A click
// outside does not close it.
import { AlertDialog } from '@base-ui/react/alert-dialog';
import { type ReactNode, useState } from 'react';
import { Button } from '../controls/Button.tsx';

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  children,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /**
   * Given a promise, the dialog stays open and busy until it settles, then closes. If it rejects,
   * the dialog stays open to try again; saying what went wrong is the caller's part.
   */
  onConfirm: () => unknown;
}) {
  const [pending, setPending] = useState(false);

  const confirm = () => {
    // Closing: the popup is still on screen while it fades.
    if (!open) return;
    const result = onConfirm();
    if (!(result instanceof Promise)) {
      onOpenChange(false);
      return;
    }
    setPending(true);
    result.then(
      () => {
        setPending(false);
        onOpenChange(false);
      },
      () => setPending(false),
    );
  };

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next);
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-40 min-h-dvh bg-bar opacity-30 supports-[-webkit-touch-callout:none]:absolute" />
        <AlertDialog.Viewport className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto px-4 pt-12 pb-4">
          <AlertDialog.Popup className="surface-popup motion-popup flex w-[480px] max-w-full flex-col gap-3 p-4">
            <AlertDialog.Title className="t-subtitle">{title}</AlertDialog.Title>
            {children !== undefined && (
              <AlertDialog.Description render={<div />} className="t-body flex flex-col gap-3">
                {children}
              </AlertDialog.Description>
            )}
            <div className="flex flex-wrap justify-end gap-1.5 pt-1">
              <AlertDialog.Close render={<Button />} disabled={pending}>
                {cancelLabel}
              </AlertDialog.Close>
              <Button variant="primary" loading={pending} onClick={confirm}>
                {confirmLabel}
              </Button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
