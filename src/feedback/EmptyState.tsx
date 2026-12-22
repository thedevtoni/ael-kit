import type { ReactNode } from 'react';

/** Where a list or a pane has nothing to show. */
export function EmptyState({
  title,
  icon,
  note,
  action,
}: {
  title: string;
  /** A 20px icon. */
  icon?: ReactNode;
  /** One line under the title. */
  note?: string;
  /** A `Button`. */
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      {icon !== undefined && (
        <span aria-hidden className="mb-2 flex text-tertiary">
          {icon}
        </span>
      )}
      <p className="t-strong">{title}</p>
      {note !== undefined && <p className="t-note mt-0.5">{note}</p>}
      {action !== undefined && <div className="mt-3 flex">{action}</div>}
    </div>
  );
}
