<script lang="ts">
// SlideToConfirm — a slide-to-confirm control. Drag the thumb (or use the keyboard) to
// confirm; releasing early glides back over 180 ms and the check draws in on success. A quiet
// glint sweeps across the idle label (off while dragging, pending or under reduced motion).

import type { Snippet } from 'svelte'
import { clamp } from './engine'

export type SlideState = 'idle' | 'pending' | 'success'
export type SlideSize = 'sm' | 'md' | 'lg' | 'xl'

export type SlideToConfirmProps = {
  text?: string
  children?: Snippet
  onConfirm: () => unknown
  onConfirmError?: (error: unknown) => void
  pendingLabel?: string
  successLabel?: string
  errorLabel?: string
  threshold?: number
  resetAfter?: number
  hint?: boolean
  shimmer?: boolean
  icon?: Snippet
  size?: SlideSize
  fillClassName?: string
  fillColor?: string
  fillTextColor?: string
  fill?: boolean
  mirror?: boolean
  disabled?: boolean
  class?: string
  [key: string]: unknown
}

let {
  text,
  children,
  onConfirm,
  onConfirmError,
  pendingLabel,
  successLabel,
  errorLabel,
  threshold = 0.9,
  resetAfter = 0,
  icon,
  size = 'md',
  fillColor,
  fillTextColor = '#ffffff',
  fill = true,
  disabled = false,
  class: className = '',
  ...rest
}: SlideToConfirmProps = $props()

let hostEl = $state<HTMLDivElement | undefined>()
let thumbEl = $state<HTMLDivElement | undefined>()
let probeEl = $state<HTMLSpanElement | undefined>()
let measuredText = $state('Slide to confirm')
let phase = $state<SlideState>('idle')
let failed = $state(false)
let x = $state(0)
let trackW = $state(0)
let thumbW = $state(0)
let dragging = $state(false)

let alive = true
let runId = 0
let drag: { id: number; startX: number; startPos: number; maxX: number } | null = null

const maxX = $derived(Math.max(0, trackW - thumbW - 8))
const fraction = $derived(maxX > 0 ? clamp(x / maxX, 0, 1) : 0)
const label = $derived(text ?? measuredText)
const resolvedLabel = $derived.by(() => {
  if (phase === 'pending') return pendingLabel ?? label
  if (phase === 'success') return successLabel ?? label
  if (failed) return errorLabel ?? label
  return label
})
const accent = $derived(fillColor ?? 'var(--ui-accent, #006ad6)')
const fullFill = $derived(Math.max(0, trackW - 8))
const fillWidth = $derived(
  !fill ? 0 : phase === 'pending' || phase === 'success' ? fullFill : x > 0 ? Math.min(fullFill, x + thumbW) : 0,
)

$effect(() => {
  alive = true
  return () => {
    alive = false
  }
})

$effect(() => {
  const el = probeEl
  if (!el) return
  const read = () => {
    const next = el.textContent?.replace(/\s+/g, ' ').trim()
    if (next) measuredText = next
  }
  read()
  const mo = new MutationObserver(read)
  mo.observe(el, { childList: true, characterData: true, subtree: true })
  return () => mo.disconnect()
})

$effect(() => {
  const host = hostEl
  const thumb = thumbEl
  if (!host || !thumb) return
  const read = () => {
    trackW = host.clientWidth
    thumbW = thumb.offsetWidth
  }
  read()
  const ro = new ResizeObserver(read)
  ro.observe(host)
  ro.observe(thumb)
  return () => ro.disconnect()
})

$effect(() => {
  if (x > maxX) x = maxX
})

$effect(() => {
  if (phase !== 'success' || !resetAfter) return
  const id = window.setTimeout(() => {
    if (!alive) return
    phase = 'idle'
    failed = false
    springHome()
  }, resetAfter)
  return () => window.clearTimeout(id)
})

function springHome() {
  x = 0
}

function onPointerDown(event: PointerEvent) {
  if (disabled || phase !== 'idle' || event.button !== 0 || !hostEl || !thumbEl) return
  const rect = hostEl.getBoundingClientRect()
  const onThumb = thumbEl.contains(event.target as Node)
  const localX = event.clientX - rect.left - thumbW / 2 - 4
  const startPos = onThumb ? clamp(x, 0, maxX) : clamp(localX, 0, maxX)
  drag = { id: event.pointerId, startX: event.clientX, startPos, maxX }
  x = startPos
  dragging = true
  failed = false
  try {
    hostEl.setPointerCapture(event.pointerId)
  } catch {
    // ignore
  }
}

function onPointerMove(event: PointerEvent) {
  if (!drag || event.pointerId !== drag.id) return
  x = clamp(drag.startPos + (event.clientX - drag.startX), 0, drag.maxX)
}

function onPointerUp(event: PointerEvent) {
  if (!drag || event.pointerId !== drag.id) return
  const d = drag
  drag = null
  dragging = false
  try {
    hostEl?.releasePointerCapture(event.pointerId)
  } catch {
    // ignore
  }
  if (x >= d.maxX * clamp(threshold, 0.1, 1) || x >= d.maxX - 1) void confirm()
  else springHome()
}

async function confirm() {
  if (phase !== 'idle' || disabled) return
  const id = ++runId
  phase = 'pending'
  failed = false
  x = maxX
  try {
    await Promise.resolve(onConfirm())
    if (!alive || id !== runId) return
    phase = 'success'
  } catch (error) {
    if (!alive || id !== runId) return
    phase = 'idle'
    failed = true
    springHome()
    onConfirmError?.(error)
  }
}

function onKeyDown(event: KeyboardEvent) {
  if (disabled || phase !== 'idle') return
  const step = maxX / 10
  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
    event.preventDefault()
    failed = false
    x = Math.min(maxX, x + step)
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
    event.preventDefault()
    failed = false
    x = Math.max(0, x - step)
  } else if (event.key === 'Home') {
    event.preventDefault()
    failed = false
    springHome()
  } else if (event.key === 'End' || event.key === ' ' || event.key === 'Enter') {
    event.preventDefault()
    void confirm()
  }
}

const rootStyle = $derived(
  [
    `--lg-slide-x:${x.toFixed(2)}px`,
    `--lg-slide-accent:${accent}`,
    `--lg-slide-check:${fillTextColor}`,
  ].join(';'),
)
</script>

<div
  bind:this={hostEl}
  role="slider"
  tabindex={disabled ? -1 : 0}
  aria-label={label}
  aria-valuemin={0}
  aria-valuemax={100}
  aria-valuenow={Math.round(fraction * 100)}
  aria-valuetext={resolvedLabel}
  aria-disabled={disabled || undefined}
  aria-busy={phase === 'pending' || undefined}
  data-size={size}
  data-state={phase}
  data-failed={failed ? '' : undefined}
  data-disabled={disabled ? '' : undefined}
  data-dragging={dragging ? '' : undefined}
  class={`lg-slide ${className}`}
  style={rootStyle}
  onpointerdown={onPointerDown}
  onpointermove={onPointerMove}
  onpointerup={onPointerUp}
  onpointercancel={onPointerUp}
  onkeydown={onKeyDown}
  {...rest}
>
  <div aria-hidden="true" class="lg-slide__bed"></div>

  <div aria-hidden="true" class="lg-slide__fill" style:width={`${fillWidth}px`} data-active={fillWidth > 0 ? '' : undefined}></div>

  <div class="lg-slide__label" data-failed={failed ? '' : undefined} data-state={phase}>
    {#key resolvedLabel}
      <span class="lg-slide__label-text" data-text={resolvedLabel}>{resolvedLabel}</span>
    {/key}
  </div>

  <div bind:this={thumbEl} aria-hidden="true" class="lg-slide__thumb" data-state={phase} data-dragging={dragging ? '' : undefined}>
    {#if phase === 'pending'}
      <svg class="lg-slide__spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
        <path d="M21 12a9 9 0 1 1-6.22-8.56" />
      </svg>
    {:else if phase === 'success'}
      <svg class="lg-slide__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4.5 12.75l6 6 9-13.5" />
      </svg>
    {:else if icon}
      {@render icon()}
    {:else}
      <svg class="lg-slide__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="m9 5.5 6.5 6.5L9 18.5" />
      </svg>
    {/if}
  </div>

  <span bind:this={probeEl} class="lg-sr-only">
    {#if text !== undefined}{text}{:else if children}{@render children()}{/if}
  </span>
  <span class="lg-sr-only" role="status" aria-live="polite">
    {#if phase === 'pending' && pendingLabel}{pendingLabel}{:else if phase === 'success' && successLabel}{successLabel}{/if}
  </span>
</div>

<style>
  .lg-slide {
    --lg-slide-h: 3rem;
    --lg-slide-thumb: calc(var(--lg-slide-h) - 8px);
    --lg-slide-font: 0.875rem;
    position: relative;
    display: block;
    width: 100%;
    height: var(--lg-slide-h);
    border-radius: 9999px;
    font-size: var(--lg-slide-font);
    font-weight: 550;
    white-space: nowrap;
    color: var(--ui-text, #171717);
    cursor: grab;
    outline: none;
    touch-action: pan-y;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  .lg-slide[data-size='sm'] {
    --lg-slide-h: 2.5rem;
    --lg-slide-font: 0.8125rem;
  }
  .lg-slide[data-size='lg'] {
    --lg-slide-h: 3.5rem;
    --lg-slide-font: 0.9375rem;
  }
  .lg-slide[data-size='xl'] {
    --lg-slide-h: 5rem;
    --lg-slide-font: 1.125rem;
  }
  .lg-slide[data-dragging] {
    cursor: grabbing;
  }
  .lg-slide[data-disabled] {
    cursor: not-allowed;
    opacity: 0.45;
  }
  .lg-slide:focus-visible {
    outline: 2px solid var(--ui-accent, #006ad6);
    outline-offset: 2px;
  }

  .lg-slide__bed {
    position: absolute;
    inset: 0;
    border-radius: 9999px;
    background-color: var(--ui-surface-2, #f1f2f4);
    box-shadow: inset 0 0 0 1px var(--ui-border, rgb(15 23 42 / 0.12));
    transition: box-shadow 150ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  @media (hover: hover) and (pointer: fine) {
    .lg-slide:not([data-disabled]):hover .lg-slide__bed {
      box-shadow:
        inset 0 0 0 1px var(--ui-border-strong, rgb(15 23 42 / 0.2)),
        0 1px 2px rgb(16 24 40 / 0.04);
    }
  }

  .lg-slide__fill {
    position: absolute;
    top: 4px;
    left: 4px;
    height: calc(100% - 8px);
    border-radius: 9999px;
    background-color: color-mix(in srgb, var(--lg-slide-accent, #006ad6) 20%, transparent);
    transition: width 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-slide[data-dragging] .lg-slide__fill {
    transition: none;
  }
  .lg-slide[data-state='success'] .lg-slide__fill {
    background-color: color-mix(in srgb, var(--lg-slide-accent, #006ad6) 14%, transparent);
  }

  .lg-slide__label {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    padding: 0 calc(var(--lg-slide-thumb) + 0.75rem);
    pointer-events: none;
    transition: opacity 140ms ease;
  }
  .lg-slide[data-dragging] .lg-slide__label {
    opacity: 0.5;
  }
  .lg-slide__label-text {
    position: relative;
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    color: color-mix(in srgb, currentColor 66%, transparent);
    animation: slide-label-in 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)) both;
  }
  @keyframes slide-label-in {
    from {
      opacity: 0;
    }
  }
  /* A quiet light band clipped to the letters; sweeps once every ~3.2s while idle. */
  .lg-slide__label-text::after {
    content: attr(data-text);
    position: absolute;
    inset: 0;
    color: transparent;
    background-image: linear-gradient(
      105deg,
      transparent 0%,
      transparent 39%,
      var(--lg-slide-glint, #ffffff) 50%,
      transparent 61%,
      transparent 100%
    );
    background-size: 300% 100%;
    background-repeat: no-repeat;
    background-position: 6% 0;
    -webkit-background-clip: text;
    background-clip: text;
    pointer-events: none;
    opacity: 1;
    animation: slide-glint 3.2s linear infinite;
  }
  @keyframes slide-glint {
    0%,
    55% {
      background-position: 6% 0;
    }
    82%,
    100% {
      background-position: 94% 0;
    }
  }
  .lg-slide:not([data-state='idle']) .lg-slide__label-text::after,
  .lg-slide[data-dragging] .lg-slide__label-text::after,
  .lg-slide[data-failed] .lg-slide__label-text::after {
    animation: none;
    opacity: 0;
  }
  .lg-slide__label[data-failed] {
    color: #dc2626;
  }
  .lg-slide__label[data-failed] .lg-slide__label-text {
    color: #dc2626;
  }

  .lg-slide__thumb {
    position: absolute;
    top: 4px;
    left: 4px;
    z-index: 2;
    display: flex;
    width: var(--lg-slide-thumb);
    height: var(--lg-slide-thumb);
    align-items: center;
    justify-content: center;
    border-radius: 9999px;
    background-color: var(--ui-surface, #fff);
    color: var(--ui-text, #171717);
    box-shadow:
      inset 0 0 0 1px var(--ui-border, rgb(15 23 42 / 0.12)),
      0 2px 6px rgb(16 24 40 / 0.16);
    /* `translate` is applied after `scale`: dragging (scale > 1) never speeds up or offsets
       the thumb's travel relative to the pointer. */
    translate: var(--lg-slide-x, 0px) 0;
    scale: 1;
    transition:
      translate 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      scale 120ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      box-shadow 150ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      background-color 160ms ease,
      color 160ms ease;
    cursor: grab;
    will-change: translate;
  }
  @media (hover: hover) and (pointer: fine) {
    .lg-slide:not([data-disabled]):not([data-dragging]):hover .lg-slide__thumb {
      box-shadow:
        inset 0 0 0 1px var(--ui-border-strong, rgb(15 23 42 / 0.2)),
        0 2px 8px rgb(16 24 40 / 0.18),
        0 0 0 5px color-mix(in srgb, var(--lg-slide-accent, #006ad6) 10%, transparent);
    }
  }
  .lg-slide[data-dragging] .lg-slide__thumb {
    transition:
      scale 120ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      box-shadow 150ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      background-color 160ms ease,
      color 160ms ease;
    scale: 1.03;
    cursor: grabbing;
    box-shadow:
      inset 0 0 0 1px var(--ui-border-strong, rgb(15 23 42 / 0.2)),
      0 2px 8px rgb(16 24 40 / 0.18),
      0 0 0 6px color-mix(in srgb, var(--lg-slide-accent, #006ad6) 14%, transparent);
  }
  .lg-slide__arrow {
    transition: translate 160ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  @media (hover: hover) and (pointer: fine) {
    .lg-slide[data-state='idle']:not([data-disabled]):not([data-dragging]):hover .lg-slide__arrow {
      translate: 2px 0;
    }
  }
  .lg-slide__thumb svg {
    width: 1.125rem;
    height: 1.125rem;
    flex-shrink: 0;
  }
  .lg-slide[data-size='sm'] .lg-slide__thumb svg {
    width: 1rem;
    height: 1rem;
  }
  .lg-slide[data-size='lg'] .lg-slide__thumb svg {
    width: 1.25rem;
    height: 1.25rem;
  }
  .lg-slide[data-size='xl'] .lg-slide__thumb svg {
    width: 1.5rem;
    height: 1.5rem;
  }
  .lg-slide__thumb :global(.square) {
    display: block;
    width: 1.4rem;
    height: 1.4rem;
    border-radius: 4px;
    background: currentColor;
  }
  .lg-slide__thumb[data-state='success'] {
    background: var(--lg-slide-accent, #006ad6);
    border-color: transparent;
    color: var(--lg-slide-check, #fff);
  }
  .lg-slide__thumb[data-state='pending'] {
    color: var(--ui-text, #171717);
  }
  .lg-slide__spinner {
    animation: lg-slide-spin 0.8s linear infinite;
  }
  .lg-slide__check path {
    stroke-dasharray: 26;
    stroke-dashoffset: 26;
    animation: lg-slide-check 260ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)) 70ms forwards;
  }
  @keyframes lg-slide-spin {
    to {
      transform: rotate(1turn);
    }
  }
  @keyframes lg-slide-check {
    to {
      stroke-dashoffset: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .lg-slide__spinner {
      animation-duration: 1.6s;
    }
    .lg-slide__label,
    .lg-slide__fill,
    .lg-slide__thumb {
      transition-duration: 1ms !important;
    }
    .lg-slide[data-dragging] .lg-slide__thumb {
      scale: 1;
    }
    .lg-slide__label-text::after {
      display: none;
    }
    .lg-slide__arrow,
    .lg-slide[data-state='idle']:not([data-disabled]):hover .lg-slide__arrow {
      transition: none;
      translate: 0 0;
    }
    .lg-slide__label-text {
      animation-name: slide-label-fade;
    }
    @keyframes slide-label-fade {
      from {
        opacity: 0;
      }
    }
    .lg-slide__check path {
      animation: none;
      stroke-dashoffset: 0;
    }
  }
</style>
