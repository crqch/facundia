<script lang="ts">
// PopupAnchor — marks the trigger element of a createPopup controller.

import { untrack, type Snippet } from 'svelte'
import { getPopupContext, type Popup } from './popup-context.svelte'

export type PopupAnchorProps = {
  popup?: Popup
  children?: Snippet
  class?: string
  style?: string
  [key: string]: unknown
}

let { popup, children, class: className = '', style, ...rest }: PopupAnchorProps = $props()
const ctxPopup = getPopupContext()
const activePopup = $derived(popup ?? ctxPopup)
let wrapperEl = $state<HTMLSpanElement | undefined>()

$effect(() => {
  const p = activePopup
  const wrapper = wrapperEl
  if (!p || !wrapper) return
  return untrack(() => p.setTrigger(wrapper))
})
</script>

<span bind:this={wrapperEl} data-glass-anchor="" class={`lg-popup-anchor ${className}`} {style} {...rest}>
  {@render children?.()}
</span>

<style>
  .lg-popup-anchor {
    position: relative;
    display: inline-flex;
    align-items: center;
    isolation: isolate;
  }
</style>
