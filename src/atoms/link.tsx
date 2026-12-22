'use client';
// Which component draws the library's links. The default is a plain `<a href>`; an app with a
// client router provides its own once, at the root.
import { type ComponentPropsWithRef, createContext, type ElementType, type ReactNode, use } from 'react';

const LinkContext = createContext<ElementType<ComponentPropsWithRef<'a'>>>('a');

/** `component` receives an anchor's props (`href`, `className`, `ref`, handlers) and must spread them. */
export function LinkProvider({
  component,
  children,
}: {
  component: ElementType<ComponentPropsWithRef<'a'>>;
  children: ReactNode;
}) {
  return <LinkContext value={component}>{children}</LinkContext>;
}

export const useLinkComponent = () => use(LinkContext);
