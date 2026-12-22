// Three square dots lit in turn. Held still (reduced motion) they read as an ellipsis.
const DELAY = ['[animation-delay:-1200ms]', '[animation-delay:-1000ms]', '[animation-delay:-800ms]'];

/** Drawn in the current text colour. Without a `label` it is hidden from assistive tech. */
export function Spinner({ label }: { label?: string }) {
  return (
    <span
      role={label === undefined ? undefined : 'status'}
      aria-hidden={label === undefined || undefined}
      className="inline-flex shrink-0 items-center gap-[3px]"
    >
      {DELAY.map((delay) => (
        <span
          key={delay}
          className={`size-[3px] animate-pulse bg-current [animation-duration:1200ms] ${delay}`}
        />
      ))}
      {label !== undefined && <span className="sr-only">{label}</span>}
    </span>
  );
}
