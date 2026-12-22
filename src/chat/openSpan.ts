/**
 * Text cut off in the middle of a backticked word, with the word closed: while a reply streams,
 * its last identifier is set in mono from its first letter instead of flickering when it ends.
 */
export const closeOpenSpan = (text: string): string =>
  text.split('`').length % 2 === 0 ? `${text}\`` : text;
