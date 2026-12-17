<script module lang="ts">
import type { Snippet } from 'svelte'
import type { LayerMaterial, LayerOptics } from './Layer.svelte'
import type { Tempo } from './engine'

export type SearchItem = {
  value: string
  label: string
  description?: string
  icon?: Snippet
  keywords?: string[]
  disabled?: boolean
}
export type SearchOption = SearchItem

export type SearchLayer = {
  value: string
  label: string
  icon?: Snippet
  items?: SearchItem[]
  search?: (query: string, signal: AbortSignal) => Promise<SearchItem[]>
}

export type SearchProps = {
  value?: string
  onValueChange?: (value: string) => void
  onSearch?: (query: string, signal: AbortSignal) => Promise<SearchItem[]> | SearchItem[] | void
  onSelect?: (item: SearchItem, layer?: SearchLayer) => unknown
  onAction?: (item: SearchItem, layer: SearchLayer) => unknown
  options?: SearchOption[]
  items?: SearchItem[]
  layers?: SearchLayer[]
  children?: Snippet<[{ query: string; close: () => void }]>
  label?: string
  placeholder?: string
  defaultLayer?: string | null
  onLayerChange?: (layer: string | null) => void
  layersAfter?: number
  arrive?: boolean
  empty?: string | Snippet
  limit?: number
  clearable?: boolean
  clearLabel?: string
  material?: LayerMaterial
  tint?: number
  blur?: number
  optics?: LayerOptics
  tempo?: Tempo
  class?: string
  [key: string]: unknown
}

export const SEARCH_QUICK = { opening: {}, closing: {}, rowMs: 100, rowBackMs: 100 }
export const SEARCH = { gap: 6, bodyMin: 0, opening: {}, closing: {}, meltMs: 0, rowMs: 100, rowBackMs: 100, iconFrom: 0, iconTo: 0, iconScale: 1, iconBlur: 0, flowSpeed: 0, flowGap: 0, arriveMs: 0, arriveScale: 1 }
</script>

<script lang="ts">
// Search — a search field with optional layer buttons and a frosted dropdown of results.
// The panel scales in from the top centre, active rows scroll into view, and Escape closes.

import { untrack } from 'svelte'
import { cubicOut } from 'svelte/easing'
import { scale } from 'svelte/transition'
import { prefersReducedMotion } from './engine'

let {
  value = $bindable(''),
  onValueChange,
  onSearch,
  onSelect,
  onAction,
  options,
  items,
  layers,
  children,
  label = 'Search',
  placeholder = 'Search…',
  defaultLayer = null,
  onLayerChange,
  empty = 'No results',
  limit = 50,
  clearable = true,
  clearLabel = 'Clear',
  class: className = '',
  ...rest
}: SearchProps = $props()

const uid = $props.id()
const listboxId = `lg-search-list-${uid}`
const reduced = typeof window !== 'undefined' && prefersReducedMotion()
const panelIn = { duration: reduced ? 110 : 160, start: reduced ? 1 : 0.97, opacity: 0, easing: cubicOut }
const panelOut = { duration: reduced ? 90 : 120, start: reduced ? 1 : 0.98, opacity: 0, easing: cubicOut }

let rootEl = $state<HTMLDivElement | undefined>()
let inputEl = $state<HTMLInputElement | undefined>()
let focused = $state(false)
let chosen = $state<string | null>(untrack(() => defaultLayer))
let activeIndex = $state(-1)
let remoteItems = $state<SearchItem[]>([])

const layerList = $derived(layers ?? [])
const flatOptions = $derived(options ?? items ?? [])
const chosenLayer = $derived(layerList.find((l) => l.value === chosen) ?? null)
const query = $derived((value ?? '').trim().toLowerCase())

type Row = { item: SearchItem; layer: SearchLayer }

const rows = $derived.by<Row[]>(() => {
  const out: Row[] = []
  if (layerList.length) {
    const activeLayers = chosenLayer ? [chosenLayer] : layerList
    for (const layer of activeLayers) {
      const pool = layer.items ?? (layer === chosenLayer ? remoteItems : [])
      for (const item of pool) {
        if (query && !matches(item, query)) continue
        out.push({ item, layer })
      }
      if (layer.search && query && layer === chosenLayer) {
        for (const item of remoteItems) if (!out.some((r) => r.item.value === item.value)) out.push({ item, layer })
      }
    }
  } else {
    const pool = flatOptions.length ? flatOptions : remoteItems
    for (const item of pool) {
      if (query && !matches(item, query)) continue
      out.push({ item, layer: { value: 'default', label: '' } })
    }
  }
  return out.slice(0, Math.max(1, limit))
})

function matches(item: SearchItem, q: string) {
  const hay = [item.label, item.description ?? '', ...(item.keywords ?? [])].join(' ').toLowerCase()
  return hay.includes(q)
}

const showPanel = $derived(focused && (query.length > 0 || chosenLayer !== null))
const panelRows = $derived(children ? [] : rows)
const enabledIdx = $derived(rows.map((r, i) => (!r.item.disabled ? i : -1)).filter((i) => i >= 0))

$effect(() => {
  activeIndex = enabledIdx.length ? enabledIdx[0] : -1
})

// Keep the highlighted row visible in long result lists.
$effect(() => {
  const idx = activeIndex
  if (!showPanel || idx < 0) return
  const frame = requestAnimationFrame(() => {
    rootEl?.querySelector<HTMLElement>(`[data-search-row="${idx}"]`)?.scrollIntoView({ block: 'nearest' })
  })
  return () => cancelAnimationFrame(frame)
})

// Optional async search on the chosen layer or flat onSearch.
$effect(() => {
  const q = (value ?? '').trim()
  const layer = chosenLayer
  remoteItems = []
  if (!q) return
  const controller = new AbortController()
  let cancelled = false
  if (layer?.search) {
    void Promise.resolve(layer.search(q, controller.signal))
      .then((found) => {
        if (!cancelled) remoteItems = found ?? []
      })
      .catch(() => {})
  } else if (!layerList.length && onSearch) {
    const result = onSearch(q, controller.signal)
    if (result && typeof (result as Promise<SearchItem[]>).then === 'function') {
      void (result as Promise<SearchItem[]>)
        .then((found) => {
          if (!cancelled) remoteItems = found ?? []
        })
        .catch(() => {})
    } else if (Array.isArray(result)) {
      remoteItems = result
    }
  }
  return () => {
    cancelled = true
    controller.abort()
  }
})

function setValue(next: string) {
  if (value === next) return
  value = next
  onValueChange?.(next)
}

function pickLayer(layer: SearchLayer) {
  chosen = chosen === layer.value ? null : layer.value
  onLayerChange?.(chosen)
  inputEl?.focus()
}

function pick(item: SearchItem) {
  if (item.disabled) return
  const layer = rows.find((r) => r.item === item)?.layer
  const hadLayers = layerList.length > 0
  onSelect?.(item, hadLayers ? layer : undefined)
  if (onAction && layer && hadLayers) onAction(item, layer)
  setValue(item.label)
  focused = false
  inputEl?.blur()
}

function close() {
  focused = false
  inputEl?.blur()
}

function handleInput(e: Event) {
  setValue((e.currentTarget as HTMLInputElement).value)
  focused = true
}

function handleClear(e: MouseEvent) {
  e.stopPropagation()
  setValue('')
  inputEl?.focus()
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (!enabledIdx.length) return
    const at = enabledIdx.indexOf(activeIndex)
    activeIndex = enabledIdx[(at + 1 + enabledIdx.length) % enabledIdx.length]
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (!enabledIdx.length) return
    const at = enabledIdx.indexOf(activeIndex)
    activeIndex = enabledIdx[(at - 1 + enabledIdx.length) % enabledIdx.length]
  } else if (e.key === 'Home' && showPanel) {
    e.preventDefault()
    activeIndex = enabledIdx[0] ?? -1
  } else if (e.key === 'End' && showPanel) {
    e.preventDefault()
    activeIndex = enabledIdx[enabledIdx.length - 1] ?? -1
  } else if (e.key === 'Enter') {
    if (showPanel && activeIndex >= 0 && rows[activeIndex]) {
      e.preventDefault()
      pick(rows[activeIndex].item)
    }
  } else if (e.key === 'Escape') {
    e.preventDefault()
    close()
  }
}

function handleFocusOut(e: FocusEvent) {
  const next = e.relatedTarget as Node | null
  if (rootEl && next && rootEl.contains(next)) return
  focused = false
}
</script>

<div bind:this={rootEl} role="search" class={`lg-search ${className}`} onfocusout={handleFocusOut}>
  <div class="lg-search__field" data-focused={focused ? '' : undefined}>
    <svg class="lg-search__lens" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
    <input
      {...rest}
      bind:this={inputEl}
      type="text"
      role="combobox"
      aria-label={label}
      aria-autocomplete="list"
      aria-expanded={showPanel}
      aria-controls={listboxId}
      aria-activedescendant={showPanel && activeIndex >= 0 ? `${listboxId}-row-${activeIndex}` : undefined}
      autocomplete="off"
      autocorrect="off"
      spellcheck={false}
      enterkeyhint="search"
      {value}
      {placeholder}
      class="lg-search__input"
      oninput={handleInput}
      onfocus={() => (focused = true)}
      onkeydown={handleKeyDown}
    />
    {#if layerList.length}
      <div class="lg-search__layers" role="group" aria-label="Search layers">
        {#each layerList as layer (layer.value)}
          <button
            type="button"
            class="lg-search__layer"
            data-active={chosen === layer.value ? '' : undefined}
            aria-pressed={chosen === layer.value}
            aria-label={layer.label}
            title={layer.label}
            onmousedown={(e) => e.preventDefault()}
            onclick={() => pickLayer(layer)}
          >
            {#if layer.icon}{@render layer.icon()}{:else}<span class="lg-search__layer-text">{layer.label.slice(0, 1)}</span>{/if}
          </button>
        {/each}
      </div>
    {/if}
    {#if clearable && value !== ''}
      <button type="button" class="lg-search__clear" aria-label={clearLabel} onmousedown={(e) => e.preventDefault()} onclick={handleClear}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true">
          <path d="M7 7l10 10M17 7 7 17" />
        </svg>
      </button>
    {/if}
  </div>

  {#if showPanel}
    <div
      class="lg-search__panel"
      data-glass-popup=""
      data-open=""
      in:scale={panelIn}
      out:scale={panelOut}
    >
      {#if children}
        {@render children({ query: value ?? '', close })}
      {:else if rows.length}
        <div id={listboxId} role="listbox" aria-label={label} class="lg-search__list">
          {#each rows as row, i (row.item.value + '-' + i)}
            <button
              id={`${listboxId}-row-${i}`}
              type="button"
              role="option"
              aria-selected={i === activeIndex}
              aria-disabled={row.item.disabled || undefined}
              disabled={row.item.disabled}
              tabindex="-1"
              data-highlighted={i === activeIndex ? '' : undefined}
              data-search-row={i}
              class="lg-search__row"
              onmousedown={(e) => e.preventDefault()}
              onpointerenter={() => !row.item.disabled && (activeIndex = i)}
              onclick={() => pick(row.item)}
            >
              {#if row.item.icon || row.layer.icon}
                <span class="lg-search__row-icon" aria-hidden="true">
                  {#if row.item.icon}{@render row.item.icon()}{:else if row.layer.icon}{@render row.layer.icon()}{/if}
                </span>
              {/if}
              <span class="lg-search__row-text">
                <span class="lg-search__row-label">{row.item.label}</span>
                {#if row.item.description}<span class="lg-search__row-desc">{row.item.description}</span>{/if}
              </span>
              {#if chosen === null && row.layer.label}
                <span class="lg-search__row-layer">{row.layer.label}</span>
              {/if}
            </button>
          {/each}
        </div>
      {:else}
        <div class="lg-search__empty" role="status">
          {#if typeof empty === 'string'}{empty}{:else}{@render empty()}{/if}
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .lg-search {
    position: relative;
    width: 100%;
    color: var(--ui-text, #171717);
  }
  .lg-search__field {
    display: flex;
    height: 48px;
    align-items: center;
    gap: 10px;
    padding: 0 10px 0 14px;
    border-radius: 14px;
    background-color: var(--ui-surface, #ffffff);
    box-shadow:
      inset 0 0 0 1px var(--ui-border, rgb(15 23 42 / 0.12)),
      var(--ui-shadow, 0 1px 2px rgb(15 23 42 / 0.05));
    transition: box-shadow 160ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  @media (hover: hover) and (pointer: fine) {
    .lg-search__field:not([data-focused]):hover {
      box-shadow:
        inset 0 0 0 1px var(--ui-border-strong, rgb(15 23 42 / 0.2)),
        var(--ui-shadow, 0 1px 2px rgb(15 23 42 / 0.05));
    }
  }
  .lg-search__field[data-focused] {
    box-shadow:
      inset 0 0 0 2px var(--ui-accent, #006ad6),
      0 0 0 4px rgb(10 132 255 / 0.12),
      var(--ui-shadow, 0 1px 2px rgb(15 23 42 / 0.05));
  }
  .lg-search__lens {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    color: var(--ui-muted, #6b7280);
  }
  .lg-search__input {
    min-width: 0;
    flex: 1;
    height: 100%;
    border: 0;
    padding: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 0.9375rem;
    font-weight: 500;
    outline: none;
  }
  .lg-search__input::placeholder {
    color: var(--ui-muted, #6b7280);
    opacity: 0.85;
  }
  .lg-search__layers {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }
  .lg-search__layer {
    display: inline-grid;
    width: 30px;
    height: 30px;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--ui-muted, #6b7280);
    cursor: pointer;
    outline: none;
    transition: background-color 100ms ease, color 100ms ease;
  }
  .lg-search__layer:hover {
    background-color: var(--ui-surface-2, #f1f2f4);
    color: var(--ui-text, #171717);
  }
  .lg-search__layer[data-active] {
    background-color: var(--ui-surface-2, #f1f2f4);
    color: var(--ui-text, #171717);
    box-shadow: inset 0 0 0 1px var(--ui-border, rgb(15 23 42 / 0.12));
  }
  .lg-search__layer:focus-visible {
    outline: 2px solid var(--ui-accent, #006ad6);
    outline-offset: 1px;
  }
  .lg-search__layer :global(svg) {
    width: 17px;
    height: 17px;
  }
  .lg-search__layer-text {
    font-size: 0.75rem;
    font-weight: 600;
  }
  .lg-search__clear {
    display: inline-grid;
    width: 28px;
    height: 28px;
    flex-shrink: 0;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--ui-muted, #6b7280);
    cursor: pointer;
    outline: none;
  }
  .lg-search__clear:hover {
    background-color: var(--ui-surface-2, #f1f2f4);
    color: var(--ui-text, #171717);
  }
  .lg-search__clear svg {
    width: 16px;
    height: 16px;
  }

  .lg-search__panel {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    left: 0;
    z-index: 30;
    overflow: hidden;
    border-radius: 16px;
    background-color: var(--ui-material-strong, var(--ui-surface, #ffffff));
    box-shadow:
      inset 0 0 0 1px var(--ui-border, rgb(15 23 42 / 0.12)),
      inset 0 1px 0 var(--ui-material-border, rgb(255 255 255 / 0.6)),
      var(--ui-elevation-2, 0 10px 28px -8px rgb(16 24 40 / 0.18));
    transform-origin: top center;
  }
  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .lg-search__panel {
      -webkit-backdrop-filter: blur(var(--ui-material-blur, 22px)) saturate(1.35);
      backdrop-filter: blur(var(--ui-material-blur, 22px)) saturate(1.35);
    }
  }
  @media (prefers-reduced-transparency: reduce) {
    .lg-search__panel {
      background-color: var(--ui-surface, #ffffff);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }
  .lg-search__list {
    display: flex;
    max-height: 19rem;
    flex-direction: column;
    gap: 1px;
    overflow-y: auto;
    padding: 5px;
  }
  .lg-search__row {
    display: flex;
    width: 100%;
    min-height: 44px;
    align-items: center;
    gap: 10px;
    padding: 6px 10px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
    outline: none;
  }
  .lg-search__row:hover:not(:disabled),
  .lg-search__row[data-highlighted]:not(:disabled) {
    background-color: var(--ui-surface-2, #f1f2f4);
  }
  .lg-search__row:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .lg-search__row-icon {
    display: inline-flex;
    width: 20px;
    height: 20px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    color: var(--ui-muted, #6b7280);
  }
  .lg-search__row-icon :global(svg) {
    width: 100%;
    height: 100%;
  }
  .lg-search__row-text {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    gap: 1px;
  }
  .lg-search__row-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.875rem;
    font-weight: 500;
  }
  .lg-search__row-desc {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.75rem;
    color: var(--ui-muted, #6b7280);
  }
  .lg-search__row-layer {
    flex-shrink: 0;
    font-size: 0.6875rem;
    color: var(--ui-muted, #6b7280);
  }
  .lg-search__empty {
    padding: 16px;
    text-align: center;
    font-size: 0.875rem;
    color: var(--ui-muted, #6b7280);
  }
  @media (prefers-reduced-motion: reduce) {
    .lg-search__field,
    .lg-search__layer {
      transition-duration: 100ms !important;
    }
    .lg-search__layer:active {
      scale: 1;
    }
  }
</style>
