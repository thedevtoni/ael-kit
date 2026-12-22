import {
  BellIcon,
  CheckIcon,
  FolderIcon,
  GearSixIcon,
  HouseIcon,
  SignOutIcon,
  StackIcon,
  TrayIcon,
  UserIcon,
  UsersIcon,
} from '@phosphor-icons/react';
import { useState } from 'react';
import { Avatar, AvatarGroup } from '../../src/atoms/Avatar.tsx';
import { Button } from '../../src/controls/Button.tsx';
import type { MenuItem } from '../../src/derived/popups.tsx';
import { Lane, PageHeader } from '../../src/layout/layout.tsx';
import { AppShell } from '../../src/nav/AppShell.tsx';
import { Breadcrumbs } from '../../src/nav/Breadcrumbs.tsx';
import { Sidebar, type SidebarGroup } from '../../src/nav/Sidebar.tsx';
import { UserMenu } from '../../src/nav/UserMenu.tsx';
import type { Chapter } from '../chapter.tsx';

const PICTURE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill="#1d4f91" d="M0 0h48v48H0z"/><path fill="#dbe8f8" d="M16 10h16v16H16zM8 32h32v16H8z"/></svg>',
)}`;

const PEOPLE = [
  'Mira Holt',
  'Jon Vega',
  'Aiko Tan',
  'Lena Roos',
  'Sam Okoro',
  'Ivo Marsh',
  'Noor Aziz',
].map((name) => ({ id: name, name, src: name === 'Jon Vega' ? PICTURE : undefined }));

const ACCOUNT: MenuItem[] = [
  { id: 'profile', label: 'Profile', icon: <UserIcon size={14} />, onSelect: () => {} },
  { id: 'settings', label: 'Settings', icon: <GearSixIcon size={14} />, note: '⌘,', onSelect: () => {} },
  { id: 's', separator: true },
  { id: 'out', label: 'Sign out', icon: <SignOutIcon size={14} />, onSelect: () => {} },
];

const pages = (go: (id: string) => void): SidebarGroup[] => {
  const to = (id: string, label: string) => ({ id, label, onSelect: () => go(id) });
  return [
    {
      id: 'top',
      items: [
        { ...to('home', 'Home'), icon: <HouseIcon size={16} /> },
        { ...to('inbox', 'Inbox'), icon: <TrayIcon size={16} />, count: 12 },
        { id: 'handbook', label: 'Handbook', icon: <StackIcon size={16} />, href: '#navigation' },
      ],
    },
    {
      id: 'work',
      title: 'Workspace',
      items: [
        {
          id: 'projects',
          label: 'Projects',
          icon: <FolderIcon size={16} />,
          children: [
            { ...to('atlas', 'Atlas'), count: 3 },
            to('harbour', 'Harbour'),
            to('stock', 'Warehouse stock and returns'),
          ],
        },
        { ...to('people', 'People'), icon: <UsersIcon size={16} /> },
        { ...to('alerts', 'Alerts'), icon: <BellIcon size={16} /> },
      ],
    },
  ];
};

function Mark({ rail }: { rail: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span className="flex size-6 shrink-0 items-center justify-center bg-invert text-on-invert">
        <StackIcon size={14} aria-hidden />
      </span>
      {!rail && <span className="t-strong truncate">Northside</span>}
    </span>
  );
}

function Sidebars() {
  const [current, setCurrent] = useState('atlas');
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="lg:hidden">
        <Button onClick={() => setOpen(true)}>Open navigation</Button>
      </div>
      <div className="flex border-resting lg:h-[420px] lg:border">
        <Sidebar
          groups={pages(setCurrent)}
          current={current}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          open={open}
          onClose={() => setOpen(false)}
          header={(rail) => <Mark rail={rail} />}
          footer={(rail) => (
            <UserMenu
              name="Mira Holt"
              note="mira@northside.example"
              items={ACCOUNT}
              showName={!rail}
              align="start"
            />
          )}
        />
      </div>
    </>
  );
}

function Shell() {
  const [current, setCurrent] = useState('inbox');
  const [collapsed, setCollapsed] = useState(true);
  const groups = pages(setCurrent);
  const page = groups
    .flatMap((g) => g.items)
    .flatMap((i) => i.children ?? [i])
    .find((i) => i.id === current);
  return (
    <AppShell
      className="h-[420px] border border-resting"
      topBar={{
        brand: 'NORTHSIDE',
        onJump: () => {},
        end: <UserMenu name="Mira Holt" note="mira@northside.example" items={ACCOUNT} />,
      }}
      sidebar={{ groups, current, collapsed, onCollapsedChange: setCollapsed }}
    >
      <div className="flex flex-col gap-4 p-5">
        <PageHeader title={page?.label ?? ''} />
        {Array.from({ length: 16 }, (_, i) => (
          <p key={i} className="t-body border-resting border-b pb-2">
            Delivery {1040 + i}
          </p>
        ))}
      </div>
    </AppShell>
  );
}

const TRAIL = [
  'Northside',
  'Projects',
  'Atlas',
  'Phase two',
  'Reports',
  'Returns by warehouse and week, spring to autumn',
].map((label) => ({ id: label, label, href: '#navigation' }));

export const chapter: Chapter = {
  id: 'navigation',
  title: 'Navigation',
  specimens: [
    { id: 'sidebar', title: 'Sidebar', view: () => <Sidebars /> },
    { id: 'shell', title: 'AppShell', view: () => <Shell /> },
    {
      id: 'breadcrumbs',
      title: 'Breadcrumbs',
      view: () => (
        <div className="flex flex-col gap-3">
          <Breadcrumbs items={TRAIL.slice(0, 1)} />
          <Breadcrumbs items={TRAIL.slice(0, 3)} />
          <Breadcrumbs items={TRAIL} />
        </div>
      ),
    },
    {
      id: 'avatar',
      title: 'Avatar',
      view: () => (
        <div className="flex flex-col gap-3">
          {(['small', 'medium', 'large'] as const).map((size) => (
            <Lane key={size} label={size}>
              <div className="flex flex-wrap items-center gap-3">
                <Avatar size={size} name="Mira Holt" />
                <Avatar size={size} name="Jon Vega" src={PICTURE} />
                <Avatar size={size} name="Teo" />
                <Avatar size={size} name="山田太郎" />
                <Avatar size={size} name="Ольга Белова" />
                <Avatar
                  size={size}
                  name="Aiko Tan"
                  badge={<CheckIcon size={8} weight="bold" aria-label="Approved" />}
                />
              </div>
            </Lane>
          ))}
        </div>
      ),
    },
    {
      id: 'avatar-group',
      title: 'AvatarGroup',
      view: () => (
        <div className="flex flex-wrap items-center gap-6">
          <AvatarGroup label="Reviewers" people={PEOPLE.slice(0, 3)} />
          <AvatarGroup label="Members" people={PEOPLE} />
          <AvatarGroup label="Team" people={PEOPLE} size="medium" />
        </div>
      ),
    },
    {
      id: 'user-menu',
      title: 'UserMenu',
      view: () => (
        <div className="flex flex-wrap items-center gap-6">
          <UserMenu name="Mira Holt" note="mira@northside.example" items={ACCOUNT} align="start" />
          <UserMenu
            name="Jon Vega"
            note="Editor"
            src={PICTURE}
            items={ACCOUNT}
            showName
            align="start"
          />
        </div>
      ),
    },
  ],
};
