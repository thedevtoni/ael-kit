/** What Page Up, Page Down and Shift with an arrow move by: a tenth of the span, in whole steps. */
export const largeStep = (min: number, max: number, step: number): number =>
  Math.max(1, Math.round((max - min) / 10 / step)) * step;
