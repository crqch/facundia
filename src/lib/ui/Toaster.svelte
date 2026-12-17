<script lang="ts">
// Toaster — a frosted toast stack. Toasts slide and fade in over 180 ms, flip as
// neighbours leave, and exit with a short fade/translate; no spring bounces, page lean, ripple
// or stack morphing. Auto-dismiss, actions and cancel are handled by the toast store.

import type { Snippet } from 'svelte'
import { flip } from 'svelte/animate'
import { cubicOut } from 'svelte/easing'
import { fly } from 'svelte/transition'
import { prefersReducedMotion } from './engine'
import {
  toastStore,
  type ToastItem,
  type ToastPosition,
} from './toast-store.svelte'

export type ToasterProps = {
  position?: ToastPosition
  maxVisible?: number
  expanded?: boolean
  gather?: boolean
  offset?: number
  title?: string | Snippet
  labels?: { less?: string; clear?: string }
  tint?: number
  blur?: number
  optics?: Record<string, unknown>
  'aria-label'?: string
  children?: Snippet<[ToastItem]>
  class?: string
  style?: string
}

let {
  position = 'bottom-end',
  maxVisible = 3,
  expanded = false,
  gather,
  offset = 16,
  tint,
  blur,
  optics,
  'aria-label': ariaLabel = 'Notifications',
  children,
  class: className = '',
  style,
}: ToasterProps = $props()

const items = $derived(expanded ? toastStore.items : toastStore.items.slice(0, Math.max(1, maxVisible)))
const side = $derived(position.startsWith('top') ? 'top' : 'bottom')
const align = $derived(position.endsWith('start') ? 'flex-start' : position.endsWith('center') ? 'center' : 'flex-end')
const unresolved = new Set<string>()
const reduced = typeof window !== 'undefined' && prefersReducedMotion()
void gather
void tint
void blur
void optics

const regionStyle = $derived(
  [
    `--toast-offset:${offset}px`,
    `inset-inline-start:${position.endsWith('start') ? `${offset}px` : 'auto'}`,
    `inset-inline-end:${position.endsWith('end') ? `${offset}px` : 'auto'}`,
    `left:${position.endsWith('center') ? `max(${offset}px, calc(50% - 11rem))` : 'auto'}`,
    `align-items:${align}`,
    `${side}:${offset}px`,
    style ?? '',
  ]
    .filter(Boolean)
    .join(';'),
)

async function runAction(item: ToastItem) {
  const action = item.action
  if (!action || unresolved.has(item.id)) return
  if (action.onAction) {
    unresolved.add(item.id)
    try {
      await action.onAction()
    } finally {
      unresolved.delete(item.id)
    }
  }
  toastStore.dismiss(item.id)
}

async function runCancel(item: ToastItem) {
  const cancel = item.cancel
  if (!cancel || unresolved.has(item.id)) return
  if (cancel.onCancel) {
    unresolved.add(item.id)
    try {
      await cancel.onCancel()
    } finally {
      unresolved.delete(item.id)
    }
  }
  toastStore.dismiss(item.id)
}
</script>

<div
  data-side={side}
  class={`lg-toaster ${className}`}
  style={regionStyle}
  aria-label={ariaLabel}
  role="region"
  onpointerenter={() => toastStore.pause()}
  onpointerleave={() => toastStore.resume()}
  onfocusin={() => toastStore.pause()}
  onfocusout={() => toastStore.resume()}
>
  <div class="lg-toaster__list">
    {#each items as item (item.id)}
      <div
        role={item.type === 'error' ? 'alert' : 'status'}
        aria-atomic="true"
        data-type={item.type}
        data-leaving={item.leaving ? '' : undefined}
        class="lg-toast"
        style:--toast-exit-y={side === 'top' ? '-6px' : '6px'}
        in:fly={{ y: reduced ? 0 : side === 'top' ? -10 : 10, duration: reduced ? 120 : 180, opacity: 0, easing: cubicOut }}
        animate:flip={{ duration: reduced ? 1 : 200, easing: cubicOut }}
      >
        <div class="lg-toast__inner">
          {#if item.component}
            {@render item.component(item)}
          {:else if children}
            {@render children(item)}
          {:else}
            {#if item.icon !== null}
              <span class="lg-toast__icon" aria-hidden="true">
                {#if item.icon}
                  {@render item.icon()}
                {:else if item.type === 'success'}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                {:else if item.type === 'error'}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
                {:else if item.type === 'info'}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.75v.01" /></svg>
                {:else if item.type === 'warning'}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5 20.5 19h-17z" /><path d="M12 10.5v3.75M12 16.9v.01" /></svg>
                {:else if item.type === 'loading'}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path data-glass-spin="" d="M21 12a9 9 0 1 1-6.22-8.56" /></svg>
                {:else}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 8v5M12 16.5v.01" /><circle cx="12" cy="12" r="9" /></svg>
                {/if}
              </span>
            {/if}

            <div class="lg-toast__text">
              {#if item.title}<div class="lg-toast__title">{item.title}</div>{/if}
              {#if item.description}<div class="lg-toast__description">{item.description}</div>{/if}
            </div>

            {#if item.cancel}
              <button type="button" class="lg-toast__btn" onclick={() => runCancel(item)}>{item.cancel.label}</button>
            {/if}
            {#if item.action}
              {#if item.action.href}
                <a href={item.action.href} class="lg-toast__btn lg-toast__btn--primary" onclick={() => toastStore.dismiss(item.id)}>{item.action.label}</a>
              {:else}
                <button type="button" class="lg-toast__btn lg-toast__btn--primary" onclick={() => runAction(item)}>{item.action.label}</button>
              {/if}
            {/if}
            {#if item.dismissible}
              <button type="button" class="lg-toast__close" aria-label="Dismiss notification" onclick={() => toastStore.dismiss(item.id)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" /></svg>
              </button>
            {/if}
          {/if}
        </div>
      </div>
    {/each}
  </div>
</div>

<style>
  .lg-toaster {
    position: fixed;
    z-index: 80;
    display: flex;
    width: min(22rem, calc(100vw - 2rem));
    flex-direction: column;
    gap: 8px;
    pointer-events: none;
    color: var(--ui-text, #171717);
  }
  .lg-toaster__list {
    display: flex;
    width: 100%;
    flex-direction: column;
    gap: 8px;
  }
  .lg-toast {
    pointer-events: auto;
    width: 100%;
    border-radius: 14px;
    background-color: var(--ui-material-strong, var(--ui-surface, #ffffff));
    box-shadow:
      inset 0 0 0 1px var(--ui-border, rgb(15 23 42 / 0.12)),
      inset 0 1px 0 var(--ui-material-border, rgb(255 255 255 / 0.6)),
      var(--ui-elevation-2, 0 10px 28px -8px rgb(16 24 40 / 0.18));
    opacity: 1;
    transform: translateY(0) scale(1);
    transition:
      opacity 150ms ease,
      transform 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .lg-toast {
      -webkit-backdrop-filter: blur(var(--ui-material-blur, 22px)) saturate(1.35);
      backdrop-filter: blur(var(--ui-material-blur, 22px)) saturate(1.35);
    }
  }
  @media (prefers-reduced-transparency: reduce) {
    .lg-toast {
      background-color: var(--ui-surface, #ffffff);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }
  .lg-toast[data-leaving] {
    opacity: 0;
    transform: translateY(var(--toast-exit-y, -6px)) scale(0.98);
    transition-duration: 150ms, 160ms;
  }
  .lg-toast__inner {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 11px 10px 11px 12px;
  }
  .lg-toast__icon {
    display: inline-flex;
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    margin-top: 1px;
    color: var(--ui-muted, #6b7280);
  }
  .lg-toast[data-type='success'] .lg-toast__icon {
    color: #16a34a;
  }
  .lg-toast[data-type='error'] .lg-toast__icon {
    color: #dc2626;
  }
  .lg-toast[data-type='warning'] .lg-toast__icon {
    color: #d97706;
  }
  .lg-toast[data-type='info'] .lg-toast__icon {
    color: #2563eb;
  }
  .lg-toast__icon svg {
    width: 100%;
    height: 100%;
  }
  .lg-toast__text {
    min-width: 0;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .lg-toast__title {
    font-size: 0.875rem;
    font-weight: 600;
    line-height: 1.3;
  }
  .lg-toast__description {
    font-size: 0.8125rem;
    line-height: 1.4;
    color: var(--ui-muted, #6b7280);
  }
  .lg-toast__btn {
    flex-shrink: 0;
    height: 28px;
    padding: 0 10px;
    scale: 1;
    border: 0;
    border-radius: 7px;
    background-color: var(--ui-surface-2, #f1f2f4);
    color: var(--ui-text, #171717);
    font: inherit;
    font-size: 0.8125rem;
    font-weight: 600;
    line-height: 1;
    cursor: pointer;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    transition: background-color 120ms ease, scale 100ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-toast__btn:active {
    scale: 0.97;
  }
  .lg-toast__btn:hover {
    background-color: color-mix(in srgb, var(--ui-text, #171717) 12%, transparent);
  }
  .lg-toast__btn--primary {
    background-color: var(--ui-text, #171717);
    color: var(--ui-surface, #ffffff);
  }
  .lg-toast__btn--primary:hover {
    background-color: color-mix(in srgb, var(--ui-text, #171717) 82%, var(--ui-surface, #ffffff));
  }
  .lg-toast__close {
    display: inline-grid;
    width: 28px;
    height: 28px;
    flex-shrink: 0;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: var(--ui-muted, #6b7280);
    cursor: pointer;
    scale: 1;
    transition: background-color 120ms ease, scale 100ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-toast__close:active {
    scale: 0.94;
  }
  .lg-toast__close:hover {
    background-color: var(--ui-surface-2, #f1f2f4);
    color: var(--ui-text, #171717);
  }
  .lg-toast__close svg {
    width: 15px;
    height: 15px;
  }
  .lg-toast :focus-visible {
    outline: 2px solid var(--ui-accent, #006ad6);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .lg-toast {
      transform: none !important;
      transition: opacity 120ms ease !important;
    }
    .lg-toast__btn:active,
    .lg-toast__close:active {
      scale: 1;
    }
  }
</style>
