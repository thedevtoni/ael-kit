/**
 * Syntax colours as token variables, so one theme serves light and dark. Status colours stay out
 * of code: emphasis is by tone, weight and italics. The facet hues, `field` and `binding` are for
 * declarations in a language of your own.
 */
export const codeTheme = {
  foreground: 'var(--ael-ink)',
  background: 'var(--ael-ground)',
  comment: { color: 'var(--ael-tertiary)', fontStyle: 'italic' },
  keyword: { color: 'var(--ael-ink)', fontWeight: 600 },
  string: { color: 'var(--ael-secondary)' },
  number: { color: 'var(--ael-secondary)' },
  constant: { color: 'var(--ael-secondary)' },
  operator: { color: 'var(--ael-secondary)' },
  punctuation: { color: 'var(--ael-secondary)' },
  type: { color: 'var(--ael-ink)' },
  function: { color: 'var(--ael-ink)' },
  field: { color: 'var(--ael-field)' },
  binding: { color: 'var(--ael-binding)' },
} as const;
