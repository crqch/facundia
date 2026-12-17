<script lang="ts">
// Menu — a popup action menu, or a standalone glass list when you already have a trigger.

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
  type PopupOpening,
  type PopupSide,
} from './popup-context.svelte'

export type MenuItem = {
  id?: string
  label?: string
  icon?: Snippet | string
  shortcut?: string
  disabled?: boolean
  destructive?: boolean
  separator?: boolean
  onSelect?: () => void
}

export type MenuProps = {
  items?: MenuItem[]
  children?: Snippet<[{ close: () => void }]>
  open?: boolean
  onOpenChange?: (open: boolean) => void
  standalone?: boolean
  opening?: PopupOpening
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
  class?: string
  triggerClass?: string
  style?: string
}

let {
  items = [],
  children,
  open = $bindable(false),
  onOpenChange,
  standalone = false,
  opening = 'grow',
  side = 'bottom',
  align = 'start',
  sideOffset = 8,
  alignOffset = 0,
  tempo,
  material = 'clear',
  tint,
  triggerLabel = 'Menu',
  disabled = false,
  'aria-label': ariaLabel,
  trigger,
  class: className = '',
  triggerClass = '',
  style,
}: MenuProps = $props()

const uid = $props.id()
const menuId = `lg-menu-${uid}`
const systemReduced = typeof window !== 'undefined' && prefersReducedMotion()
const enterT = { duration: systemReduced ? 110 : 180, start: systemReduced ? 1 : 0.96, opacity: 0, easing: cubicOut }
const leaveT = { duration: systemReduced ? 90 : 120, start: systemReduced ? 1 : 0.98, opacity: 0, easing: cubicOut }

const flat = $derived(items.filter((it): it is MenuItem & { label?: string } => !it.separator))
const rowInfo = $derived.by(() => {
  let itemIndex = -1
  return items.map((it, i) => {
    if (it.separator) return { kind: 'separator' as const, key: it.id ?? `sep-${i}` }
    itemIndex++
    return { kind: 'item' as const, key: it.id ?? `it-${i}`, itemIndex, item: it }
  })
})

let anchorEl = $state<HTMLSpanElement | undefined>()
let triggerBtn = $state<HTMLButtonElement | undefined>()
let menuEl = $state<HTMLDivElement | undefined>()
let activeIndex = $state(-1)
let triggerW = $state(0)
let placementRelease: (() => void) | null = null

const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function enabledIndices() {
  return flat.map((it, i) => (!it.disabled ? i : -1)).filter((i) => i >= 0)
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
  const it = flat[index]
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
  if (standalone || !open) {
    placementRelease?.()
    placementRelease = null
    return
  }
  let cancelled = false
  untrack(() => {
    void tick().then(() => {
      if (cancelled || !menuEl || !anchorEl) return
      placementRelease?.()
      placementRelease = placePopup(anchorEl, menuEl, { side, align, gap: sideOffset, alignOffset })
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

const listBody = $derived(children ?? null)
</script>

{#snippet rows(closeFn: () => void)}
  <div class="lg-pop__inner">
    {#if children}
      {@render children({ close: closeFn })}
    {:else}
      <div class="lg-pop__list" role="presentation">
        {#each rowInfo as row (row.key)}
          {#if row.kind === 'separator'}
            <div class="lg-pop__sep" role="separator"></div>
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
                activeIndex = row.itemIndex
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
{/snippet}

{#if standalone}
  <div
    bind:this={menuEl}
    id={menuId}
    role="menu"
    aria-label={ariaLabel ?? triggerLabel}
    tabindex="-1"
    data-glass-host=""
    data-glass-popup=""
    data-open=""
    data-material={material}
    class={`lg-pop lg-menu-surface lg-menu-standalone ${className}`}
    {style}
    onkeydown={onKeyDown}
  >
    {@render rows(() => {})}
  </div>
{:else}
  <span bind:this={anchorEl} class="lg-pop-anchor lg-menu-anchor">
    {#if trigger}
      {@render trigger({ open: () => openMenu('first'), close: () => close(), toggle, isOpen: open })}
    {:else}
      <button
        bind:this={triggerBtn}
        type="button"
        data-glass-host=""
        data-material={material}
        data-size="md"
        class={`lg-btn lg-btn--pill lg-menu-trigger ${triggerClass}`}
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
      class={`lg-pop lg-menu-surface ${className}`}
      style:min-width={`${Math.max(triggerW, 208)}px`}
      {style}
      onkeydown={onKeyDown}
    >
        {@render rows(() => close())}
    </div>
  {/if}
{/if}

<style>
  .lg-pop-anchor {
    position: relative;
    display: inline-flex;
    align-items: center;
    isolation: isolate;
  }
  .lg-menu-trigger {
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
  .lg-menu-surface {
    width: max-content;
    max-width: min(21rem, calc(100vw - 20px));
  }
  .lg-menu-standalone {
    position: relative;
    top: auto;
    left: auto;
    z-index: 0;
    display: inline-flex;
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
