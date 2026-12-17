<script lang="ts">
// Select — an accessible combobox over a fixed frosted listbox. Press the trigger and drag
// down to an option to select it, or click / use the keyboard as usual. 170 ms scale-in.

import { tick, untrack } from 'svelte'
import { cubicOut } from 'svelte/easing'
import { scale } from 'svelte/transition'
import { prefersReducedMotion, type Tempo } from './engine'
import Layer, { type LayerMaterial } from './Layer.svelte'
import {
  dismissOnOutside,
  placePopup,
  type PopupAlign,
  type PopupOpening,
  type PopupSide,
} from './popup-context.svelte'

export type SelectOption = {
  value: string
  label: string
  disabled?: boolean
}

export type SelectProps = {
  options: readonly SelectOption[]
  value?: string | null
  onValueChange?: (value: string | null) => void
  label?: string
  placeholder?: string
  opening?: PopupOpening
  side?: PopupSide
  align?: PopupAlign
  sideOffset?: number
  alignOffset?: number
  tempo?: Tempo
  material?: LayerMaterial
  tint?: number
  disabled?: boolean
  name?: string
  id?: string
  class?: string
  [key: string]: unknown
}

let {
  options,
  value = $bindable<string | null>(null),
  onValueChange,
  label,
  placeholder = 'Choose an option',
  opening = 'stretch',
  side = 'bottom',
  align = 'center',
  sideOffset,
  alignOffset = 0,
  tempo,
  material = 'clear',
  tint,
  disabled = false,
  name,
  id,
  class: className = '',
  ...rest
}: SelectProps = $props()

const uid = $props.id()
const triggerId = $derived(id ?? `lg-select-${uid}`)
const labelId = $derived(`${triggerId}-label`)
const listId = $derived(`${triggerId}-listbox`)

let open = $state(false)
let activeIndex = $state(-1)
let triggerEl = $state<HTMLButtonElement | undefined>()
let panelEl = $state<HTMLDivElement | undefined>()
let wrapEl = $state<HTMLDivElement | undefined>()
let triggerW = $state(0)
let placementRelease: (() => void) | null = null

// Press the trigger and drag down to an option, then release to choose it.
let dragging = $state(false)
let dragPointer: number | null = null
let dragStartX = 0
let dragStartY = 0
let dragMoved = false
let openedOnPointerDown = false
let suppressClick = false
let suppressTimer = 0

const selected = $derived(options.find((o) => o.value === value) ?? null)
const gap = $derived(sideOffset ?? 6)
const reduced = typeof window !== 'undefined' && prefersReducedMotion()
const enterT = { duration: reduced ? 110 : 170, start: reduced ? 1 : 0.96, opacity: 0, easing: cubicOut }
const leaveT = { duration: reduced ? 90 : 120, start: reduced ? 1 : 0.98, opacity: 0, easing: cubicOut }

const enabledIndices = $derived(options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0))

function setValue(next: string | null) {
  if (value === next) return
  value = next
  onValueChange?.(next)
}

function focusTrigger() {
  triggerEl?.focus({ preventScroll: true })
}

function openList() {
  if (disabled || open) return
  open = true
  triggerW = triggerEl?.offsetWidth ?? 0
  const sel = options.findIndex((o) => o.value === value && !o.disabled)
  activeIndex = sel >= 0 ? sel : (enabledIndices[0] ?? -1)
}

function closeList(focus = false) {
  if (!open) return
  open = false
  activeIndex = -1
  if (focus) focusTrigger()
}

function toggle() {
  if (open) closeList()
  else openList()
}

function handleTriggerClick() {
  if (suppressClick) {
    suppressClick = false
    return
  }
  if (openedOnPointerDown) {
    openedOnPointerDown = false
    return
  }
  toggle()
}

function optionIndexAt(x: number, y: number): number {
  const el = document.elementFromPoint(x, y) as HTMLElement | null
  const opt = el?.closest<HTMLElement>('[data-select-index]')
  if (!opt || !panelEl || !panelEl.contains(opt)) return -1
  const index = Number(opt.dataset.selectIndex)
  return Number.isFinite(index) ? index : -1
}

function removeDragListeners() {
  window.removeEventListener('pointermove', onDragMove)
  window.removeEventListener('pointerup', onDragEnd)
  window.removeEventListener('pointercancel', onDragCancel)
}

function finishDrag() {
  dragPointer = null
  dragging = false
  removeDragListeners()
}

function onDragMove(e: PointerEvent) {
  if (e.pointerId !== dragPointer) return
  if (!dragMoved) {
    if (Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) < 5) return
    dragMoved = true
    dragging = true
  }
  if (!open) return
  const index = optionIndexAt(e.clientX, e.clientY)
  if (index >= 0 && !options[index]?.disabled) activeIndex = index
}

function onDragEnd(e: PointerEvent) {
  if (e.pointerId !== dragPointer) return
  const moved = dragMoved
  finishDrag()
  if (!moved) return
  suppressClick = true
  clearTimeout(suppressTimer)
  suppressTimer = window.setTimeout(() => (suppressClick = false), 80)
  const index = optionIndexAt(e.clientX, e.clientY)
  if (open && index >= 0 && !options[index]?.disabled) {
    commit(index)
    return
  }
  const under = document.elementFromPoint(e.clientX, e.clientY)
  const inside =
    (triggerEl && under && triggerEl.contains(under)) || (panelEl && under && panelEl.contains(under))
  if (!inside) closeList()
}

function onDragCancel(e: PointerEvent) {
  if (e.pointerId !== dragPointer) return
  finishDrag()
}

function onTriggerPointerDown(e: PointerEvent) {
  if (disabled) return
  if (e.pointerType === 'mouse' && e.button !== 0) return
  removeDragListeners()
  clearTimeout(suppressTimer)
  suppressClick = false
  openedOnPointerDown = !open
  if (!open) openList()
  dragPointer = e.pointerId
  dragStartX = e.clientX
  dragStartY = e.clientY
  dragMoved = false
  window.addEventListener('pointermove', onDragMove)
  window.addEventListener('pointerup', onDragEnd)
  window.addEventListener('pointercancel', onDragCancel)
}

$effect(() => () => {
  finishDrag()
  clearTimeout(suppressTimer)
})

function commit(index: number) {
  const opt = options[index]
  if (!opt || opt.disabled) return
  setValue(opt.value)
  closeList(true)
}

function move(delta: number) {
  if (!enabledIndices.length) return
  const at = enabledIndices.indexOf(activeIndex)
  const next = at < 0 ? (delta > 0 ? 0 : enabledIndices.length - 1) : (at + delta + enabledIndices.length) % enabledIndices.length
  activeIndex = enabledIndices[next]
}

function onTriggerKeyDown(e: KeyboardEvent) {
  if (disabled) return
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    if (!open) openList()
    else move(e.key === 'ArrowDown' ? 1 : -1)
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    if (!open) openList()
    else if (activeIndex >= 0) commit(activeIndex)
  } else if (e.key === 'Home' && open) {
    e.preventDefault()
    activeIndex = enabledIndices[0] ?? -1
  } else if (e.key === 'End' && open) {
    e.preventDefault()
    activeIndex = enabledIndices[enabledIndices.length - 1] ?? -1
  } else if (e.key === 'Escape' && open) {
    e.preventDefault()
    closeList()
  }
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
      if (cancelled || !panelEl || !triggerEl) return
      placementRelease?.()
      placementRelease = placePopup(triggerEl, panelEl, { side, align, gap: currentGap, alignOffset })
      panelEl.focus({ preventScroll: true })
    })
  })
  const dismiss = dismissOnOutside(
    () => [triggerEl, panelEl],
    (reason) => closeList(reason === 'escape'),
  )
  return () => {
    cancelled = true
    dismiss()
    placementRelease?.()
    placementRelease = null
  }
})
</script>

<div class={`lg-select lg-field ${className}`} bind:this={wrapEl}>
  {#if label}
    <span id={labelId} class="lg-field__label">{label}</span>
  {/if}
  <button
    bind:this={triggerEl}
    id={triggerId}
    type="button"
    role="combobox"
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-controls={listId}
    aria-labelledby={label ? `${labelId} ${triggerId}` : undefined}
    aria-label={!label ? placeholder : undefined}
    aria-activedescendant={open && activeIndex >= 0 ? `${listId}-opt-${activeIndex}` : undefined}
    data-glass-host=""
    data-material={material}
    data-open={open ? '' : undefined}
    data-dragging={dragging ? '' : undefined}
    class="lg-select__trigger"
    {disabled}
    onpointerdown={onTriggerPointerDown}
    onclick={handleTriggerClick}
    onkeydown={onTriggerKeyDown}
    {...rest}
  >
    <Layer {material} tint={tint ?? 0.62} />
    <span class="lg-select__value" data-placeholder={selected ? undefined : ''}>
      {selected ? selected.label : placeholder}
    </span>
    <svg class="lg-select__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  </button>
  {#if name}
    <input type="hidden" {name} value={value ?? ''} />
  {/if}
</div>

{#if open}
  <div
    bind:this={panelEl}
    in:scale={enterT}
    out:scale={leaveT}
    id={listId}
    role="listbox"
    tabindex="-1"
    aria-labelledby={label ? labelId : triggerId}
    data-glass-host=""
    data-glass-popup=""
    data-open=""
    data-material={material}
    class="lg-pop lg-select__surface"
    style:min-width={`${Math.max(triggerW, 208)}px`}
    onkeydown={(e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        move(1)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        move(-1)
      } else if (e.key === 'Home') {
        e.preventDefault()
        activeIndex = enabledIndices[0] ?? -1
      } else if (e.key === 'End') {
        e.preventDefault()
        activeIndex = enabledIndices[enabledIndices.length - 1] ?? -1
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        if (activeIndex >= 0) commit(activeIndex)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        closeList(true)
      } else if (e.key === 'Tab') {
        closeList()
      }
    }}
  >
    <div class="lg-pop__inner">
      <ul class="lg-pop__list" role="presentation">
        {#each options as option, i (option.value)}
          {@const isSelected = option.value === value}
          <li role="presentation">
            <button
              id={`${listId}-opt-${i}`}
              type="button"
              role="option"
              aria-selected={isSelected}
              aria-disabled={option.disabled || undefined}
              disabled={option.disabled}
              tabindex="-1"
              data-highlighted={activeIndex === i ? '' : undefined}
              data-selected={isSelected ? '' : undefined}
              data-select-index={i}
              class="lg-pop__item lg-select__option"
              onpointerenter={() => !option.disabled && (activeIndex = i)}
              onclick={() => commit(i)}
            >
              <span class="lg-select__option-label">{option.label}</span>
              {#if isSelected}
                <span class="lg-pop__check" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                    <path d="m5 12.5 4.5 4.5 9.5-10" />
                  </svg>
                </span>
              {/if}
            </button>
          </li>
        {/each}
      </ul>
    </div>
  </div>
{/if}

<style>
  .lg-select {
    display: flex;
    width: 100%;
    flex-direction: column;
    gap: 0.4rem;
  }
  .lg-field__label {
    padding-left: 0.75rem;
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--ui-text, #171717);
  }

  .lg-select__trigger {
    display: flex;
    width: 100%;
    height: 3rem;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0 1.1rem;
    border-radius: 9999px;
    font: inherit;
    font-size: 0.9375rem;
    font-weight: 500;
    color: var(--ui-text, #171717);
    text-align: left;
    cursor: pointer;
    outline: none;
    touch-action: none;
    -webkit-tap-highlight-color: transparent;
  }
  .lg-select__trigger[data-dragging] {
    cursor: grabbing;
  }
  .lg-select__trigger:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }
  .lg-select__trigger:focus-visible {
    outline: 2px solid var(--ui-accent, #006ad6);
    outline-offset: 2px;
  }
  .lg-select__value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .lg-select__value[data-placeholder] {
    opacity: 0.55;
  }
  .lg-select__chevron {
    width: 1rem;
    height: 1rem;
    flex-shrink: 0;
    opacity: 0.55;
    transition: transform 160ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-select__trigger[data-open] .lg-select__chevron {
    transform: rotate(180deg);
  }

  .lg-select__surface {
    width: max-content;
    max-width: min(22rem, calc(100vw - 20px));
    border-radius: 16px;
    padding: 0;
  }
  .lg-select__surface .lg-pop__item {
    justify-content: space-between;
    min-height: 2.5rem;
  }
  .lg-select__option-label {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  @media (prefers-reduced-motion: reduce) {
    .lg-select__chevron {
      transition-duration: 90ms !important;
    }
  }
</style>
