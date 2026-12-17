<script lang="ts" generics="T extends string = string">
// Tabs — a segmented control with a tonal track and a pill that glides to the selected
// tab in 200 ms (instant under reduced motion). Tabs can be clicked, chosen with the arrow
// keys, or scrubbed by pressing and dragging across the list. API-compatible with
// crqch/liquid-glass-sv (MIT).
//
//   let view = $state('week')
//   <Tabs
//     aria-label="Range"
//     bind:value={view}
//     options={[
//       { value: 'day', label: 'Day' },
//       { value: 'week', label: 'Week' },
//       { value: 'month', label: 'Month' },
//     ]}
//   />

import type { Snippet } from 'svelte'
import type { LayerMaterial } from './Layer.svelte'
import Lens from './Lens.svelte'

export type TabOption<V extends string = string> = {
  value: V
  label?: string | Snippet
  icon?: Snippet
  disabled?: boolean
  'aria-label'?: string
}

export type TabsProps<V extends string = string> = {
  options: readonly TabOption<V>[]
  value?: V | null
  onValueChange?: (value: V) => void
  'aria-label'?: string
  /** Side by side (default) or stacked. */
  orientation?: 'horizontal' | 'vertical'
  /** Submits the selected value under this name with the form around it. */
  name?: string
  size?: 'sm' | 'md' | 'lg'
  material?: LayerMaterial
  tint?: number
  disabled?: boolean
  /** Kept for API compatibility; ignored. */
  highlightClass?: string
  class?: string
  style?: string
  [key: string]: unknown
}

let {
  options,
  value = $bindable<T | null>(null),
  onValueChange,
  'aria-label': ariaLabel,
  orientation = 'horizontal',
  name,
  size = 'md',
  material = 'clear',
  tint,
  disabled = false,
  highlightClass = '',
  class: className = '',
  style = '',
  ...rest
}: TabsProps<T> = $props()

const vertical = $derived(orientation === 'vertical')
const hasOwnCorners = $derived(/(^|\s)!?rounded-/.test(className))

const tabStopValue = $derived.by(() => {
  if (disabled) return null
  const current = options.find((o) => o.value === value && !o.disabled)
  if (current) return current.value
  return options.find((o) => !o.disabled)?.value ?? null
})

void tint
void highlightClass

const tabEls = new Map<T, HTMLButtonElement>()
let dragging = $state(false)
let drag: { id: number; startX: number; startY: number; active: boolean } | null = null
let suppressClick = false
let suppressTimer = 0

function registerTab(node: HTMLButtonElement, val: T) {
  tabEls.set(val, node)
  return {
    update(nextVal: T) {
      if (nextVal !== val) {
        if (tabEls.get(val) === node) tabEls.delete(val)
        val = nextVal
        tabEls.set(val, node)
      }
    },
    destroy() {
      if (tabEls.get(val) === node) tabEls.delete(val)
    },
  }
}

function selectOption(option: TabOption<T>) {
  if (disabled || option.disabled) return
  if (value !== option.value) {
    value = option.value
    onValueChange?.(option.value)
  }
}

function tabUnderPointer(x: number, y: number): T | null {
  for (const [val, el] of tabEls) {
    const r = el.getBoundingClientRect()
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return val
  }
  return null
}

function removeDragListeners() {
  window.removeEventListener('pointermove', onDragMove)
  window.removeEventListener('pointerup', onDragEnd)
  window.removeEventListener('pointercancel', onDragEnd)
}

$effect(() => () => clearTimeout(suppressTimer))

function onDragMove(event: PointerEvent) {
  if (!drag || event.pointerId !== drag.id) return
  if (!drag.active) {
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 5) return
    drag.active = true
    dragging = true
  }
  const hovered = tabUnderPointer(event.clientX, event.clientY)
  if (hovered === null) return
  const option = options.find((o) => o.value === hovered)
  if (option) selectOption(option)
}

function onDragEnd(event: PointerEvent) {
  if (!drag || event.pointerId !== drag.id) return
  const wasActive = drag.active
  drag = null
  dragging = false
  removeDragListeners()
  if (!wasActive) return
  const landed = tabUnderPointer(event.clientX, event.clientY)
  if (landed !== null) {
    const option = options.find((o) => o.value === landed)
    if (option) selectOption(option)
  }
  // A release on the original button (notably on touch, where the pointer is captured) must
  // not let the trailing click snap the selection back.
  suppressClick = true
  clearTimeout(suppressTimer)
  suppressTimer = window.setTimeout(() => (suppressClick = false), 80)
  // Keep keyboard navigation anchored to the tab the drag settled on.
  const selected = options.find((o) => o.value === value && !o.disabled)
  if (selected) tabEls.get(selected.value)?.focus({ preventScroll: true })
}

function handleClick(option: TabOption<T>) {
  if (suppressClick) {
    suppressClick = false
    return
  }
  selectOption(option)
}

function startDrag(event: PointerEvent, option: TabOption<T>) {
  if (disabled || option.disabled) return
  if (event.pointerType === 'mouse' && event.button !== 0) return
  removeDragListeners()
  drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, active: false }
  window.addEventListener('pointermove', onDragMove)
  window.addEventListener('pointerup', onDragEnd)
  window.addEventListener('pointercancel', onDragEnd)
}

$effect(() => () => removeDragListeners())

function handleKeyDown(event: KeyboardEvent, current: TabOption<T>) {
  if (disabled) return
  const enabled = options.filter((o) => !o.disabled)
  if (!enabled.length) return

  const prevKey = vertical ? 'ArrowUp' : 'ArrowLeft'
  const nextKey = vertical ? 'ArrowDown' : 'ArrowRight'

  let target: TabOption<T> | undefined
  if (event.key === nextKey) {
    const idx = enabled.findIndex((o) => o.value === current.value)
    target = enabled[(idx + 1) % enabled.length]
  } else if (event.key === prevKey) {
    const idx = enabled.findIndex((o) => o.value === current.value)
    target = enabled[(idx - 1 + enabled.length) % enabled.length]
  } else if (event.key === 'Home') {
    target = enabled[0]
  } else if (event.key === 'End') {
    target = enabled[enabled.length - 1]
  }

  if (!target) return
  event.preventDefault()
  tabEls.get(target.value)?.focus()
  selectOption(target)
}
</script>

<div
  role="tablist"
  aria-label={ariaLabel}
  aria-orientation={orientation}
  aria-disabled={disabled || undefined}
  data-glass-host=""
  data-orientation={orientation}
  data-size={size}
  data-material={material}
  data-dragging={dragging ? '' : undefined}
  data-own-corners={hasOwnCorners ? 'true' : undefined}
  class="lg-tabs {className}"
  {style}
  {...rest}
>
  <Lens {value} {orientation} {disabled} />
  {#if name && value != null}
    <input type="hidden" {name} value={String(value)} {disabled} />
  {/if}
  {#each options as option (option.value)}
    {@const selected = option.value === value}
    {@const optionDisabled = disabled || !!option.disabled}
    <button
      use:registerTab={option.value}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-disabled={optionDisabled || undefined}
      aria-label={option['aria-label']}
      disabled={optionDisabled}
      tabindex={option.value === tabStopValue ? 0 : -1}
      class="lg-tab"
      onpointerdown={(e) => startDrag(e, option)}
      onclick={() => handleClick(option)}
      onkeydown={(e) => handleKeyDown(e, option)}
    >
      {#if option.icon}
        <span class="lg-tab-slot">{@render option.icon()}</span>
      {/if}
      {#if typeof option.label === 'function'}
        <span class="lg-tab-slot">{@render option.label()}</span>
      {:else if option.label !== undefined && option.label !== ''}
        <span class="lg-tab-slot">{option.label}</span>
      {/if}
    </button>
  {/each}
</div>

<style>
.lg-tabs {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem;
  border-radius: 9999px;
  background-color: var(--ui-surface-2, #f1f2f4);
  box-shadow: inset 0 0 0 1px var(--ui-border, rgb(15 23 42 / 0.06));
  user-select: none;
  -webkit-user-select: none;
  touch-action: pan-y;
}

.lg-tabs[data-orientation='vertical'] {
  flex-direction: column;
  align-items: stretch;
  touch-action: pan-x;
}

.lg-tabs[data-dragging] .lg-tab {
  cursor: grabbing;
}

.lg-tabs[data-orientation='vertical'][data-size='sm']:not([data-own-corners='true']) {
  border-radius: 18px;
}

.lg-tabs[data-orientation='vertical'][data-size='md']:not([data-own-corners='true']) {
  border-radius: 20px;
}

.lg-tabs[data-orientation='vertical'][data-size='lg']:not([data-own-corners='true']) {
  border-radius: 24px;
}

.lg-tabs[aria-disabled='true'] {
  opacity: 0.5;
  pointer-events: none;
}

.lg-tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 9999px;
  background: transparent;
  font-family: inherit;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  outline: none;
  user-select: none;
  -webkit-user-select: none;
  color: var(--ui-muted, #667085);
  transition: color 140ms ease;
}

.lg-tabs[data-size='sm'] .lg-tab {
  height: 1.75rem;
  padding: 0 0.75rem;
  font-size: 0.75rem;
  gap: 0.375rem;
}

.lg-tabs[data-size='md'] .lg-tab {
  height: 2rem;
  padding: 0 0.875rem;
  font-size: 0.8125rem;
  gap: 0.375rem;
}

.lg-tabs[data-size='lg'] .lg-tab {
  height: 2.5rem;
  padding: 0 1rem;
  font-size: 0.875rem;
  gap: 0.5rem;
}

.lg-tabs[data-size='sm'] .lg-tab :global(svg) {
  width: 0.875rem;
  height: 0.875rem;
  flex-shrink: 0;
}

.lg-tabs[data-size='md'] .lg-tab :global(svg),
.lg-tabs[data-size='lg'] .lg-tab :global(svg) {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
}

.lg-tab[aria-selected='true'] {
  color: var(--ui-text, #171717);
}
@media (hover: hover) and (pointer: fine) {
  .lg-tab:not(:disabled):not([aria-selected='true']):hover {
    color: var(--ui-text, #171717);
  }
}

.lg-tab:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.lg-tab:focus-visible {
  outline: 2px solid var(--ui-accent, #006ad6);
  outline-offset: 1px;
}

.lg-tab-slot {
  position: relative;
  z-index: 20;
  display: inline-flex;
  align-items: center;
}

@media (prefers-color-scheme: dark) {
  :global(:root:not([data-theme='light'])) .lg-tabs {
    background-color: var(--ui-surface-2, #24252a);
    box-shadow: inset 0 0 0 1px var(--ui-border, rgb(255 255 255 / 0.08));
  }
}

@media (prefers-reduced-motion: reduce) {
  .lg-tab {
    transition-duration: 100ms !important;
  }
}
</style>
