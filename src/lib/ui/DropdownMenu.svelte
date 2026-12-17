<script lang="ts">
// DropdownMenu — an accessible action menu in a CSS glass surface. Opens with a crisp
// scale/fade, flips to stay in the viewport, supports arrow keys, type-free roving highlight,
// Enter/Space, Escape and outside press.

import { tick, untrack, type Snippet } from 'svelte'
import { cubicOut } from 'svelte/easing'
import { scale } from 'svelte/transition'
import { prefersReducedMotion, type Tempo } from './engine'
import Layer, { type LayerMaterial } from './Layer.svelte'
import {
  dismissOnOutside,
  formatShortcut,
  placePopup,
  type PopupAlign,
  type PopupFrom,
  type PopupOpening,
  type PopupSide,
} from './popup-context.svelte'

export type DropdownMenuItem = {
  id?: string
  label: string
  icon?: Snippet | string
  shortcut?: string
  disabled?: boolean
  destructive?: boolean
  onSelect?: () => void
}

export type DropdownMenuGroup = {
  id?: string
  label?: string
  items: DropdownMenuItem[]
}

export type DropdownMenuEntry =
  | (DropdownMenuItem & { type?: 'item'; separator?: false })
  | { type: 'separator'; separator?: true; id?: string }
  | { type: 'label'; label: string; id?: string }
  | { type: 'group'; label?: string; items: DropdownMenuItem[]; id?: string }

export type DropdownMenuProps = {
  items?: DropdownMenuEntry[]
  groups?: DropdownMenuGroup[]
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
  triggerLabel?: string
  disabled?: boolean
  'aria-label'?: string
  trigger?: Snippet<[{ open: () => void; close: () => void; toggle: () => void; isOpen: boolean }]>
  children?: Snippet<[{ close: () => void }]>
  class?: string
  triggerClass?: string
  style?: string
}

let {
  items = [],
  groups = [],
  open = $bindable(false),
  onOpenChange,
  opening = 'stretch',
  from = 'top',
  side = 'bottom',
  align = 'center',
  sideOffset,
  alignOffset = 0,
  tempo,
  material = 'clear',
  tint,
  triggerLabel = 'Options',
  disabled = false,
  'aria-label': ariaLabel,
  trigger,
  children,
  class: className = '',
  triggerClass = '',
  style,
}: DropdownMenuProps = $props()

const uid = $props.id()
const menuId = `lg-dropdown-${uid}`
const gap = $derived(sideOffset ?? (opening === 'morph' ? 4 : 8))
const reduced = typeof window !== 'undefined' && prefersReducedMotion()
const enterT = { duration: reduced ? 110 : 180, start: reduced ? 1 : 0.96, opacity: 0, easing: cubicOut }
const leaveT = { duration: reduced ? 90 : 120, start: reduced ? 1 : 0.98, opacity: 0, easing: cubicOut }

type Row =
  | { kind: 'item'; key: string; itemIndex: number; item: DropdownMenuItem }
  | { kind: 'separator'; key: string }
  | { kind: 'label'; key: string; label: string }

const compiled = $derived.by(() => {
  const rows: Row[] = []
  const flat: DropdownMenuItem[] = []
  let sep = 0
  const pushItem = (it: DropdownMenuItem, key: string) => {
    const itemIndex = flat.length
    flat.push(it)
    rows.push({ kind: 'item', key, itemIndex, item: it })
  }
  for (let i = 0; i < items.length; i++) {
    const entry = items[i]
    if (entry.type === 'separator' || ('separator' in entry && entry.separator)) {
      rows.push({ kind: 'separator', key: entry.id ?? `sep-${sep++}` })
    } else if (entry.type === 'label') {
      rows.push({ kind: 'label', key: entry.id ?? `lbl-${i}`, label: entry.label })
    } else if (entry.type === 'group') {
      if (rows.length) rows.push({ kind: 'separator', key: `${entry.id ?? `grp-${i}`}-sep` })
      if (entry.label) rows.push({ kind: 'label', key: `${entry.id ?? `grp-${i}`}-lbl`, label: entry.label })
      entry.items.forEach((sub, j) => pushItem(sub, sub.id ?? `grp-${i}-it-${j}`))
    } else {
      pushItem(entry, entry.id ?? `it-${i}`)
    }
  }
  for (let g = 0; g < groups.length; g++) {
    const grp = groups[g]
    if (rows.length) rows.push({ kind: 'separator', key: `gsep-${g}` })
    if (grp.label) rows.push({ kind: 'label', key: `glbl-${g}`, label: grp.label })
    grp.items.forEach((sub, j) => pushItem(sub, sub.id ?? `g-${g}-it-${j}`))
  }
  return { rows, flat }
})

let anchorEl = $state<HTMLSpanElement | undefined>()
let triggerBtn = $state<HTMLButtonElement | undefined>()
let menuEl = $state<HTMLDivElement | undefined>()
let activeIndex = $state(-1)
let triggerW = $state(0)
let placementRelease: (() => void) | null = null


function enabledIndices() {
  return compiled.flat.map((it, i) => (!it.disabled ? i : -1)).filter((i) => i >= 0)
}

function setOpen(next: boolean) {
  if (open === next) return
  open = next
  onOpenChange?.(next)
}

function focusTrigger() {
  if (triggerBtn) triggerBtn.focus({ preventScroll: true })
  else anchorEl?.querySelector<HTMLElement>('button, a, [tabindex]')?.focus({ preventScroll: true })
}

function openMenu(to: 'first' | 'last' = 'first') {
  if (disabled) return
  triggerW = triggerBtn?.offsetWidth ?? 0
  const list = enabledIndices()
  activeIndex = to === 'first' ? (list[0] ?? -1) : (list[list.length - 1] ?? -1)
  setOpen(true)
}

function close(focus = false) {
  if (!open) return
  setOpen(false)
  activeIndex = -1
  if (focus) focusTrigger()
}

function toggle() {
  if (open) close()
  else openMenu('first')
}

function move(delta: number) {
  const list = enabledIndices()
  if (!list.length) return
  const at = list.indexOf(activeIndex)
  const next = at < 0 ? (delta > 0 ? 0 : list.length - 1) : (at + delta + list.length) % list.length
  activeIndex = list[next]
}

function activate(index: number) {
  const it = compiled.flat[index]
  if (!it || it.disabled) return
  close(true)
  it.onSelect?.()
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    move(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    move(-1)
  } else if (e.key === 'Home') {
    e.preventDefault()
    activeIndex = enabledIndices()[0] ?? -1
  } else if (e.key === 'End') {
    e.preventDefault()
    const list = enabledIndices()
    activeIndex = list[list.length - 1] ?? -1
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    if (activeIndex >= 0) activate(activeIndex)
  } else if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    close(true)
  } else if (e.key === 'Tab') {
    close()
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
      if (cancelled || !menuEl || !anchorEl) return
      placementRelease?.()
      placementRelease = placePopup(anchorEl, menuEl, { side, align, gap: currentGap, alignOffset })
      menuEl.focus({ preventScroll: true })
    })
  })
  const dismiss = dismissOnOutside(
    () => [anchorEl, menuEl],
    (reason) => close(reason === 'escape'),
  )
  return () => {
    cancelled = true
    dismiss()
    placementRelease?.()
    placementRelease = null
  }
})
</script>

<span bind:this={anchorEl} class="lg-pop-anchor lg-dropdown-anchor">
  {#if trigger}
    {@render trigger({ open: () => openMenu('first'), close: () => close(), toggle, isOpen: open })}
  {:else}
    <button
      bind:this={triggerBtn}
      type="button"
      data-glass-host=""
      data-material={material}
      data-size="md"
      class={`lg-btn lg-btn--pill lg-dropdown-trigger ${triggerClass}`}
      {disabled}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={menuId}
      onclick={toggle}
      onkeydown={(e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault()
          openMenu('first')
        } else if (e.key === 'ArrowUp') {
          e.preventDefault()
          openMenu('last')
        }
      }}
    >
      <Layer {material} tint={tint ?? 0.62} />
      <span>{triggerLabel}</span>
      <svg class="lg-menu-chevron" data-open={open ? '' : undefined} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
  {/if}
</span>

{#if open}
  <div
    bind:this={menuEl}
    in:scale={enterT}
    out:scale={leaveT}
    id={menuId}
    role="menu"
    aria-label={ariaLabel ?? triggerLabel}
    tabindex="-1"
    data-glass-host=""
    data-glass-popup=""
    data-open=""
    data-material={material}
    class={`lg-pop lg-dropdown-menu ${className}`}
    style:min-width={`${Math.max(triggerW, 208)}px`}
    style={style}
    onkeydown={onKeyDown}
  >
    <div class="lg-pop__inner">
      {#if children}
        {@render children({ close: () => close() })}
      {:else}
        <div class="lg-pop__list" role="presentation">
          {#each compiled.rows as row (row.key)}
            {#if row.kind === 'separator'}
              <div class="lg-pop__sep" role="separator"></div>
            {:else if row.kind === 'label'}
              <div class="lg-pop__label">{row.label}</div>
            {:else}
              {@const item = row.item}
              <button
                type="button"
                role="menuitem"
                tabindex="-1"
                disabled={item.disabled}
                aria-disabled={item.disabled || undefined}
                data-highlighted={activeIndex === row.itemIndex ? '' : undefined}
                data-destructive={item.destructive ? '' : undefined}
                class="lg-pop__item"
                onpointerenter={() => !item.disabled && (activeIndex = row.itemIndex)}
                onclick={() => {
                  if (activeIndex !== row.itemIndex) activeIndex = row.itemIndex
                  activate(row.itemIndex)
                }}
              >
                {#if item.icon}
                  <span class="lg-pop__icon" aria-hidden="true">
                    {#if typeof item.icon === 'function'}{@render item.icon()}{:else}{item.icon}{/if}
                  </span>
                {/if}
                <span>{item.label}</span>
                {#if item.shortcut}
                  <span class="lg-pop__shortcut" aria-hidden="true">{formatShortcut(item.shortcut)}</span>
                {/if}
              </button>
            {/if}
          {/each}
        </div>
      {/if}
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
  .lg-dropdown-trigger {
    gap: 0.5rem;
  }
  .lg-menu-chevron {
    width: 0.95rem;
    height: 0.95rem;
    opacity: 0.6;
    transition: transform 160ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-menu-chevron[data-open] {
    transform: rotate(180deg);
  }
  .lg-dropdown-menu {
    width: max-content;
    max-width: min(21rem, calc(100vw - 20px));
  }
  .lg-dropdown-menu .lg-pop__item {
    justify-content: flex-start;
  }
  .lg-pop__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    opacity: 0.8;
  }
  @media (prefers-reduced-motion: reduce) {
    .lg-menu-chevron {
      transition-duration: 90ms !important;
    }
  }
</style>
