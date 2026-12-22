// Which files an upload takes, and how a size is printed. No React and no DOM.

export interface FileFacts {
  name: string;
  /** Media type; empty when the browser does not know it. */
  type: string;
  size: number;
}

export interface FileLimits {
  /** As on a file input: ".pdf, image/*, application/zip". */
  accept?: string;
  /** Largest size taken, in bytes. */
  maxSize?: number;
}

/** Whether `accept` lets the file in, by the file input's rules. An empty `accept` takes all. */
export function acceptsType(file: Pick<FileFacts, 'name' | 'type'>, accept = ''): boolean {
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter((rule) => rule !== '');
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) => {
    if (rule === '*' || rule === '*/*') return true;
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

/** Why a file is not taken, if it is not. A file exactly `maxSize` long is. */
export function checkFile(
  file: FileFacts,
  { accept, maxSize }: FileLimits,
): 'type' | 'size' | undefined {
  if (!acceptsType(file, accept)) return 'type';
  if (maxSize !== undefined && file.size > maxSize) return 'size';
  return undefined;
}

const UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const;

/** 1024 to the unit, one decimal under ten: "12 bytes", "4.2 MB", "310 kB". */
export function formatSize(bytes: number, locale = 'en-US'): string {
  let size = Math.max(0, bytes);
  let unit = 0;
  // Rounded first, so 1023.9 kB prints as 1 MB and not as 1,024 kB.
  while (Math.round(size) >= 1024 && unit < UNITS.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: UNITS[unit],
    unitDisplay: unit === 0 ? 'long' : 'short',
    maximumFractionDigits: unit > 0 && size < 9.95 ? 1 : 0,
  }).format(size);
}
