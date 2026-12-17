<script lang="ts">
// Button — a solid, tonal button with a Material-style state layer, a subtle 0.97 press
// scale and optional async pending state. No swell, stretch, drag or glass morph.
// API-compatible with crqch/liquid-glass-sv (MIT).
//
//   <Button>Get started</Button>
//   <Button material="tinted" class="bg-sky-500 text-white">Save</Button>
//   <Button href="/docs">Read the docs</Button>

import type { Snippet } from 'svelte'
import Layer, { type LayerMaterial } from './Layer.svelte'
import Swap from './Swap.svelte'

export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl'

export type ButtonProps = {
  children?: Snippet
  /** `'clear'` uses the default tonal surface and its state layers; `'tinted'` keeps your own background colour. */
  material?: LayerMaterial
  size?: ButtonSize
  /** An icon element, e.g. a snippet with an SVG. */
  icon?: Snippet
  iconPosition?: 'start' | 'end'
  /** Kept for API compatibility; ignored. */
  tint?: number
  /** Kept for API compatibility; buttons always stay in place. */
  pull?: boolean
  /** Kept for API compatibility; ignored. */
  tempo?: 'default' | 'quick'
  /** Render a link instead of a button. */
  href?: string
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  class?: string
  /** Return a promise to stay pending (and announced) until it settles. */
  onclick?: (event: MouseEvent) => unknown
  [key: string]: unknown
}

let {
  children,
  material = 'clear',
  size = 'md',
  icon,
  iconPosition = 'end',
  tint,
  pull = true,
  tempo,
  href,
  disabled = false,
  type = 'button',
  class: className = '',
  onclick,
  ...rest
}: ButtonProps = $props()

let pending = $state(false)
const hasOwnCorners = $derived(/(^|\s)!?rounded-/.test(className))
const classes = $derived(
  `lg-btn ${hasOwnCorners ? '' : 'lg-btn--pill'} ${material === 'clear' ? 'lg-glass-fallback' : ''} ${className}`,
)

async function handleClick(event: MouseEvent) {
  if (pending || disabled) {
    event.preventDefault()
    return
  }
  const result = onclick?.(event)
  if (result && typeof (result as Promise<unknown>).then === 'function') {
    pending = true
    try {
      await result
    } finally {
      pending = false
    }
  }
}
</script>

{#snippet content()}
  <Layer {material} {tint} {pull} />
  {#if icon && iconPosition === 'start'}
    <span class="lg-icon"><Swap>{@render icon()}</Swap></span>
  {/if}
  <Swap>{@render children?.()}</Swap>
  {#if icon && iconPosition === 'end'}
    <span class="lg-icon"><Swap>{@render icon()}</Swap></span>
  {/if}
{/snippet}

{#if href}
  <a
    data-glass-host=""
    data-material={material}
    data-size={size}
    data-glass-tempo={tempo}
    {href}
    class={classes}
    aria-disabled={disabled || pending || undefined}
    aria-busy={pending || undefined}
    onclick={handleClick}
    {...rest}
  >
    {@render content()}
  </a>
{:else}
  <button
    data-glass-host=""
    data-material={material}
    data-size={size}
    data-glass-tempo={tempo}
    {type}
    {disabled}
    class={classes}
    aria-disabled={pending || undefined}
    aria-busy={pending || undefined}
    onclick={handleClick}
    {...rest}
  >
    {@render content()}
  </button>
{/if}
