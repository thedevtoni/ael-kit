'use client';
// Theme = the reader's stored choice when there is one, else the OS preference, mirrored onto
// `<html data-theme>`. `themeScript` applies the same rule before first paint.
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useMedia } from './media.ts';
import { THEME_KEY, type Theme } from './themeScript.ts';

const listeners = new Set<() => void>();

const stored = (): Theme | null => {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
};

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
};

/** Stores a choice; `null` follows the operating system again. */
export function setTheme(theme: Theme | null): void {
  try {
    if (theme === null) localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, theme);
  } catch {}
  for (const notify of listeners) notify();
}

/** The effective theme and a toggle. */
export function useTheme(): { theme: Theme; toggle: () => void } {
  const pinned = useSyncExternalStore(subscribe, stored, () => null);
  const system: Theme = useMedia('(prefers-color-scheme: dark)', false) ? 'dark' : 'light';
  const theme = pinned ?? system;
  const toggle = useCallback(() => setTheme(theme === 'dark' ? 'light' : 'dark'), [theme]);
  return { theme, toggle };
}

/** Mirrors the effective theme onto `<html data-theme>`. Mount once, at the root. */
export function ThemeSync() {
  const { theme } = useTheme();
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return null;
}
