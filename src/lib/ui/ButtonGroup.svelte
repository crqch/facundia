<script lang="ts">
// ButtonGroup — related actions in one compact segmented toolbar. One tab stop, roving
// arrow keys and a short press scale; no lens, swell or drag. API-compatible with
// crqch/liquid-glass-sv (MIT).

import { untrack, type Snippet } from 'svelte'
import type { LayerMaterial } from './Layer.svelte'
import {
  getGroupContext,
  getToolbarContext,
  setGroupContext,
  setToolbarContext,
  type ButtonGroupOrientation,
  type ButtonGroupSize,
  type ToolbarItemEntry,
} from './button-group-context'

export type { ButtonGroupOrientation, ButtonGroupSize }

export type ButtonGroupProps = {
  children?: Snippet
  /** Side by side (default) or stacked. */
  orientation?: ButtonGroupOrientation
  /** Height of a horizontal group: 32, 40 or 48 px. Its items follow. */
  size?: ButtonGroupSize
  /** Kept for API compatibility; the group renders its tonal surface. */
  material?: LayerMaterial
  /** Kept for API compatibility; ignored. */
  tint?: number
  /** Stops every item from being used. They stay reachable with the arrow keys, so the group keeps its tab stop. */
  disabled?: boolean
  /** Whether the arrow keys wrap from the last item to the first (default true). Set on the outermost group. */
  loop?: boolean
  /** Kept for API compatibility; ignored. */
  tempo?: 'default' | 'quick'
  class?: string
  style?: string
  [key: string]: unknown
}

let {
  children,
  orientation = 'horizontal',
  size = 'md',
  material = 'tinted',
  tint,
  disabled = false,
  loop = true,
  tempo,
  class: className = '',
  style,
  ...rest
}: ButtonGroupProps = $props()

const parentGroup = getGroupContext()
const parentToolbar = getToolbarContext()
const isNestedInToolbar = parentToolbar !== undefined

let nestedCount = $state(0)
const hasNested = $derived(nestedCount > 0)
const vertical = $derived(orientation === 'vertical')
const effectiveDisabled = $derived((parentGroup?.disabled ?? false) || disabled)

if (parentGroup) {
  $effect(() => parentGroup.registerNestedGroup())
}

setGroupContext({
  get size() {
    return size
  },
  get vertical() {
    return vertical
  },
  get disabled() {
    return effectiveDisabled
  },
  registerNestedGroup() {
    untrack(() => {
      nestedCount += 1
    })
    return () => {
      untrack(() => {
        nestedCount -= 1
      })
    }
  },
})

// Roving tabindex & arrow-key navigation state (only active when this group is the outermost toolbar).
let items = $state<ToolbarItemEntry[]>([])
let activeEl = $state<HTMLElement | null>(null)

function sortInDomOrder(list: ToolbarItemEntry[]): ToolbarItemEntry[] {
  return [...list].sort((a, b) =>
    a.el === b.el ? 0 : a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  )
}

function getDefaultFocusEl(ordered: ToolbarItemEntry[]): HTMLElement | null {
  const firstEnabled = ordered.find((item) => !item.isDisabled())
  return firstEnabled?.el ?? ordered[0]?.el ?? null
}

function handleToolbarKeyDown(event: KeyboardEvent) {
  const ordered = sortInDomOrder(items)
  if (ordered.length === 0) return

  const target = event.target as HTMLElement | null
  const idx = target ? ordered.findIndex((item) => item.el === target) : -1
  if (idx === -1) return

  const prevKey = vertical ? 'ArrowUp' : 'ArrowLeft'
  const nextKey = vertical ? 'ArrowDown' : 'ArrowRight'

  let nextIdx = -1
  if (event.key === nextKey) {
    nextIdx = loop ? (idx + 1) % ordered.length : Math.min(idx + 1, ordered.length - 1)
  } else if (event.key === prevKey) {
    nextIdx = loop ? (idx - 1 + ordered.length) % ordered.length : Math.max(idx - 1, 0)
  } else if (event.key === 'Home') {
    nextIdx = 0
  } else if (event.key === 'End') {
    nextIdx = ordered.length - 1
  } else {
    return
  }

  event.preventDefault()
  const nextEl = ordered[nextIdx]?.el
  if (nextEl) {
    activeEl = nextEl
    nextEl.focus()
  }
}

if (!isNestedInToolbar) {
  setToolbarContext({
    get orientation() {
      return orientation
    },
    get loop() {
      return loop
    },
    registerItem(el, isDisabled) {
      untrack(() => {
        items = sortInDomOrder([...items.filter((entry) => entry.el !== el), { el, isDisabled }])
      })
      return () => {
        untrack(() => {
          items = items.filter((entry) => entry.el !== el)
          if (activeEl === el) {
            activeEl = null
          }
        })
      }
    },
    getTabIndex(el) {
      if (!el) return -1
      const ordered = sortInDomOrder(items)
      const current = activeEl && ordered.some((entry) => entry.el === activeEl) ? activeEl : getDefaultFocusEl(ordered)
      return current === el ? 0 : -1
    },
    setActive(el) {
      activeEl = el
    },
    handleKeyDown: handleToolbarKeyDown,
  })
}

const hostClasses = $derived(`lg-group ${className}`.trim())
</script>

<div
  role={isNestedInToolbar ? 'group' : 'toolbar'}
  aria-orientation={isNestedInToolbar ? undefined : orientation}
  aria-disabled={effectiveDisabled || undefined}
  data-glass-host={hasNested ? undefined : ''}
  data-glass-tempo={tempo}
  data-orientation={orientation}
  data-size={size}
  data-material={hasNested ? undefined : material}
  data-nested={hasNested ? 'true' : undefined}
  class={hostClasses}
  {style}
  onkeydown={isNestedInToolbar ? undefined : handleToolbarKeyDown}
  {...rest}
>
  {@render children?.()}
</div>

<style>
  .lg-group[data-nested='true'] {
    gap: 0.5rem;
  }
</style>
