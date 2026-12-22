'use client';
import { Button } from '../controls/Button.tsx';

/** Prompts to start from. */
export function Suggestions({
  items,
  onSelect,
  disabled = false,
  label = 'Suggestions',
}: {
  items: readonly string[];
  onSelect: (text: string) => void;
  disabled?: boolean;
  /** Accessible name of the list. */
  label?: string;
}) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-1.5">
      {items.map((text) => (
        <li key={text} className="flex min-w-0">
          <Button
            disabled={disabled}
            onClick={() => onSelect(text)}
            className="min-h-7 min-w-0 text-left pointer-coarse:h-auto! pointer-coarse:min-h-10"
          >
            {text}
          </Button>
        </li>
      ))}
    </ul>
  );
}
