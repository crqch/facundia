<script lang="ts">
// ButtonGroupItem — one action of a ButtonGroup: a tonal button or link. An icon
// item can carry a `reveal` word, shown as a small tooltip label under (or beside, in a
// vertical group) the item on pointer hover or keyboard focus. Showing the label never
// changes layout, so neighbouring buttons stay put under the pointer.
// API-compatible with crqch/liquid-glass-sv (MIT).

import type { Snippet } from 'svelte'
import Swap from './Swap.svelte'
import { getGroupContext, getToolbarContext } from './button-group-context'

export type ButtonGroupItemProps = {
  children?: Snippet
  /**
   * The item's word, for an item that is an icon: under the pointer or with the keyboard's focus
   * on it the word appears as a small label under the item in 160 ms. It is the item's
   * `aria-label` too, unless you give one.
   */
  reveal?: string
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  href?: string
  class?: string
  style?: string
  onclick?: (event: MouseEvent) => unknown
  onpointerenter?: (event: PointerEvent) => void
  onpointerleave?: (event: PointerEvent) => void
  onfocus?: (event: FocusEvent) => void
  onblur?: (event: FocusEvent) => void
  [key: string]: unknown
}

let {
  children,
  reveal,
  disabled = false,
  type = 'button',
  href,
  class: className = '',
  style,
  onclick,
  onpointerenter,
  onpointerleave,
  onfocus,
  onblur,
  ...rest
}: ButtonGroupItemProps = $props()

const group = getGroupContext()
const toolbar = getToolbarContext()

const vertical = $derived(group?.vertical ?? false)
const isDisabled = $derived((group?.disabled ?? false) || disabled)
const opening = $derived(reveal !== undefined)

let itemEl = $state<HTMLElement | undefined>()
let open = $state(false)

$effect(() => {
  const el = itemEl
  if (!el || !toolbar) return
  return toolbar.registerItem(el, () => isDisabled)
})

function setOpen(next: boolean) {
  open = next
}

function handlePointerEnter(event: PointerEvent) {
  onpointerenter?.(event)
  if (opening && !isDisabled) setOpen(true)
}

function handlePointerLeave(event: PointerEvent) {
  onpointerleave?.(event)
  if (opening) setOpen(false)
}

function handleFocus(event: FocusEvent) {
  onfocus?.(event)
  const el = event.currentTarget as HTMLElement
  toolbar?.setActive(el)
  if (opening && !isDisabled && el.matches(':focus-visible')) {
    setOpen(true)
  }
}

function handleBlur(event: FocusEvent) {
  onblur?.(event)
  if (opening) setOpen(false)
}

function handleClick(event: MouseEvent) {
  if (isDisabled) {
    event.preventDefault()
    return
  }
  onclick?.(event)
}

const tabIndex = $derived(toolbar ? toolbar.getTabIndex(itemEl) : undefined)
const itemClasses = $derived(`lg-group__item ${opening ? 'lg-group__item--reveal' : ''} ${className}`.trim())
const ariaLabel = $derived(
  (rest['aria-label'] as string | undefined) ?? (opening ? reveal : undefined),
)
</script>

{#snippet face()}
  <Swap>{@render children?.()}</Swap>
  {#if opening}
    <span
      class="lg-group__tooltip"
      data-shown={open ? '' : undefined}
      data-vertical={vertical ? '' : undefined}
      aria-hidden="true"
    >
      {reveal}
    </span>
  {/if}
{/snippet}

{#if href !== undefined}
  <a
    bind:this={itemEl}
    href={isDisabled ? undefined : href}
    class={itemClasses}
    style={style}
    tabindex={tabIndex}
    aria-disabled={isDisabled || undefined}
    aria-label={ariaLabel}
    onpointerenter={handlePointerEnter}
    onpointerleave={handlePointerLeave}
    onfocus={handleFocus}
    onblur={handleBlur}
    onclick={handleClick}
    {...rest}
  >
    {@render face()}
  </a>
{:else}
  <button
    bind:this={itemEl}
    {type}
    class={itemClasses}
    style={style}
    tabindex={tabIndex}
    disabled={toolbar ? undefined : isDisabled}
    aria-disabled={toolbar && isDisabled ? 'true' : undefined}
    aria-label={ariaLabel}
    onpointerenter={handlePointerEnter}
    onpointerleave={handlePointerLeave}
    onfocus={handleFocus}
    onblur={handleBlur}
    onclick={handleClick}
    {...rest}
  >
    {@render face()}
  </button>
{/if}

<style>
  .lg-group__item {
    position: relative;
  }

  .lg-group__item:focus-visible {
    box-shadow: 0 0 0 2px var(--ui-accent, #006ad6);
  }

  .lg-group__item[aria-disabled='true'] {
    cursor: not-allowed;
    opacity: 0.4;
  }

  .lg-group__tooltip {
    position: absolute;
    top: calc(100% + 9px);
    left: 50%;
    z-index: 50;
    padding: 0.3rem 0.55rem;
    border-radius: 8px;
    background: var(--ui-text, #171717);
    color: var(--ui-surface, #ffffff);
    font-size: 0.6875rem;
    font-weight: 550;
    line-height: 1.25;
    letter-spacing: 0;
    white-space: nowrap;
    box-shadow: 0 4px 14px rgb(0 0 0 / 0.18);
    pointer-events: none;
    opacity: 0;
    visibility: hidden;
    translate: -50% -4px;
    transition:
      opacity 130ms ease,
      translate 160ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      visibility 0s linear 160ms;
  }

  .lg-group__tooltip[data-shown] {
    opacity: 1;
    visibility: visible;
    translate: -50% 0;
    transition:
      opacity 130ms ease,
      translate 160ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      visibility 0s;
  }

  .lg-group__tooltip[data-vertical] {
    top: 50%;
    left: calc(100% + 9px);
    translate: -4px -50%;
  }

  .lg-group__tooltip[data-vertical][data-shown] {
    translate: 0 -50%;
  }

  @media (prefers-reduced-motion: reduce) {
    .lg-group__tooltip {
      translate: -50% 0;
      transition:
        opacity 90ms ease,
        visibility 0s linear 90ms;
    }
    .lg-group__tooltip[data-shown] {
      translate: -50% 0;
      transition:
        opacity 90ms ease,
        visibility 0s;
    }
    .lg-group__tooltip[data-vertical] {
      translate: 0 -50%;
    }
    .lg-group__tooltip[data-vertical][data-shown] {
      translate: 0 -50%;
    }
  }
</style>
