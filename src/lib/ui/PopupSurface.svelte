<script lang="ts">
// PopupSurface — the glass surface of a createPopup controller.

import { untrack, type Snippet } from 'svelte'
import type { LayerMaterial } from './Layer.svelte'
import { getPopupContext, type Popup } from './popup-context.svelte'

export type PopupSurfaceProps = {
  popup?: Popup
  forceMount?: boolean
  children?: Snippet
  material?: LayerMaterial
  tint?: number
  class?: string
  style?: string
  [key: string]: unknown
}

let {
  popup,
  forceMount = false,
  children,
  material = 'clear',
  tint,
  class: className = '',
  style,
  ...rest
}: PopupSurfaceProps = $props()

const ctxPopup = getPopupContext()
const activePopup = $derived(popup ?? ctxPopup)
let panelEl = $state<HTMLDivElement | undefined>()

const shouldMount = $derived(forceMount || !!activePopup?.open)

$effect(() => {
  const p = activePopup
  const el = panelEl
  if (!p) return
  if (!el) return
  return untrack(() => p.setPanel(el))
})
</script>

{#if children}
  {#if shouldMount}
    <div
      bind:this={panelEl}
      data-glass-host=""
      data-glass-popup=""
      data-open=""
      data-material={material}
      tabindex="-1"
      class={`lg-pop lg-popup-surface ${className}`}
      {style}
      {...rest}
    >
      <div class="lg-pop__inner">{@render children()}</div>
    </div>
  {/if}
{/if}
