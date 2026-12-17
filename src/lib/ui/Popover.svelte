<script lang="ts">
// Popover — a glass surface that drops out of its trigger button. CSS-only glass, fixed
// positioning with viewport clamping, outside/Escape dismissal and real dialog semantics.

import { tick, untrack, type Snippet } from 'svelte'
import { cubicOut } from 'svelte/easing'
import { scale } from 'svelte/transition'
import { prefersReducedMotion, type Tempo } from './engine'
import Layer, { type LayerMaterial } from './Layer.svelte'
import { setPopover } from './popover-context'
import {
  dismissOnOutside,
  placePopup,
  type PopupAlign,
  type PopupFrom,
  type PopupOpening,
  type PopupSide,
} from './popup-context.svelte'

export type PopoverProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  opening?: PopupOpening
  from?: PopupFrom
  side?: PopupSide
  align?: PopupAlign
  sideOffset?: number
  alignOffset?: number
  tempo?: Tempo
  material?: LayerMaterial
  tint?: number
  title?: string | Snippet
  description?: string | Snippet
  triggerLabel?: string
  triggerIcon?: Snippet
  disabled?: boolean
  'aria-label'?: string
  trigger?: Snippet<[{ open: () => void; close: () => void; toggle: () => void; isOpen: boolean }]>
  children?: Snippet<[{ close: () => void }]>
  class?: string
  triggerClass?: string
  style?: string
  [key: string]: unknown
}

let {
  open = $bindable(false),
  onOpenChange,
  opening = 'morph',
  from = 'bottom',
  side = 'bottom',
  align = 'center',
  sideOffset,
  alignOffset = 0,
  tempo,
  material = 'clear',
  tint,
  title,
  description,
  triggerLabel = 'Open',
  triggerIcon,
  disabled = false,
  'aria-label': ariaLabel,
  trigger,
  children,
  class: className = '',
  triggerClass = '',
  style,
  ...rest
}: PopoverProps = $props()

const uid = $props.id()
const panelId = `lg-popover-${uid}`
const titleId = `lg-popover-title-${uid}`
const descId = `lg-popover-desc-${uid}`
const gap = $derived(sideOffset ?? (opening === 'morph' ? 6 : 8))
const reduced = typeof window !== 'undefined' && prefersReducedMotion()
const enterT = { duration: reduced ? 110 : 180, start: reduced ? 1 : 0.96, opacity: 0, easing: cubicOut }
const leaveT = { duration: reduced ? 90 : 130, start: reduced ? 1 : 0.98, opacity: 0, easing: cubicOut }

let anchorEl = $state<HTMLSpanElement | undefined>()
let triggerBtn = $state<HTMLButtonElement | undefined>()
let panelEl = $state<HTMLDivElement | undefined>()
let placementRelease: (() => void) | null = null


function setOpen(next: boolean) {
  if (open === next) return
  open = next
  onOpenChange?.(next)
}

function close() {
  setOpen(false)
}

function toggle() {
  if (disabled) return
  setOpen(!open)
}

setPopover({ close })

function focusTrigger() {
  if (triggerBtn) triggerBtn.focus({ preventScroll: true })
  else anchorEl?.querySelector<HTMLElement>('button, a, [tabindex]')?.focus({ preventScroll: true })
}

$effect(() => {
  if (!open) {
    placementRelease?.()
    placementRelease = null
    return
  }
  let cancelled = false
  const currentGap = gap
  untrack(() => {
    void tick().then(() => {
      if (cancelled || !panelEl || !anchorEl) return
      placementRelease?.()
      placementRelease = placePopup(anchorEl, panelEl, { side, align, gap: currentGap, alignOffset })
      panelEl?.focus({ preventScroll: true })
    })
  })
  const dismiss = dismissOnOutside(
    () => [anchorEl, panelEl],
    (reason) => {
      close()
      if (reason === 'escape') focusTrigger()
    },
  )
  return () => {
    cancelled = true
    dismiss()
    placementRelease?.()
    placementRelease = null
  }
})

const triggerStyle = $derived(tint !== undefined ? `--lg-popup-tint:${Math.min(1, Math.max(0, tint))};` : undefined)
</script>

<span bind:this={anchorEl} class="lg-pop-anchor lg-popover-anchor">
  {#if trigger}
    {@render trigger({ open: () => setOpen(true), close, toggle, isOpen: open })}
  {:else}
    <button
      bind:this={triggerBtn}
      type="button"
      data-glass-host=""
      data-material={material}
      data-size="md"
      class={`lg-btn lg-btn--pill lg-popover-trigger ${triggerClass}`}
      style={triggerStyle}
      {disabled}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={panelId}
      onclick={toggle}
    >
      <Layer {material} tint={tint ?? 0.62} />
      {#if triggerIcon}
        <span class="lg-popover-trigger__icon" aria-hidden="true">{@render triggerIcon()}</span>
      {/if}
      <span class="lg-popover-trigger__label">{triggerLabel}</span>
    </button>
  {/if}
</span>

{#if open}
  <div
    bind:this={panelEl}
    in:scale={enterT}
    out:scale={leaveT}
    id={panelId}
    role="dialog"
    aria-modal="false"
    aria-labelledby={title ? titleId : undefined}
    aria-describedby={description ? descId : undefined}
    aria-label={!title ? ariaLabel ?? triggerLabel : undefined}
    tabindex="-1"
    data-glass-host=""
    data-glass-popup=""
    data-open=""
    data-material={material}
    class={`lg-pop lg-popover-surface ${className}`}
    style={style}
    {...rest}
  >
    <div class="lg-popover-body">
      {#if title}
        <h2 id={titleId} class="lg-popover-title">
          {#if typeof title === 'string'}{title}{:else}{@render title()}{/if}
        </h2>
      {/if}
      {#if description}
        <p id={descId} class="lg-popover-description">
          {#if typeof description === 'string'}{description}{:else}{@render description()}{/if}
        </p>
      {/if}
      <div class="lg-popover-content">{@render children?.({ close })}</div>
    </div>
  </div>
{/if}

<style>
  .lg-pop-anchor {
    position: relative;
    display: inline-flex;
    align-items: center;
    isolation: isolate;
  }
  .lg-popover-trigger {
    height: 3rem;
    gap: 0.5rem;
    padding: 0 1.25rem;
    font-size: 0.9375rem;
    font-weight: 500;
  }
  .lg-popover-trigger__icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
  }
  .lg-popover-trigger__icon :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .lg-popover-trigger__label {
    display: inline-flex;
    align-items: center;
  }

  .lg-popover-surface {
    width: 18rem;
    max-width: calc(100vw - 20px);
    padding: 1.05rem;
    border-radius: 16px;
    font-size: 0.9375rem;
  }
  .lg-popover-body {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
  }
  .lg-popover-title {
    margin: 0;
    padding: 0 0.25rem;
    font-size: 1.0625rem;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.015em;
  }
  .lg-popover-description {
    margin: -0.25rem 0 0;
    padding: 0 0.25rem;
    font-size: 0.875rem;
    line-height: 1.5;
    opacity: 0.68;
  }
  .lg-popover-content {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }
  .lg-popover-content :global(.lg-popover-close) {
    height: 2.5rem;
  }
</style>
