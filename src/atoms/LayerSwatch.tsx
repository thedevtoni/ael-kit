import type { Layer } from './kinds.ts';
import { TONE } from './tone.ts';

/** The 7px square that stands for a facet in trees, legends and keys. `forbid` is the boundary red. */
export function LayerSwatch({ layer, className = '' }: { layer: Layer | 'forbid'; className?: string }) {
  const fill = layer === 'forbid' ? 'bg-forbid' : TONE[layer].bg;
  return <span aria-hidden className={`size-[7px] shrink-0 ${fill} ${className}`} />;
}
