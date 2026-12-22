'use client';
// Single choices: a labelled select in a settings row, and a bare one that reads as text in a bar.
import { Select as Base } from '@base-ui/react/select';
import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react';
import { Glide } from '../atoms/Glide.tsx';

// `scroll-fade-none!`: the scroll fades are animations that never finish, and Base UI waits for a
// popup's animations before it unmounts it and returns focus. Their mask also hides the shadow.
export const POPUP =
  'surface-popup motion-popup scroll-fade-none! max-h-[min(440px,var(--available-height))] min-w-[var(--anchor-width)] overflow-y-auto py-1';
const ITEM =
  'grid cursor-default grid-cols-[14px_1fr] items-center gap-2 px-3 py-1 pointer-coarse:py-2.5';

export interface SelectItem {
  value: string;
  label: string;
  /** Secondary text after the label (a commit's subject). */
  note?: string;
}

/** A labelled select. */
export function Select({
  label,
  value,
  items,
  onChange,
  width = 'w-[220px]',
  labelWidth = '',
}: {
  label: string;
  value: string;
  items: readonly SelectItem[];
  onChange: (value: string) => void;
  width?: string;
  /** A fixed label width, so choices that wrap onto their own lines align their triggers. */
  labelWidth?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className={`t-label shrink-0 ${labelWidth}`}>{label}</span>
      <Base.Root
        value={value}
        items={items.map((i) => ({ value: i.value, label: i.label }))}
        onValueChange={(v) => {
          if (typeof v === 'string' && v !== value) onChange(v);
        }}
      >
        <Base.Trigger
          aria-label={label}
          className={`flex h-7 ${width} min-w-0 cursor-pointer items-center justify-between gap-2 border border-resting bg-ground px-2 text-left hover:bg-selection pointer-coarse:h-10`}
        >
          <Base.Value className="t-body truncate" />
          <CaretDownIcon size={10} aria-hidden className="shrink-0 text-tertiary" />
        </Base.Trigger>
        <Base.Portal>
          <Base.Positioner
            side="bottom"
            align="start"
            sideOffset={2}
            alignItemWithTrigger={false}
            className="z-50"
          >
            <Base.Popup className={`${POPUP} max-w-[min(480px,calc(100vw-16px))]`}>
              <Glide source="highlighted" fill="bg-selection">
                <Base.List>
                  {items.map((i) => (
                    <Base.Item key={i.value} value={i.value} className={ITEM}>
                      <Base.ItemIndicator>
                        <CheckIcon size={12} aria-hidden />
                      </Base.ItemIndicator>
                      <span className="col-start-2 flex min-w-0 items-baseline gap-2">
                        {/* The note gives way first; a label truncates only past the full width. */}
                        <Base.ItemText className="t-body max-w-full shrink-0 truncate">
                          {i.label}
                        </Base.ItemText>
                        {i.note !== undefined && (
                          <span className="t-note min-w-0 truncate">{i.note}</span>
                        )}
                      </span>
                    </Base.Item>
                  ))}
                </Base.List>
              </Glide>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </div>
  );
}

const INLINE = {
  /** Medium weight, in a top bar. */
  strong: {
    trigger: 'flex min-w-0 max-w-[260px] items-center gap-1 pointer-coarse:h-10',
    value: 't-strong truncate',
    caret: 12,
    offset: 8,
    popup: 'surface-popup motion-popup min-w-[160px] py-1',
    item: 't-body flex h-7 cursor-default items-center px-3 data-selected:t-strong pointer-coarse:h-10',
  },
  /** Mono, in a pane header (a file picker). */
  mono: {
    trigger:
      'flex h-7 min-w-0 max-w-full items-center gap-1 px-1.5 text-ink transition-transform duration-100 ease-out hover:bg-selection active:scale-[0.98]',
    value: 't-mono-s truncate text-ink',
    caret: 11,
    offset: 6,
    popup: 'surface-popup motion-popup scroll-fade-none! max-h-[320px] min-w-[220px] overflow-y-auto py-1',
    item: 't-mono-s flex h-7 cursor-default items-center px-3 text-ink data-selected:font-medium pointer-coarse:h-10',
  },
} as const;

/** A select that reads as text with a caret: no box until it opens. */
export function InlineSelect({
  label,
  value,
  items,
  onChange,
  variant = 'strong',
}: {
  /** Accessible name. */
  label: string;
  value: string;
  items: readonly SelectItem[];
  onChange: (value: string) => void;
  variant?: keyof typeof INLINE;
}) {
  const look = INLINE[variant];
  return (
    <Base.Root
      value={value}
      items={items.map((i) => ({ value: i.value, label: i.label }))}
      onValueChange={(next) => {
        if (next !== null && next !== value) onChange(next);
      }}
    >
      <Base.Trigger
        aria-label={label}
        title={items.find((i) => i.value === value)?.label ?? value}
        className={look.trigger}
      >
        <Base.Value className={look.value} />
        <Base.Icon className="shrink-0 text-secondary">
          <CaretDownIcon size={look.caret} aria-hidden />
        </Base.Icon>
      </Base.Trigger>
      <Base.Portal>
        <Base.Positioner
          side="bottom"
          align="start"
          sideOffset={look.offset}
          alignItemWithTrigger={false}
          className="z-50"
        >
          <Base.Popup className={look.popup}>
            <Glide source="highlighted" fill="bg-selection">
              <Base.List>
                {items.map((i) => (
                  <Base.Item key={i.value} value={i.value} className={look.item}>
                    <Base.ItemText>{i.label}</Base.ItemText>
                  </Base.Item>
                ))}
              </Base.List>
            </Glide>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
