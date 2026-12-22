// The four facets that carry the palette's hues, and the thirteen entity kinds that belong to them.

export type Layer = 'intent' | 'architecture' | 'behavior' | 'reasoning';

export const LAYER_ORDER = [
  'intent',
  'architecture',
  'behavior',
  'reasoning',
] as const satisfies readonly Layer[];

const LAYER = {
  requirement: 'intent',
  constraint: 'intent',
  invariant: 'intent',
  measure: 'intent',
  component: 'architecture',
  interface: 'architecture',
  state: 'architecture',
  operation: 'behavior',
  flow: 'behavior',
  config: 'behavior',
  decision: 'reasoning',
  tradeoff: 'reasoning',
  assumption: 'reasoning',
} as const satisfies Record<string, Layer>;

export type EntityKind = keyof typeof LAYER;

export const KIND_ORDER = Object.keys(LAYER) as readonly EntityKind[];

export const layerOf = (kind: EntityKind): Layer => LAYER[kind];

/** Sentence-case English name of an entity kind (singular by default, plural when `count !== 1`). */
export const kindLabel = (kind: EntityKind, count = 1): string =>
  `${kind.charAt(0).toUpperCase()}${kind.slice(1)}${count === 1 ? '' : 's'}`;

/** Sentence-case English name of a facet. */
export const layerLabel = (layer: Layer): string => layer.charAt(0).toUpperCase() + layer.slice(1);
