'use client';
import { useLinkComponent } from './link.tsx';
import { Path } from './Path.tsx';
import { Stamp } from './Stamp.tsx';

/** A file path as a link, wrapping only at separators. Plain text without an `href`. */
export function FileLink({
  path,
  suffix,
  href,
  className = 't-mono-s',
}: {
  path: string;
  /** Kept with the last segment (`:12-40`). */
  suffix?: string;
  href?: string;
  className?: string;
}) {
  const Link = useLinkComponent();
  const text = <Path className={className} path={path} suffix={suffix} />;
  if (href === undefined) return text;
  return (
    <Link
      href={href}
      className="text-left hover:underline hover:decoration-accent hover:underline-offset-[3px]"
    >
      {text}
    </Link>
  );
}

type AnchorProps =
  | {
      state?: 'clean' | 'dirty';
      file: string;
      start: number;
      end?: number;
      symbol?: string;
      /** What pins it (`signature`, `verifier`, …). */
      pinned?: string;
      href?: string;
    }
  | { state: 'unresolved'; symbol: string };

const SYMBOL = 'decoration-accent decoration-[1.5px] underline-offset-[3px]';

/** A place in code: a symbol, its file and lines, and what is known about it as stamps. */
export function Anchor(props: AnchorProps) {
  if (props.state === 'unresolved') {
    return (
      <span className="inline-flex items-baseline gap-2">
        <Path
          path={props.symbol}
          soft
          className="t-mono"
          segmentClassName={`${SYMBOL} [text-decoration-line:underline_line-through]`}
        />
        <Stamp tone="direct">unresolved</Stamp>
      </span>
    );
  }
  const { file, start, end = start, symbol, state, pinned, href } = props;
  const stamps = (
    <>
      {pinned !== undefined && <Stamp tone="inherited">pinned: {pinned}</Stamp>}
      {state === 'dirty' && <Stamp tone="direct">dirty</Stamp>}
    </>
  );
  return (
    <span className="inline-flex flex-col">
      {symbol !== undefined && (
        <span className="inline-flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <Path path={symbol} soft className="t-mono" segmentClassName={`${SYMBOL} underline`} />
          {stamps}
        </span>
      )}
      <span className="inline-flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <FileLink path={file} suffix={`:${start === end ? start : `${start}-${end}`}`} href={href} />
        {symbol === undefined && stamps}
      </span>
    </span>
  );
}
