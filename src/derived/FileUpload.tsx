'use client';
// Derived, not in AEL: a drop area with a browse button, and the files chosen so far. It checks
// type and size and hands the files over; sending them, and saying how far that is, is the app's.
import { CheckIcon, XIcon } from '@phosphor-icons/react';
import { type DragEvent, type MouseEvent, useId, useRef, useState } from 'react';
import { HazardSwatch } from '../atoms/HazardSwatch.tsx';
import { Button, IconButton } from '../controls/Button.tsx';
import { MeterBar } from '../feedback/Meter.tsx';
import { type FieldFrameProps, Frame } from './fields.tsx';
import { checkFile, type FileLimits, formatSize } from './uploadFiles.ts';

export interface UploadFile {
  id: string;
  name: string;
  /** In bytes. */
  size: number;
  /** The file itself; absent on one that was uploaded earlier. */
  file?: File;
  /** The share sent, 0 to 1; absent until sending starts. */
  progress?: number;
  /** Why it is not taken, or did not arrive. */
  error?: string;
}

export interface FileUploadLabels {
  drop: string;
  browse: string;
  remove: (name: string) => string;
  uploading: (name: string) => string;
  uploaded: string;
  wrongType: string;
  /** `max` is the size limit, formatted. */
  tooLarge: (max: string) => string;
}

const LABELS: FileUploadLabels = {
  drop: 'Drop files here',
  browse: 'Browse',
  remove: (name) => `Remove ${name}`,
  uploading: (name) => `Uploading ${name}`,
  uploaded: 'Uploaded',
  wrongType: 'File type not accepted',
  tooLarge: (max) => `Larger than ${max}`,
};

export interface FileUploadProps extends FieldFrameProps, FileLimits {
  files: readonly UploadFile[];
  /**
   * Files dropped or picked, each with an id. One that fails `accept` or `maxSize` comes with its
   * `error` set: list it, do not send it. Without `multiple` there is one, to replace the current.
   */
  onAdd: (added: UploadFile[]) => void;
  onRemove: (id: string) => void;
  multiple?: boolean;
  disabled?: boolean;
  /** For the sizes. Default: `en-US`. */
  locale?: string;
  /** Replaces any of the English strings. */
  labels?: Partial<FileUploadLabels>;
}

// Ids are made only when files arrive, never in a render, so the server's markup has none.
let made = 0;

/** What was dropped, without folders: a browser hands those over as empty files. */
const droppedFiles = (data: DataTransfer): File[] =>
  [...data.items]
    .filter((item) => item.kind === 'file' && item.webkitGetAsEntry()?.isDirectory !== true)
    .map((item) => item.getAsFile())
    .filter((file) => file !== null);

export function FileUpload({
  files,
  onAdd,
  onRemove,
  accept,
  maxSize,
  multiple = false,
  disabled = false,
  locale,
  labels,
  ...frame
}: FileUploadProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const browse = useRef<HTMLButtonElement>(null);
  const [over, setOver] = useState(false);

  const errorOf = (file: File): string | undefined => {
    const why = checkFile(file, { accept, maxSize });
    if (why === 'type') return t.wrongType;
    if (why === 'size') return t.tooLarge(formatSize(maxSize ?? 0, locale));
    return undefined;
  };
  const add = (chosen: readonly File[]) => {
    const taken = multiple ? chosen : chosen.slice(0, 1);
    if (taken.length === 0) return;
    onAdd(
      taken.map((file) => {
        made += 1;
        return { id: `added-${made}`, name: file.name, size: file.size, file, error: errorOf(file) };
      }),
    );
  };

  // Always taken over from the browser, which would otherwise open a file dropped here.
  const onDragOver = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
    setOver(!disabled);
  };
  const onDragLeave = (e: DragEvent) => {
    if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
    setOver(false);
  };
  const onDrop = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    setOver(false);
    if (!disabled) add(droppedFiles(e.dataTransfer));
  };

  // The pressed button goes with its row: focus moves to a neighbour's first.
  const remove = (e: MouseEvent, file: UploadFile) => {
    const row = e.currentTarget.closest('li');
    const near = row?.nextElementSibling ?? row?.previousElementSibling;
    (near?.querySelector('button') ?? browse.current)?.focus();
    onRemove(file.id);
  };

  const described = frame.error !== undefined || frame.hint !== undefined;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Frame
        {...frame}
        group
        disabled={disabled}
        labelId={`${id}-label`}
        messageId={`${id}-message`}
      >
        {/* biome-ignore lint/a11y/noStaticElementInteractions: dropping is a shortcut for the button */}
        <div
          data-over={over ? '' : undefined}
          onDragEnter={onDragOver}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`flex min-h-[72px] flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border border-dashed bg-ground p-3 transition-colors duration-100 ease-out data-over:border-ink data-over:bg-selection ${frame.error === undefined ? 'border-resting' : 'border-ink'}`}
        >
          <span className={`t-body pointer-coarse:hidden ${disabled ? 'text-tertiary' : ''}`}>
            {t.drop}
          </span>
          <Button
            ref={browse}
            id={`${id}-browse`}
            disabled={disabled}
            aria-labelledby={`${id}-browse ${id}-label`}
            aria-describedby={described ? `${id}-message` : undefined}
            onClick={() => input.current?.click()}
          >
            {t.browse}
          </Button>
          <input
            ref={input}
            type="file"
            hidden
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            onChange={(e) => {
              add([...(e.target.files ?? [])]);
              // So that picking the same file again is a change.
              e.target.value = '';
            }}
          />
        </div>
      </Frame>
      {files.length > 0 && (
        <ul aria-labelledby={`${id}-label`} className="flex flex-col border-t border-resting">
          {files.map((f) => (
            <FileRow
              key={f.id}
              file={f}
              text={t}
              locale={locale}
              disabled={disabled}
              onRemove={(e) => remove(e, f)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function FileRow({
  file: { name, size, progress, error },
  text: t,
  locale,
  disabled,
  onRemove,
}: {
  file: UploadFile;
  text: FileUploadLabels;
  locale?: string;
  disabled: boolean;
  onRemove: (e: MouseEvent) => void;
}) {
  const share = error === undefined ? progress : undefined;
  const sending = share !== undefined && share < 1;
  return (
    <li className="flex flex-col gap-0.5 border-b border-resting py-1">
      <div className="flex min-h-6 items-center gap-2 pointer-coarse:min-h-10">
        <span title={name} className="t-body min-w-0 flex-1 truncate">
          {name}
        </span>
        {share !== undefined && share >= 1 && (
          <CheckIcon size={12} role="img" aria-label={t.uploaded} className="shrink-0" />
        )}
        <span className="t-note shrink-0 tabular-nums">{formatSize(size, locale)}</span>
        <IconButton label={t.remove(name)} disabled={disabled} onClick={onRemove}>
          <XIcon size={14} aria-hidden />
        </IconButton>
      </div>
      {sending && (
        <div
          role="progressbar"
          aria-label={t.uploading(name)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(share * 100)}
          className="flex items-center gap-2 pb-1"
        >
          <MeterBar fraction={share} />
          <span className="t-note tabular-nums">
            {share.toLocaleString(locale ?? 'en-US', { style: 'percent' })}
          </span>
        </div>
      )}
      {error !== undefined && (
        <div role="alert" className="flex items-center gap-1.5 pb-1">
          <HazardSwatch />
          <span className="t-note text-ink">{error}</span>
        </div>
      )}
    </li>
  );
}
