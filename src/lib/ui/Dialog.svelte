<script lang="ts">
// Dialog — a modal pane on a frosted surface over a dimmed page.
// Scales in from the centre over 220 ms, keeps focus inside, exits over 160 ms and returns
// focus to where it was. API-compatible with crqch/liquid-glass-sv (MIT).

import { tick, untrack, type Snippet } from 'svelte'
import Layer, { type LayerMaterial, type LayerOptics } from './Layer.svelte'
import { setDialog } from './dialog-context'

export type DialogRole = 'dialog' | 'alertdialog'

export type DialogProps = {
  /** Controlled or bindable open state. */
  open?: boolean
  /** Called when the open state changes. */
  onOpenChange?: (open: boolean) => void
  /** `'dialog'` (default) or `'alertdialog'` (narrower, backdrop press does not dismiss). */
  role?: DialogRole
  /** Keep the dialog and its backdrop inside the nearest positioned ancestor instead of the viewport. */
  inline?: boolean
  /** `'clear'` uses the frosted pane; `'tinted'` keeps your own background colour. */
  material?: LayerMaterial
  /** Kept for API compatibility; ignored. */
  tint?: number
  /** Kept for API compatibility; ignored. */
  blur?: number
  /** How dark the page goes behind the dialog, 0–1 (default 0.3). `0` disables the scrim. */
  dim?: number
  /** Kept for API compatibility; ignored. */
  optics?: LayerOptics
  /** Title text or snippet (rendered as `<h2>`). */
  title?: string | Snippet
  /** Description text or snippet (rendered as `<p>`). */
  description?: string | Snippet
  /** Optional trigger snippet; receives `{ open, close, isOpen }`. */
  trigger?: Snippet<[{ open: () => void; close: () => void; isOpen: boolean }]>
  /** Optional icon snippet rendered above the title. */
  icon?: Snippet
  /** Optional footer snippet (e.g. action buttons); receives `{ close }`. */
  footer?: Snippet<[{ close: () => void }]>
  /** Main dialog body; receives `{ close }`. */
  children?: Snippet<[{ close: () => void }]>
  /** Whether clicking the backdrop closes the dialog. Default `true` for `'dialog'`, `false` for `'alertdialog'`. */
  closeOnBackdrop?: boolean
  /** Whether pressing Escape (or Cmd+.) closes the dialog. Default `true`. */
  closeOnEscape?: boolean
  /** Stack footer buttons vertically. */
  stackFooter?: boolean
  /** Accessible label when no `title` is provided. */
  'aria-label'?: string
  class?: string
  backdropClass?: string
  style?: string
  [key: string]: unknown
}

let {
  open = $bindable(false),
  onOpenChange,
  role = 'dialog',
  inline = false,
  material = 'clear',
  tint = 0.6,
  blur = 10.25,
  dim = 0.3,
  optics,
  title,
  description,
  trigger,
  icon,
  footer,
  children,
  closeOnBackdrop,
  closeOnEscape = true,
  stackFooter = false,
  'aria-label': ariaLabel,
  class: className = '',
  backdropClass = '',
  style,
  ...rest
}: DialogProps = $props()

const PANE_OPTICS: LayerOptics = {
  bendMode: 'radial',
  borderColor: '#000000',
  borderAlpha: 0.08,
  borderWidth: 0.3,
  outlineColor: '#000000',
  outlineAlpha: 0,
  outlineWidth: 0.1,
  frostMix: 0.89,
  frostEdge: 1.15,
  saturation: 1.5,
  refraction: 1,
  bendDepth: 0.7,
  bendCurve: 12,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
}

const PANE_DARK = {
  tintColor: '#000000',
  borderColor: '#ffffff',
  borderAlpha: 0.79,
}

const glass = $derived<LayerOptics>({
  ...PANE_OPTICS,
  ...optics,
  dark: {
    ...PANE_DARK,
    ...(optics?.borderColor ? { borderColor: optics.borderColor } : null),
    ...(optics?.borderAlpha !== undefined ? { borderAlpha: optics.borderAlpha } : null),
    ...optics?.dark,
  },
})

const canBackdropClose = $derived(closeOnBackdrop ?? role !== 'alertdialog')

const uid = $props.id()
const titleId = `${uid}-title`
const descId = `${uid}-desc`

let mounted = $state(untrack(() => open))
let phase = $state<'entering' | 'entered' | 'leaving'>(untrack(() => (open ? 'entered' : 'entering')))
let panelEl = $state<HTMLDivElement | undefined>()
let dialogEl = $state<HTMLDialogElement | undefined>()
let previouslyFocused: HTMLElement | null = null
let leaveTimer = 0

function setOpen(next: boolean) {
  if (open === next) return
  open = next
  onOpenChange?.(next)
}

function openDialog() {
  setOpen(true)
}

function closeDialog() {
  setOpen(false)
}

setDialog({ close: closeDialog })

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function getFocusable(): HTMLElement[] {
  if (!panelEl) return []
  return Array.from(panelEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true' && el.getClientRects().length > 0,
  )
}

$effect(() => {
  if (open) {
    clearTimeout(leaveTimer)
    if (!untrack(() => mounted)) {
      previouslyFocused = typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null
      mounted = true
      phase = 'entering'
      let raf1 = 0
      let raf2 = 0
      void tick().then(() => {
        raf1 = requestAnimationFrame(() => {
          raf2 = requestAnimationFrame(() => {
            phase = 'entered'
          })
        })
        const focusables = getFocusable()
        if (focusables.length > 0) {
          focusables[0].focus({ preventScroll: true })
        } else {
          panelEl?.focus({ preventScroll: true })
        }
      })
      return () => {
        cancelAnimationFrame(raf1)
        cancelAnimationFrame(raf2)
      }
    } else {
      phase = 'entered'
    }
  } else if (untrack(() => mounted)) {
    phase = 'leaving'
    const reduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    leaveTimer = window.setTimeout(() => {
      // Closing a modal returns focus to where it was before it opened; removing an open dialog
      // does not, so close it first and only put focus back ourselves if it did not.
      dialogEl?.close()
      mounted = false
      const prev = previouslyFocused
      previouslyFocused = null
      if (prev && prev.isConnected && (inline || document.activeElement === document.body)) {
        prev.focus({ preventScroll: true })
      }
    }, reduced ? 0 : 210)
    return () => clearTimeout(leaveTimer)
  }
})

function handleKeyDown(event: KeyboardEvent) {
  if (!open) return

  if ((event.key === 'Escape' || (event.metaKey && event.key === '.')) && closeOnEscape) {
    event.preventDefault()
    event.stopPropagation()
    closeDialog()
    return
  }

  if (event.key === 'Tab' && panelEl) {
    const focusables = getFocusable()
    if (focusables.length === 0) {
      event.preventDefault()
      panelEl.focus()
      return
    }
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    const active = document.activeElement as HTMLElement | null
    if (event.shiftKey) {
      if (!active || active === first || !panelEl.contains(active)) {
        event.preventDefault()
        last.focus()
      }
    } else {
      if (!active || active === last || !panelEl.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }
  }
}

function handleBackdropClick(event: MouseEvent) {
  if (event.target !== event.currentTarget) return
  if (canBackdropClose) {
    closeDialog()
  }
}

function handleDialogClick(event: MouseEvent) {
  if (event.target !== event.currentTarget) return
  if (canBackdropClose) {
    closeDialog()
  }
}

// A modal <dialog> lives in the browser's top layer, over every stacking context on the page.
// A fixed div inside a component (a tile with its own z-index, say) is trapped in that
// component's stacking context, and later siblings paint over it and its backdrop.
$effect(() => {
  const el = dialogEl
  if (!el || !mounted) return
  if (!el.open) {
    try {
      el.showModal()
    } catch {
      el.setAttribute('open', '')
    }
  }
})

const scrimAlpha = $derived(Math.min(1, Math.max(0, dim)))
const paneStyle = $derived(
  `--lg-dialog-tint:${Math.min(1, Math.max(0, tint))};` +
    `--lg-dialog-blur:${Math.max(0, blur)}px;` +
    (style ?? ''),
)
</script>

{#if trigger}
  {@render trigger({ open: openDialog, close: closeDialog, isOpen: open })}
{/if}

{#snippet dialogPane(native: boolean)}
  <div
    bind:this={panelEl}
    role={native ? undefined : role}
    aria-modal={native ? undefined : 'true'}
    aria-labelledby={native ? undefined : title ? titleId : undefined}
    aria-describedby={native ? undefined : description ? descId : undefined}
    aria-label={native ? undefined : !title ? ariaLabel : undefined}
    tabindex="-1"
    data-glass-host=""
    data-glass-skip=""
    data-material={material}
    data-starting-style={phase === 'entering' ? '' : undefined}
    data-ending-style={phase === 'leaving' ? '' : undefined}
    class="lg-dialog {material === 'clear' ? 'lg-glass-fallback' : ''} {role === 'alertdialog' ? 'lg-dialog--alert' : ''} {className}"
    style={paneStyle}
    onkeydown={native ? undefined : handleKeyDown}
    {...rest}
  >
    <!-- The glass layer must be the host's first child. -->
    <Layer {material} {tint} {blur} swell={false} optics={glass} />
    <span aria-hidden="true" class="lg-dialog__shadow"></span>

    {#if icon}
      <div aria-hidden="true" class="lg-dialog__icon">
        {@render icon()}
      </div>
    {/if}

    {#if title}
      <h2 id={titleId} class="lg-dialog__title">
        {#if typeof title === 'string'}
          {title}
        {:else}
          {@render title()}
        {/if}
      </h2>
    {/if}

    {#if description}
      <p id={descId} class="lg-dialog__description">
        {#if typeof description === 'string'}
          {description}
        {:else}
          {@render description()}
        {/if}
      </p>
    {/if}

    {#if children}
      <div class="lg-dialog__body">
        {@render children({ close: closeDialog })}
      </div>
    {/if}

    {#if footer}
      <div class="lg-dialog__footer" class:lg-dialog__footer--stacked={stackFooter}>
        {@render footer({ close: closeDialog })}
      </div>
    {/if}
  </div>
{/snippet}

{#if mounted}
  {#if inline}
    <div class="lg-dialog-root lg-dialog-root--inline" data-glass-skip="">
      {#if scrimAlpha > 0}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          class="lg-dialog-backdrop lg-dialog-backdrop--inline {backdropClass}"
          data-glass-skip=""
          data-starting-style={phase === 'entering' ? '' : undefined}
          data-ending-style={phase === 'leaving' ? '' : undefined}
          style:--lg-dialog-dim="{scrimAlpha * 100}%"
          onclick={handleBackdropClick}
        ></div>
      {/if}
      {@render dialogPane(false)}
    </div>
  {:else}
    <dialog
      bind:this={dialogEl}
      class="lg-dialog-modal"
      data-glass-skip=""
      data-starting-style={phase === 'entering' ? '' : undefined}
      data-ending-style={phase === 'leaving' ? '' : undefined}
      style:--lg-dialog-dim="{scrimAlpha * 100}%"
      {role}
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descId : undefined}
      aria-label={!title ? ariaLabel : undefined}
      onkeydown={handleKeyDown}
      onclick={handleDialogClick}
      oncancel={(event) => {
        event.preventDefault()
        if (closeOnEscape) closeDialog()
      }}
    >
      {@render dialogPane(true)}
    </dialog>
  {/if}
{/if}

<style>
.lg-dialog-root {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: 1rem;
  pointer-events: none;
}

.lg-dialog-root--inline {
  position: absolute;
}

/* The modal itself is only the top-layer box: the pane is the glass, centred in it. Everything
   in the page is under the top layer, whatever stacking context its tile made. */
.lg-dialog-modal {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 1rem;
  border: 0;
  background: transparent;
  color: inherit;
  overflow: auto;
  display: grid;
  place-items: center;
}

.lg-dialog-modal:not([open]) {
  display: none;
}

.lg-dialog-modal::backdrop {
  background-color: rgb(0 0 0 / var(--lg-dialog-dim, 30%));
  transition: opacity 200ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
}
.lg-dialog-modal[data-starting-style]::backdrop {
  opacity: 0;
}

.lg-dialog-modal[data-ending-style]::backdrop {
  opacity: 0;
  transition-duration: 160ms;
}

.lg-dialog-backdrop {
  position: fixed;
  inset: 0;
  margin: 0;
  border: 0;
  padding: 0;
  background-color: rgb(0 0 0 / var(--lg-dialog-dim, 30%));
  pointer-events: auto;
  opacity: 1;
  transition: opacity 200ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
}

.lg-dialog-backdrop--inline {
  position: absolute;
}

.lg-dialog-backdrop[data-starting-style] {
  opacity: 0;
}

.lg-dialog-backdrop[data-ending-style] {
  opacity: 0;
  transition-duration: 160ms;
}

.lg-dialog {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: fit-content;
  max-height: calc(100dvh - 2rem);
  width: min(28rem, calc(100% - 2rem));
  border-radius: 22px;
  padding: 22px 22px 16px;
  font-size: 15px;
  outline: none;
  pointer-events: auto;
  overflow: visible;
  opacity: 1;
  transform: translateY(0) scale(1);
  transform-origin: center;
  transition:
    opacity 200ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
    transform 220ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
}

.lg-dialog-root--inline .lg-dialog {
  max-height: calc(100% - 2rem);
}

.lg-dialog--alert {
  width: min(20rem, calc(100% - 2rem));
}

.lg-dialog[data-starting-style] {
  opacity: 0;
  transform: translateY(8px) scale(0.96);
}

.lg-dialog[data-ending-style] {
  opacity: 0;
  transform: translateY(4px) scale(0.98);
  transition-duration: 160ms;
}

.lg-dialog.lg-glass-fallback {
  background-color: var(--ui-surface, #ffffff);
  border: 1px solid var(--ui-border, rgb(15 23 42 / 0.12));
  color: var(--ui-text, #171717);
}

.lg-dialog__shadow {
  display: none;
}

.lg-dialog__icon {
  margin-bottom: -0.25rem;
  display: flex;
  width: 3rem;
  height: 3rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  background-color: rgb(128 128 128 / 0.12);
}

.lg-dialog__icon :global(svg) {
  width: 1.5rem;
  height: 1.5rem;
  flex-shrink: 0;
}

.lg-dialog__title {
  margin: 0;
  font-size: 17px;
  line-height: 22px;
  font-weight: 600;
  text-wrap: pretty;
}

.lg-dialog__description {
  margin: -10px 0 0;
  font-size: 15px;
  line-height: 20px;
  text-wrap: pretty;
  opacity: 0.7;
}

.lg-dialog__body {
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.lg-dialog__footer {
  margin: 10px -8px 0;
  display: flex;
  flex-wrap: wrap-reverse;
  gap: 10px;
}

.lg-dialog__footer > :global(*) {
  flex-grow: 1;
  flex-basis: calc(50% - 5px);
}

.lg-dialog__footer--stacked {
  flex-direction: column-reverse;
  flex-wrap: nowrap;
}

.lg-dialog__footer--stacked > :global(*) {
  flex-basis: auto;
}

/* Styled dialog action buttons placed inside footer */
.lg-dialog__footer :global(button:not(.lg-dialog-close)) {
  display: inline-flex;
  height: 48px;
  cursor: pointer;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: 0;
  border-radius: 9999px;
  padding: 0 20px;
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  outline: none;
  user-select: none;
  background-color: rgb(128 128 128 / 0.14);
  color: inherit;
  scale: 1;
  transition: background-color 140ms ease, scale 100ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
}

.lg-dialog__footer :global(button:not(.lg-dialog-close):hover:not(:disabled)) {
  background-color: rgb(128 128 128 / 0.2);
}

.lg-dialog__footer :global(button:not(.lg-dialog-close):focus-visible) {
  outline: 2px solid var(--ui-accent, #006ad6);
  outline-offset: 2px;
}

.lg-dialog__footer :global(button:not(.lg-dialog-close):active:not(:disabled)) {
  scale: 0.97;
}

.lg-dialog__footer :global(button:not(.lg-dialog-close):disabled) {
  cursor: not-allowed;
  opacity: 0.4;
}

.lg-dialog__footer :global(button:not(.lg-dialog-close)[data-variant='solid']) {
  background-color: var(--ui-accent, #006ad6);
  color: #ffffff;
}

.lg-dialog__footer :global(button:not(.lg-dialog-close)[data-variant='solid']:hover:not(:disabled)) {
  background-color: var(--ui-accent-hover, #0077ed);
}

.lg-dialog__footer :global(button:not(.lg-dialog-close)[data-variant='destructive']) {
  background-color: rgb(128 128 128 / 0.14);
  color: var(--ui-danger, #dc2626);
}

.lg-dialog__footer :global(button:not(.lg-dialog-close)[data-variant='destructive']:hover:not(:disabled)) {
  background-color: rgb(128 128 128 / 0.2);
}

@media (prefers-reduced-motion: reduce) {
  .lg-dialog-backdrop,
  .lg-dialog-modal::backdrop,
  .lg-dialog {
    transition-duration: 100ms !important;
  }
  .lg-dialog,
  .lg-dialog[data-starting-style],
  .lg-dialog[data-ending-style] {
    transform: none !important;
  }
  .lg-dialog__footer :global(button:not(.lg-dialog-close)) {
    scale: 1 !important;
  }
}
</style>
