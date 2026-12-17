<script lang="ts">
// ActionButton — a clean async action button. The label and icon crossfade across idle,
// pending, success and error states while the button keeps a stable width. No droplets, sweeps
// or page overlays.

import { untrack, type Snippet } from 'svelte'
import Layer, { type LayerMaterial } from './Layer.svelte'

export type ActionState = 'idle' | 'pending' | 'success'
export type ActionButtonSize = 'sm' | 'md' | 'lg'

export type ActionButtonProps = {
  children?: Snippet
  onAction: () => unknown
  onActionError?: (error: unknown) => void
  pendingLabel?: string | Snippet
  successLabel?: string | Snippet
  errorLabel?: string | Snippet
  resetAfter?: number
  resetKey?: unknown
  icon?: Snippet
  material?: LayerMaterial
  size?: ActionButtonSize
  tint?: number
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  class?: string
  [key: string]: unknown
}

let {
  children,
  onAction,
  onActionError,
  pendingLabel,
  successLabel,
  errorLabel,
  resetAfter = 0,
  resetKey,
  icon,
  material = 'clear',
  size = 'md',
  tint,
  disabled = false,
  type = 'button',
  class: className = '',
  ...rest
}: ActionButtonProps = $props()

let actionState = $state<ActionState>('idle')
let failed = $state(false)
let alive = true
let runId = 0
const lastKey = untrack(() => resetKey)

const idleValue = $derived(children)
const pendingValue = $derived(pendingLabel ?? children)
const successValue = $derived(successLabel ?? children)
const errorValue = $derived(errorLabel ?? children)

const statusLabel = $derived(
  actionState === 'pending' ? pendingLabel : actionState === 'success' ? successLabel : failed ? errorLabel : undefined,
)

$effect(() => {
  alive = true
  return () => {
    alive = false
  }
})

$effect(() => {
  if (actionState !== 'success' || !resetAfter) return
  const id = window.setTimeout(() => (actionState = 'idle'), resetAfter)
  return () => window.clearTimeout(id)
})

$effect(() => {
  const currentKey = resetKey
  if (Object.is(lastKey, currentKey)) return
  runId++
  actionState = 'idle'
  failed = false
})

function run() {
  if (actionState !== 'idle' || disabled) return
  const id = ++runId
  const current = () => alive && id === runId
  failed = false
  actionState = 'pending'
  const work = new Promise<unknown>((resolve) => resolve(onAction()))
  const land = () => {
    if (!current()) return
    actionState = 'success'
  }
  const fail = (error: unknown) => {
    if (current()) {
      actionState = 'idle'
      failed = true
    }
    onActionError?.(error)
  }
  work.then(land, fail)
}
</script>

<button
  {type}
  data-glass-host=""
  data-material={material}
  data-size={size}
  data-state={actionState}
  data-failed={failed ? '' : undefined}
  aria-busy={actionState === 'pending'}
  aria-disabled={actionState !== 'idle' || undefined}
  {disabled}
  onclick={run}
  class={`lg-action ${className}`}
  {...rest}
>
  <Layer {material} {tint} />
  <span class="lg-action__labels" aria-hidden="true">
    <span class="lg-action__label" data-active={actionState === 'idle' && !failed ? '' : undefined}>
      {#if typeof idleValue === 'string'}{idleValue}{:else if idleValue}{@render idleValue()}{/if}
    </span>
    <span class="lg-action__label" data-active={actionState === 'pending' ? '' : undefined}>
      {#if typeof pendingValue === 'string'}{pendingValue}{:else if pendingValue}{@render pendingValue()}{/if}
    </span>
    <span class="lg-action__label" data-active={actionState === 'success' ? '' : undefined}>
      {#if typeof successValue === 'string'}{successValue}{:else if successValue}{@render successValue()}{/if}
    </span>
    <span class="lg-action__label" data-active={actionState === 'idle' && failed ? '' : undefined}>
      {#if typeof errorValue === 'string'}{errorValue}{:else if errorValue}{@render errorValue()}{/if}
    </span>
  </span>

  <span class="lg-action__icons" aria-hidden="true">
    <span class="lg-action__icon lg-action__icon--idle" data-active={actionState === 'idle' && !failed ? '' : undefined}>
      {#if icon}
        {@render icon()}
      {:else}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 12h14" />
          <path d="m11 5 7 7-7 7" />
        </svg>
      {/if}
    </span>
    <span class="lg-action__icon lg-action__icon--pending" data-active={actionState === 'pending' ? '' : undefined}>
      <svg class="lg-action__spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
        <path d="M21 12a9 9 0 1 1-6.22-8.56" />
      </svg>
    </span>
    <span class="lg-action__icon lg-action__icon--success" data-active={actionState === 'success' ? '' : undefined}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path class="lg-action__check" d="M4.5 12.75l6 6 9-13.5" />
      </svg>
    </span>
    <span class="lg-action__icon lg-action__icon--error" data-active={actionState === 'idle' && failed ? '' : undefined}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5.5M12 16.5v.01" />
      </svg>
    </span>
  </span>

  <span class="lg-sr-only">{@render children?.()}</span>
  <span role="status" class="lg-sr-only">
    {#if statusLabel !== undefined}
      {#if typeof statusLabel === 'string'}
        {statusLabel}
      {:else}
        {@render statusLabel()}
      {/if}
    {/if}
  </span>
</button>

<style>
  .lg-action {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    height: 2.5rem;
    padding: 0 1.15rem 0 1.25rem;
    border-radius: 9999px;
    font-family: inherit;
    font-size: 0.875rem;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    outline: none;
    transition:
      scale 110ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      background-color 180ms ease,
      color 180ms ease,
      opacity 150ms ease;
  }
  .lg-action[data-size='sm'] {
    height: 2rem;
    padding: 0 0.9rem 0 1rem;
    font-size: 0.8125rem;
  }
  .lg-action[data-size='lg'] {
    height: 3rem;
    padding: 0 1.3rem 0 1.5rem;
    font-size: 0.9375rem;
  }
  .lg-action:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }
  .lg-action[aria-disabled='true'] {
    cursor: default;
  }
  .lg-action:not([aria-disabled='true']):not(:disabled):active {
    scale: 0.97;
  }
  .lg-action:focus-visible {
    outline: 2px solid var(--ui-accent, #006ad6);
    outline-offset: 2px;
  }

  .lg-action__labels {
    display: inline-grid;
    justify-items: center;
    align-items: center;
  }
  .lg-action__label {
    grid-area: 1 / 1;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    opacity: 0;
    transform: translateY(5px);
    transition:
      opacity 130ms ease,
      transform 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
    pointer-events: none;
  }
  .lg-action__label[data-active] {
    opacity: 1;
    transform: translateY(0);
  }

  .lg-action__icons {
    display: inline-grid;
    justify-items: center;
    align-items: center;
    width: 1rem;
    height: 1rem;
    flex-shrink: 0;
  }
  .lg-action__icon {
    grid-area: 1 / 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    opacity: 0;
    transform: scale(0.8);
    transition:
      opacity 130ms ease,
      transform 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-action__icon[data-active] {
    opacity: 1;
    transform: scale(1);
  }
  .lg-action__icon :global(svg) {
    width: 100%;
    height: 100%;
  }
  .lg-action__icon--idle :global(svg) {
    transition: transform 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  @media (hover: hover) and (pointer: fine) {
    .lg-action[data-state='idle']:not([data-failed]):not(:disabled):hover .lg-action__icon--idle :global(svg) {
      transform: translateX(2px);
    }
  }
  .lg-action__spinner {
    animation: action-spin 0.8s linear infinite;
  }
  .lg-action__icon--pending:not([data-active]) .lg-action__spinner {
    animation-play-state: paused;
  }
  .lg-action__check {
    stroke-dasharray: 24;
    stroke-dashoffset: 24;
  }
  .lg-action__icon--success[data-active] .lg-action__check {
    animation: action-check 260ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)) 60ms forwards;
  }
  @keyframes action-spin {
    to {
      transform: rotate(1turn);
    }
  }
  @keyframes action-check {
    to {
      stroke-dashoffset: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .lg-action:not([aria-disabled='true']):not(:disabled):active {
      scale: 1;
    }
    .lg-action__label,
    .lg-action__icon {
      transform: none !important;
      transition-duration: 100ms !important;
    }
    .lg-action__icon--idle :global(svg) {
      transform: none !important;
    }
    .lg-action__icon--success[data-active] .lg-action__check {
      animation: none;
      stroke-dashoffset: 0;
    }
    .lg-action__spinner {
      animation-duration: 1.6s;
    }
  }
</style>
