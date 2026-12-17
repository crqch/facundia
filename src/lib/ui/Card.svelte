<script lang="ts">
// Card — an elevated card with a restrained frosted surface and a hairline border.
// Where `backdrop-filter` is unavailable, or transparency is reduced, it renders a solid fill.
// API-compatible with crqch/liquid-glass-sv (MIT).

import type { Snippet } from 'svelte'
import Layer, { type LayerMaterial, type LayerOptics } from './Layer.svelte'

export type CardProps = {
  children?: Snippet
  /** `'clear'` uses the frosted material; `'tinted'` keeps the card's own background colour. */
  material?: LayerMaterial
  /** Kept for API compatibility; ignored. */
  tint?: number
  /** Kept for API compatibility; ignored. */
  blur?: number
  /** Kept for API compatibility; ignored. */
  live?: boolean
  /** Kept for API compatibility; ignored. */
  optics?: LayerOptics
  class?: string
  style?: string
  [key: string]: unknown
}

let {
  children,
  material = 'clear',
  tint,
  blur = 10,
  live = false,
  optics,
  class: className = '',
  style,
  ...rest
}: CardProps = $props()

const hasOwnCorners = $derived(/(^|\s)!?rounded-/.test(className))
$effect(() => {
  void tint
  void blur
  void live
  void optics
})
</script>

<div
  data-glass-host=""
  data-material={material}
  class="lg-card {material === 'clear' ? 'lg-glass-fallback' : ''} {hasOwnCorners ? '' : 'lg-card--round'} {className}"
  {style}
  {...rest}
>
  <!-- The surface layer must be the host's first child. -->
  <Layer {material} swell={false} />
  {@render children?.()}
</div>
