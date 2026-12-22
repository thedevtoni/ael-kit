import type { ReactNode } from 'react';

/** Geometry of the shell, in pixels. */
export const SHELL = {
  topBar: 40,
  viewTabs: 36,
  minimap: 56,
  explorer: { min: 220, preferred: 280, max: 420 },
  sidePane: { min: 320, preferred: 460, max: 760 },
  /** The document column's reading width. */
  main: 704,
  /** Below this the top bar is compact. */
  compactBelow: 1280,
  /** Below this the shell is one column and the explorer a drawer. */
  drawerBelow: 1024,
} as const;

/** The head of a navigation column: its caps name, and an action at its end. */
export function PanelHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex h-10 shrink-0 items-center justify-between pr-1 pl-3">
      <h2 className="t-caps text-secondary">{title}</h2>
      {action}
    </div>
  );
}

/** The 36px head of a docked pane: controls from the left, `actions` at its end. */
export function PaneHeader({ children, actions }: { children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex h-9 shrink-0 items-center gap-2 border-resting border-b bg-panel px-2.5">
      {children}
      <div className="ml-auto flex shrink-0 items-center gap-1">{actions}</div>
    </header>
  );
}

/** The 32px bar under a pane's head: a position in mono, then quiet buttons. */
export function PaneToolbar({ position = '', children }: { position?: string; children?: ReactNode }) {
  return (
    <div className="flex h-8 shrink-0 items-center justify-between gap-3 border-resting border-b pr-1 pl-3 pointer-coarse:h-11">
      <span className="t-mono-s min-w-0 truncate">{position}</span>
      <span className="flex shrink-0 items-center gap-px">{children}</span>
    </div>
  );
}

/** Controls or a key floating over a canvas: a hairline frame on 95% ground. */
export function FloatingPanel({
  children,
  className = 'px-3 py-2',
}: {
  children: ReactNode;
  /** Padding and placement. */
  className?: string;
}) {
  return <div className={`border border-resting bg-ground/95 ${className}`}>{children}</div>;
}
