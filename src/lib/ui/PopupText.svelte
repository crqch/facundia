<script lang="ts">
// PopupText — a plain text slot with an sr-only copy of `text`. `delay` is kept for API
// compatibility; no stagger animation plays.

import type { Snippet } from 'svelte'

export type PopupTextProps = {
  text?: string
  delay?: number
  class?: string
  style?: string
  children?: Snippet
}

let { text, delay = 0, class: className = '', style, children }: PopupTextProps = $props()
</script>

<span class={className} {style}>
  {#if text !== undefined}
    <span class="lg-sr-only">{text}</span>
    <span aria-hidden="true">{text}</span>
  {:else}
    {@render children?.()}
  {/if}
</span>


