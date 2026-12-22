'use client';
// The frame of an app: the top bar over everything, the sidebar beside a page that scrolls on its
// own. Below 1024px the bar gains the button that opens the sidebar as a drawer.
import { type ReactNode, useState } from 'react';
import { SHELL } from '../shell/panes.tsx';
import { TopBar, type TopBarProps } from '../shell/TopBar.tsx';
import { useMedia } from '../theme/media.ts';
import { Sidebar, type SidebarProps } from './Sidebar.tsx';

export interface AppShellProps {
  topBar: Omit<TopBarProps, 'compact' | 'onMenu'>;
  sidebar: Omit<SidebarProps, 'open' | 'onClose'>;
  /** The page. */
  children: ReactNode;
  /** Its height. */
  className?: string;
}

export function AppShell({ topBar, sidebar, children, className = 'h-dvh' }: AppShellProps) {
  const [open, setOpen] = useState(false);
  const compact = useMedia(`(max-width: ${SHELL.compactBelow - 1}px)`, false);
  const drawer = useMedia(`(max-width: ${SHELL.drawerBelow - 1}px)`, false);
  return (
    <div className={`flex flex-col [--page-top:0px] ${className}`}>
      <header className="shrink-0">
        <TopBar
          menuLabel="Open navigation"
          {...topBar}
          compact={compact}
          onMenu={drawer ? () => setOpen(true) : undefined}
        />
      </header>
      <div className="flex min-h-0 flex-1">
        <Sidebar {...sidebar} open={open} onClose={() => setOpen(false)} />
        <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
