'use client';
// The library's `Menu` with what navigation adds: a heading, items that are links, and a tooltip
// on the trigger. Same popup, rows and glide.
import { Menu as BaseMenu } from '@base-ui/react/menu';
import { Fragment, type ReactElement, type ReactNode } from 'react';
import { Glide } from '../atoms/Glide.tsx';
import { useLinkComponent } from '../atoms/link.tsx';
import { POPUP } from '../controls/Select.tsx';
import { type MenuItem, Tooltip } from '../derived/popups.tsx';

export type NavMenuItem =
  | (MenuItem & { href?: undefined; current?: boolean })
  | {
      id: string;
      label: string;
      note?: string;
      href: string;
      current?: boolean;
      onSelect?: () => void;
    };

const SURFACE = `${POPUP} min-w-[160px] max-w-[min(320px,calc(100vw-16px))]`;
const ROW =
  'flex h-7 cursor-default items-center gap-2 px-3 outline-none data-disabled:text-tertiary pointer-coarse:h-10';

export function NavMenu({
  trigger,
  tooltip,
  heading,
  items,
  side = 'bottom',
  align = 'start',
}: {
  /** Must accept a ref and spread the props it is given. */
  trigger: ReactElement<Record<string, unknown>>;
  tooltip?: ReactNode;
  /** Names the items, above them. */
  heading?: ReactNode;
  items: readonly NavMenuItem[];
  side?: 'bottom' | 'right';
  align?: 'start' | 'end';
}) {
  const Link = useLinkComponent();
  const Frame = heading === undefined ? Fragment : BaseMenu.Group;
  const button = <BaseMenu.Trigger render={trigger} />;
  return (
    <BaseMenu.Root>
      {tooltip === undefined ? (
        button
      ) : (
        <Tooltip side="right" trigger={button}>
          {tooltip}
        </Tooltip>
      )}
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          side={side}
          align={align}
          sideOffset={2}
          collisionPadding={8}
          className="z-50"
        >
          <BaseMenu.Popup className={SURFACE}>
            <Frame>
              {heading !== undefined && (
                <BaseMenu.GroupLabel className="mb-1 border-resting border-b px-3 pt-1 pb-2">
                  {heading}
                </BaseMenu.GroupLabel>
              )}
              <Glide source="highlighted" fill="bg-selection">
                {items.map((i) => {
                  if ('separator' in i) {
                    return <BaseMenu.Separator key={i.id} className="my-1 h-px bg-resting" />;
                  }
                  const row = {
                    className: `${ROW} ${i.current ? 't-strong' : 't-body'}`,
                    'aria-current': i.current ? ('page' as const) : undefined,
                    onClick: i.onSelect,
                  };
                  const text = (
                    <>
                      <span className="min-w-0 truncate">{i.label}</span>
                      {i.note !== undefined && (
                        <span className="t-note ml-auto shrink-0 pl-3">{i.note}</span>
                      )}
                    </>
                  );
                  return i.href !== undefined ? (
                    <BaseMenu.LinkItem
                      key={i.id}
                      {...row}
                      closeOnClick
                      render={<Link href={i.href} />}
                    >
                      {text}
                    </BaseMenu.LinkItem>
                  ) : (
                    <BaseMenu.Item key={i.id} {...row} disabled={i.disabled}>
                      {i.icon !== undefined && (
                        <span aria-hidden className="flex shrink-0 text-secondary">
                          {i.icon}
                        </span>
                      )}
                      {text}
                    </BaseMenu.Item>
                  );
                })}
              </Glide>
            </Frame>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}
