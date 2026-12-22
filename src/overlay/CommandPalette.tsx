'use client';
// A keyboard-first finder over an in-memory list. Results are recomputed on every keystroke, the
// first row is always highlighted, arrows wrap. Enter picks the row; cmd/ctrl-Enter (or click)
// picks it with `alternate` set.
import { Autocomplete } from '@base-ui/react/autocomplete';
import { Dialog } from '@base-ui/react/dialog';
import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import { type KeyboardEvent, type ReactNode, useRef, useState } from 'react';
import { Glide } from '../atoms/Glide.tsx';
import { KindIcon } from '../atoms/KindIcon.tsx';
import { type EntityKind, kindLabel, layerOf } from '../atoms/kinds.ts';
import { TONE } from '../atoms/tone.ts';
import { useCoarse } from '../theme/media.ts';

export interface CommandItem {
  id: string;
  title: string;
  /** An entity: leads with its icon and its kind's name. */
  kind?: EntityKind;
  /** Anything else: a 14px icon. */
  icon?: ReactNode;
  mono?: boolean;
  /** At the row's end: a note ("Health check"), or an id in mono with `metaMono`. */
  meta?: string;
  metaMono?: boolean;
}

type Pick = (item: CommandItem, opts: { alternate: boolean }) => void;

/** Every word of the query somewhere in the title, id or meta; titles that start with it first. */
export function matchCommands(items: readonly CommandItem[], query: string): CommandItem[] {
  const q = query.trim().toLowerCase();
  if (q === '') return [...items];
  const words = q.split(/\s+/);
  return items
    .filter((i) => {
      const text = `${i.title} ${i.id} ${i.meta ?? ''}`.toLowerCase();
      return words.every((w) => text.includes(w));
    })
    .sort(
      (a, b) =>
        Number(b.title.toLowerCase().startsWith(q)) - Number(a.title.toLowerCase().startsWith(q)),
    );
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: readonly CommandItem[];
  onPick: Pick;
  /** Its accessible name, and the field's placeholder with an ellipsis. */
  label?: string;
  /** Typed into the field when it opens. */
  initialQuery?: string;
  /** Default: `matchCommands`. */
  filter?: (items: readonly CommandItem[], query: string) => CommandItem[];
}

export function CommandPalette({
  open,
  onOpenChange,
  items,
  onPick,
  label = 'Jump',
  initialQuery = '',
  filter = matchCommands,
}: CommandPaletteProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 min-h-dvh bg-bar opacity-30 supports-[-webkit-touch-callout:none]:absolute" />
        <Dialog.Viewport className="fixed inset-0 z-40 flex items-start justify-center pt-12 max-lg:px-4">
          <Dialog.Popup aria-label={label} className="surface-popup motion-popup relative">
            <Panel
              label={label}
              items={items}
              filter={filter}
              defaultQuery={initialQuery}
              onDismiss={() => onOpenChange(false)}
              onPick={(item, opts) => {
                onOpenChange(false);
                onPick(item, opts);
              }}
            />
            <Dialog.Close
              aria-label="Close"
              className="absolute top-0 right-0 flex size-10 items-center justify-center text-secondary hover:text-ink"
            >
              <XIcon size={16} aria-hidden />
            </Dialog.Close>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Row height; 40 on a touch screen, where a row is a tap target. */
const ROW = { fine: 28, coarse: 40 };
const VISIBLE_ROWS = 12;

function Panel({
  label,
  items,
  filter,
  onPick,
  onDismiss,
  defaultQuery,
}: {
  label: string;
  items: readonly CommandItem[];
  filter: (items: readonly CommandItem[], query: string) => CommandItem[];
  onPick: Pick;
  /** Escape. Base UI's own Escape only clears a keyboard highlight, so it would take two presses. */
  onDismiss: () => void;
  defaultQuery: string;
}) {
  const [query, setQuery] = useState(defaultQuery);
  const row = useCoarse() ? ROW.coarse : ROW.fine;
  const highlighted = useRef<CommandItem | undefined>(undefined);
  const results = filter(items, query);

  // Base UI answers Enter with a synthetic click that carries no modifier keys, so the
  // alternate pick is taken here, before Base UI sees the key.
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement> & { preventBaseUIHandler: () => void }) => {
    if (e.key === 'Escape') {
      e.preventBaseUIHandler();
      onDismiss();
      return;
    }
    if (e.key !== 'Enter' || !(e.metaKey || e.ctrlKey) || highlighted.current === undefined) return;
    e.preventBaseUIHandler();
    e.preventDefault();
    onPick(highlighted.current, { alternate: true });
  };

  return (
    <div className="flex w-[560px] flex-col max-lg:w-[calc(100vw-32px)]">
      <Autocomplete.Root
        inline
        open
        value={query}
        onValueChange={setQuery}
        filteredItems={results}
        itemToStringValue={(item: CommandItem) => item.title}
        autoHighlight="always"
        keepHighlight
        onItemHighlighted={(item) => {
          highlighted.current = item;
        }}
      >
        <div className="flex items-center pl-3">
          <MagnifyingGlassIcon size={16} aria-hidden className="shrink-0 text-tertiary" />
          <Autocomplete.Input
            aria-label={label}
            placeholder={`${label}…`}
            onKeyDown={onKeyDown}
            // 16px on narrow screens: iOS zooms into any field set smaller.
            // Right padding clears the dialog's close button.
            className="t-body h-10 w-full min-w-0 bg-transparent pr-10 pl-2 text-ink outline-none placeholder:text-tertiary max-lg:text-[16px]"
          />
        </div>
        <Glide source="highlighted" fill="bg-selection" className="overflow-hidden">
          <Autocomplete.List
            className="overflow-y-auto pb-1 empty:pb-0"
            style={{ maxHeight: row * VISIBLE_ROWS + 4 }}
          >
            {(item: CommandItem) => (
              <Autocomplete.Item
                key={item.id}
                value={item}
                onClick={(e) => onPick(item, { alternate: e.metaKey || e.ctrlKey })}
                className="flex cursor-default items-center gap-1.5 px-3"
                style={{ height: row }}
              >
                <Row item={item} />
              </Autocomplete.Item>
            )}
          </Autocomplete.List>
        </Glide>
      </Autocomplete.Root>
    </div>
  );
}

function Row({ item }: { item: CommandItem }) {
  return (
    <>
      {item.kind !== undefined ? (
        <>
          <KindIcon kind={item.kind} />
          <span className={`t-note w-[80px] shrink-0 ${TONE[layerOf(item.kind)].text}`}>
            {kindLabel(item.kind)}
          </span>
        </>
      ) : (
        item.icon !== undefined && (
          <span aria-hidden className="flex shrink-0 text-secondary">
            {item.icon}
          </span>
        )
      )}
      <span className={`min-w-0 truncate ${item.mono ? 't-mono' : 't-body'}`}>{item.title}</span>
      {item.meta !== undefined && (
        <span
          className={
            item.metaMono
              ? 't-mono-s ml-auto shrink-0 pl-3 text-tertiary max-lg:hidden'
              : 't-note ml-auto shrink-0 pl-3'
          }
        >
          {item.meta}
        </span>
      )}
    </>
  );
}
