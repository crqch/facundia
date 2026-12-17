<script lang="ts">
// Badge — a small, static tonal pill with a word and an optional dot. Override `background`
// and `color` with `style` for brand colours; no moving light.

import type { Snippet } from 'svelte'

export type BadgeProps = {
  text?: string
  children?: Snippet
  dotColor?: string
  speed?: number
  tint?: number
  class?: string
  [key: string]: unknown
}

let {
  text,
  children,
  dotColor,
  speed = 0.4,
  tint = 0.82,
  class: className = '',
  ...rest
}: BadgeProps = $props()
void speed
void tint
</script>

<span class={`lg-badge ${className}`} {...rest}>
  <span class="lg-badge__text">
    {#if text !== undefined}{text}{:else if children}{@render children()}{/if}
  </span>
  <span aria-hidden="true" class="lg-badge__dot" style:background={dotColor ?? 'currentColor'}></span>
</span>

<style>
  .lg-badge {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.32rem;
    width: max-content;
    min-width: 3.25rem;
    height: 1.5rem;
    padding: 0 0.6rem;
    border-radius: 9999px;
    background-color: var(--ui-surface-2, #f1f2f4);
    color: var(--ui-text, #171717);
    font-size: 0.75rem;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.005em;
    pointer-events: none;
    box-shadow:
      inset 0 0 0 1px var(--ui-border, rgb(15 23 42 / 0.12)),
      var(--ui-shadow, 0 1px 2px rgb(16 24 40 / 0.06));
  }
  .lg-badge__text {
    display: block;
    white-space: nowrap;
  }
  .lg-badge__dot {
    display: block;
    width: 0.2rem;
    height: 0.2rem;
    flex-shrink: 0;
    border-radius: 9999px;
    opacity: 0.75;
  }
</style>
