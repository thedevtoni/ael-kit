'use client';
// Derived, not in AEL: short messages stacked in the bottom right corner, newest lowest. They
// never collapse into a pile: each stays readable until it leaves. F6 moves focus to them.
import { Toast } from '@base-ui/react/toast';
import { XIcon } from '@phosphor-icons/react';
import { createContext, type ReactNode, useContext, useMemo } from 'react';
import { HazardSwatch } from '../atoms/HazardSwatch.tsx';
import { Button, IconButton } from '../controls/Button.tsx';

export interface ToastOptions {
  title: string;
  description?: string;
  /** Closes the toast once taken. */
  action?: { label: string; onClick: () => void };
  /** `error` leads with the hazard mark and is announced at once. */
  tone?: 'error';
  /** Milliseconds on screen; 0 keeps it until dismissed. Default: the provider's. */
  timeout?: number;
}

export interface ToastApi {
  /** Raises a toast and returns its id. */
  show: (toast: ToastOptions) => string;
  /** Closes one toast, or all of them without an id. */
  close: (id?: string) => void;
}

interface ToastData {
  action?: ToastOptions['action'];
}

const ToastContext = createContext<ToastApi | null>(null);

/** `show` and `close`, stable between renders. Needs a `ToastProvider` above. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (api === null) throw new Error('useToast needs a ToastProvider above it');
  return api;
}

/** Once, at the app's root. */
export function ToastProvider({
  children,
  timeout = 5000,
  limit = 3,
  label = 'Notifications',
  closeLabel = 'Dismiss',
}: {
  children: ReactNode;
  /** Milliseconds a toast stays; hover, focus and a window in the background pause it. */
  timeout?: number;
  /** How many show at once; the oldest give way. */
  limit?: number;
  /** Accessible name of the stack. */
  label?: string;
  closeLabel?: string;
}) {
  return (
    <Toast.Provider timeout={timeout} limit={limit}>
      <ToastApiProvider>{children}</ToastApiProvider>
      <Toast.Portal>
        <Toast.Viewport
          aria-label={label}
          className="fixed right-4 bottom-[max(16px,env(safe-area-inset-bottom,0px))] z-50 w-[360px] max-w-[calc(100vw-32px)] outline-none"
        >
          <ToastStack closeLabel={closeLabel} />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

function ToastApiProvider({ children }: { children: ReactNode }) {
  const { add, close } = Toast.useToastManager<ToastData>();
  const api = useMemo<ToastApi>(
    () => ({
      show: ({ title, description, action, tone, timeout }) =>
        add({
          title,
          description,
          type: tone,
          priority: tone === 'error' ? 'high' : 'low',
          timeout,
          data: { action },
        }),
      close,
    }),
    [add, close],
  );
  return <ToastContext value={api}>{children}</ToastContext>;
}

// Each toast is placed by its offset, so the ones above close a gap by sliding, not jumping.
const PLACE =
  '[--rise:0px] [transform:translate(var(--toast-swipe-movement-x),calc(var(--toast-swipe-movement-y)_+_var(--rise)_-_var(--toast-offset-y)_-_var(--toast-index)_*_8px))]';
const MOTION =
  'transition-[transform,opacity] duration-160 ease-out data-starting-style:opacity-0 data-starting-style:[--rise:8px] data-ending-style:opacity-0 data-limited:opacity-0';

function ToastStack({ closeLabel }: { closeLabel: string }) {
  const { toasts, close } = Toast.useToastManager<ToastData>();
  return toasts.map((toast) => {
    const action = toast.data?.action;
    return (
      <Toast.Root
        key={toast.id}
        toast={toast}
        // The ::after bridges the gap to the next toast, so crossing it keeps the timers paused.
        className={`surface-popup absolute right-0 bottom-0 w-full select-none after:absolute after:inset-x-0 after:top-full after:h-2 focus-visible:outline-2 focus-visible:outline-accent ${PLACE} ${MOTION}`}
      >
        <Toast.Content className="flex items-start gap-2 p-3">
          {toast.type === 'error' && (
            <span className="flex h-5 items-center">
              <HazardSwatch />
            </span>
          )}
          <div className="flex min-w-0 flex-1 flex-wrap items-start justify-end gap-x-3 gap-y-2">
            <div className="min-w-0 flex-[1_1_160px] wrap-anywhere">
              <Toast.Title render={<p />} className="t-strong" />
              <Toast.Description className="t-body text-secondary" />
            </div>
            {action !== undefined && (
              <Toast.Action
                render={<Button />}
                className="-my-0.5"
                onClick={() => {
                  close(toast.id);
                  action.onClick();
                }}
              >
                {action.label}
              </Toast.Action>
            )}
          </div>
          <Toast.Close
            render={
              <IconButton label={closeLabel} className="-my-0.5 -mr-1 shrink-0">
                <XIcon size={14} aria-hidden />
              </IconButton>
            }
          />
        </Toast.Content>
      </Toast.Root>
    );
  });
}
