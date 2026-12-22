// Class strings for a field drawn as a box around its parts, with `TextField`'s geometry.

/** The box: 28 high (40 on touch), a hairline on ground, as `TextField`. */
export const BOX =
  'w-full min-w-0 border border-resting bg-ground text-ink hover:border-tertiary data-invalid:border-ink data-disabled:pointer-events-none data-disabled:text-tertiary';

/** The text in it. 16px on narrow screens: iOS zooms into any field set smaller. */
export const BOX_TEXT = 't-body min-w-0 max-lg:text-[16px]';

/** A box around an input: the box shows the input's focus. */
export const BOX_FOCUS =
  'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-1 has-[input:focus-visible]:outline-accent';

export const BOX_INPUT = `${BOX_TEXT} bg-transparent text-ink outline-none placeholder:text-tertiary disabled:text-tertiary`;

/** An icon button inside the box. */
export const BOX_BUTTON = 'shrink-0 pointer-coarse:w-9';
