<script module lang="ts">
import type { Snippet } from 'svelte'
import type { LayerMaterial, LayerOptics } from './Layer.svelte'
import type { Tempo } from './engine'

export type AccordionVariant = 'basic' | 'tiles'

export type AccordionItem = {
  value: string
  title: string | Snippet
  content: string | Snippet
  disabled?: boolean
  badge?: string | Snippet
  icon?: Snippet
}

export type AccordionProps = {
  items: readonly AccordionItem[]
  value?: string | string[] | null
  onValueChange?: (value: string | string[] | null) => void
  multiple?: boolean
  collapsible?: boolean
  variant?: AccordionVariant
  bounce?: boolean
  tempo?: Tempo
  material?: LayerMaterial
  tint?: number
  blur?: number
  optics?: LayerOptics
  disabled?: boolean
  class?: string
  style?: string
  [key: string]: unknown
}
</script>

<script lang="ts">
// Accordion — a collapsible list. Height opens/closes with a 200 ms CSS grid transition,
// the content fades and slides in, and the chevron rotates; no springs or measuring loops.

let {
  items,
  value = $bindable<string | string[] | null>(null),
  onValueChange,
  multiple = false,
  collapsible = false,
  variant = 'basic',
  disabled = false,
  class: className = '',
  style = '',
  ...rest
}: AccordionProps = $props()

const uid = $props.id()

const openValues = $derived.by<string[]>(() => {
  if (Array.isArray(value)) return value
  return value == null ? [] : [value]
})

function isOpen(v: string) {
  return openValues.includes(v)
}

function toggle(item: AccordionItem) {
  if (disabled || item.disabled) return
  const opening = !isOpen(item.value)
  if (multiple) {
    const current = openValues
    const next = opening ? [...current, item.value] : current.filter((v) => v !== item.value)
    value = next
    onValueChange?.(next)
    return
  }
  if (opening) {
    value = item.value
    onValueChange?.(item.value)
  } else if (collapsible) {
    value = null
    onValueChange?.(null)
  }
}
</script>

<div
  data-variant={variant}
  class={`lg-accordion lg-accordion--${variant} ${className}`}
  {style}
  {...rest}
>
  {#each items as item (item.value)}
    {@const open = isOpen(item.value)}
    {@const itemDisabled = disabled || Boolean(item.disabled)}
    {@const triggerId = `${uid}-trigger-${item.value}`}
    {@const panelId = `${uid}-panel-${item.value}`}
    <div class="lg-accordion-item" data-open={open ? '' : undefined} data-disabled={itemDisabled ? '' : undefined}>
      <h3 class="lg-accordion-heading">
        <button
          type="button"
          id={triggerId}
          class="lg-accordion-trigger"
          aria-expanded={open}
          aria-controls={panelId}
          disabled={itemDisabled}
          onclick={() => toggle(item)}
        >
          <span class="lg-accordion-trigger-main">
            {#if item.icon}
              <span class="lg-accordion-icon" aria-hidden="true">{@render item.icon()}</span>
            {/if}
            <span class="lg-accordion-title">
              {#if typeof item.title === 'string'}{item.title}{:else}{@render item.title()}{/if}
            </span>
          </span>
          <span class="lg-accordion-trigger-meta">
            {#if item.badge !== undefined}
              <span class="lg-accordion-badge">
                {#if typeof item.badge === 'string'}{item.badge}{:else}{@render item.badge()}{/if}
              </span>
            {/if}
            <svg class="lg-accordion-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </button>
      </h3>
      <div id={panelId} role="region" aria-labelledby={triggerId} class="lg-accordion-panel" data-open={open ? '' : undefined} aria-hidden={!open}>
        <div class="lg-accordion-panel-inner">
          <div class="lg-accordion-content">
            {#if typeof item.content === 'string'}{item.content}{:else}{@render item.content()}{/if}
          </div>
        </div>
      </div>
    </div>
  {/each}
</div>

<style>
  .lg-accordion {
    display: flex;
    width: 100%;
    flex-direction: column;
    gap: 8px;
    color: var(--ui-text, #171717);
  }
  .lg-accordion-item {
    border-radius: 14px;
    background-color: var(--ui-surface, #ffffff);
    box-shadow:
      inset 0 0 0 1px var(--ui-border, rgb(15 23 42 / 0.12)),
      var(--ui-shadow, 0 1px 2px rgb(15 23 42 / 0.05));
    overflow: hidden;
    transition: box-shadow 160ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-accordion-item[data-open] {
    box-shadow:
      inset 0 0 0 1px var(--ui-border-strong, rgb(15 23 42 / 0.2)),
      var(--ui-shadow, 0 1px 2px rgb(15 23 42 / 0.05));
  }
  .lg-accordion-item[data-disabled] {
    opacity: 0.5;
  }
  .lg-accordion-heading {
    margin: 0;
  }
  .lg-accordion-trigger {
    display: flex;
    width: 100%;
    min-height: 3rem;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 0 1rem;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 0.9375rem;
    font-weight: 600;
    text-align: left;
    cursor: pointer;
    outline: none;
    transition: background-color 120ms ease;
  }
  .lg-accordion-trigger:disabled {
    cursor: not-allowed;
  }
  @media (hover: hover) and (pointer: fine) {
    .lg-accordion-trigger:not(:disabled):hover {
      background: color-mix(in srgb, var(--ui-text, #171717) 4%, transparent);
    }
  }
  .lg-accordion-trigger:not(:disabled):active {
    background: color-mix(in srgb, var(--ui-text, #171717) 7%, transparent);
  }
  .lg-accordion-trigger:focus-visible {
    outline: 2px solid var(--ui-accent, #006ad6);
    outline-offset: -2px;
    border-radius: 14px;
  }
  .lg-accordion-trigger-main {
    display: inline-flex;
    min-width: 0;
    align-items: center;
    gap: 10px;
  }
  .lg-accordion-icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    color: var(--ui-muted, #6b7280);
  }
  .lg-accordion-title {
    line-height: 1.4;
  }
  .lg-accordion-trigger-meta {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: 8px;
  }
  .lg-accordion-badge {
    display: inline-flex;
    height: 1.375rem;
    align-items: center;
    padding: 0 0.5rem;
    border-radius: 9999px;
    background-color: var(--ui-surface-2, #f1f2f4);
    font-size: 0.75rem;
    font-weight: 500;
    color: var(--ui-muted, #6b7280);
  }
  .lg-accordion-chevron {
    width: 1rem;
    height: 1rem;
    color: var(--ui-muted, #6b7280);
    transition: transform 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-accordion-item[data-open] .lg-accordion-chevron {
    transform: rotate(180deg);
  }
  .lg-accordion-panel {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 200ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-accordion-panel[data-open] {
    grid-template-rows: 1fr;
  }
  .lg-accordion-panel-inner {
    min-height: 0;
    overflow: hidden;
  }
  .lg-accordion-content {
    padding: 0 1rem 1rem;
    font-size: 0.875rem;
    line-height: 1.55;
    color: var(--ui-muted, #667085);
    opacity: 0;
    transform: translateY(-4px);
    transition:
      opacity 140ms ease,
      transform 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-accordion-panel[data-open] .lg-accordion-content {
    opacity: 1;
    transform: translateY(0);
    transition-delay: 30ms;
  }
  @media (prefers-reduced-motion: reduce) {
    .lg-accordion-chevron {
      transition-duration: 1ms !important;
    }
    .lg-accordion-item {
      transition-duration: 100ms !important;
    }
    .lg-accordion-panel {
      transition-duration: 1ms !important;
    }
    .lg-accordion-content {
      transform: none !important;
      transition: opacity 100ms ease !important;
    }
  }
</style>
