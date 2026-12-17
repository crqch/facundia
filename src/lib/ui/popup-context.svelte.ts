// A tiny popup controller and shared types. Positioning is CSS fixed + measured in the DOM;
// opening and closing motion is shared by floating surfaces.

import { getContext, setContext } from 'svelte'
import { prefersReducedMotion } from './engine'

export type PopupSide = 'top' | 'bottom' | 'left' | 'right'
export type PopupAlign = 'start' | 'center' | 'end'
export type PopupFrom = PopupSide | 'center'
export type PopupOpening = 'stretch' | 'morph' | 'grow'

export const OVER_CENTER = { x: 0.5, y: 0.5 } as const
export const OVER_EDGE = { x: 0.5, y: 0 } as const
export const SURFACE_CARD = { radius: 20, padding: 6 } as const

export type CreatePopupOptions = {
  open?: boolean
  opening?: PopupOpening
  from?: PopupFrom
  side?: PopupSide
  align?: PopupAlign
  sideOffset?: number
  alignOffset?: number
  tempo?: 'default' | 'quick'
  onOpenChange?: (open: boolean) => void
}

export type Popup = {
  readonly open: boolean
  readonly trigger: HTMLElement | null
  readonly panel: HTMLElement | null
  openPopup: () => void
  close: () => void
  toggle: () => void
  setOpen: (open: boolean) => void
  setPlacement: (placement: { side?: PopupSide; align?: PopupAlign; sideOffset?: number; alignOffset?: number }) => void
  setTempo: (tempo?: 'default' | 'quick') => void
  setTrigger: (trigger: HTMLElement | null) => () => void
  setPanel: (panel: HTMLElement | null) => () => void
}

/** Measure and place a fixed popup next to its anchor. Returns a cleanup that unplaces it. */
export function placePopup(
  trigger: HTMLElement,
  panel: HTMLElement,
  opts: { side?: PopupSide; align?: PopupAlign; gap?: number; alignOffset?: number; padding?: number } = {},
) {
  const margin = opts.padding ?? 10
  const gap = opts.gap ?? 8

  const place = () => {
    if (!trigger.isConnected || !panel.isConnected) return
    const a = trigger.getBoundingClientRect()
    const p = panel.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    let side: PopupSide = opts.side ?? 'bottom'
    let align = opts.align ?? 'center'

    // Flip if the preferred side does not fit but the opposite one does.
    if (side === 'bottom' && a.bottom + gap + p.height > vh - margin && a.top - gap - p.height > margin) side = 'top'
    else if (side === 'top' && a.top - gap - p.height < margin && a.bottom + gap + p.height < vh - margin) side = 'bottom'
    else if (side === 'right' && a.right + gap + p.width > vw - margin && a.left - gap - p.width > margin) side = 'left'
    else if (side === 'left' && a.left - gap - p.width < margin && a.right + gap + p.width < vw - margin) side = 'right'

    let x = 0
    let y = 0
    if (side === 'bottom' || side === 'top') {
      y = side === 'bottom' ? a.bottom + gap : a.top - gap - p.height
      if (align === 'start') x = a.left
      else if (align === 'end') x = a.right - p.width
      else x = a.left + a.width / 2 - p.width / 2
      x += opts.alignOffset ?? 0
      x = Math.max(margin, Math.min(vw - p.width - margin, x))
    } else {
      x = side === 'right' ? a.right + gap : a.left - gap - p.width
      if (align === 'start') y = a.top
      else if (align === 'end') y = a.bottom - p.height
      else y = a.top + a.height / 2 - p.height / 2
      y += opts.alignOffset ?? 0
      y = Math.max(margin, Math.min(vh - p.height - margin, y))
    }
    panel.style.left = `${Math.round(x)}px`
    panel.style.top = `${Math.round(y)}px`
    panel.style.transformOrigin =
      side === 'bottom'
        ? `${align === 'start' ? '0%' : align === 'end' ? '100%' : '50%'} 0%`
        : side === 'top'
          ? `${align === 'start' ? '0%' : align === 'end' ? '100%' : '50%'} 100%`
          : side === 'right'
            ? `0% 50%`
            : `100% 50%`
    panel.dataset.side = side
    panel.dataset.align = align
  }

  place()
  // Measure again after content/fonts settle.
  const raf = requestAnimationFrame(place)
  const ro = new ResizeObserver(place)
  ro.observe(panel)
  window.addEventListener('resize', place, { passive: true })
  window.addEventListener('scroll', place, { passive: true, capture: true })
  return () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    window.removeEventListener('resize', place)
    window.removeEventListener('scroll', place, { capture: true })
  }
}

/** Turn glyph shortcuts into words so they stay readable on every platform and font. */
export function formatShortcut(shortcut: string) {
  return shortcut
    .replace(/⌘/g, 'Cmd ')
    .replace(/⇧/g, 'Shift ')
    .replace(/⌥/g, 'Opt ')
    .replace(/⌃/g, 'Ctrl ')
    .replace(/⌫/g, 'Del ')
    .replace(/↩/g, 'Enter ')
    .replace(/⇥/g, 'Tab ')
    .replace(/\s+/g, ' ')
    .trim()
}

const escapeStack: Array<{ id: number; handler: (reason: 'outside' | 'escape') => void }> = []
let nextDismissId = 1

/** Call `handler` when a pointer goes down outside `within`, or Escape is pressed. */
export function dismissOnOutside(within: () => (Element | null | undefined)[], handler: (reason: 'outside' | 'escape') => void) {
  const entry = { id: nextDismissId++, handler }
  const onPointerDown = (e: PointerEvent) => {
    const target = e.target as Node | null
    if (!target) return
    const els = within().filter((el): el is Element => !!el)
    if (els.some((el) => el.contains(target))) return
    handler('outside')
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return
    // Only the top-most popup closes on Escape; nested popups close one layer at a time.
    if (escapeStack[escapeStack.length - 1]?.id !== entry.id) return
    e.stopPropagation()
    handler('escape')
  }
  // Defer registration so the opening press does not immediately dismiss the popup.
  let registered = false
  const timer = window.setTimeout(() => {
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown, true)
    escapeStack.push(entry)
    registered = true
  }, 0)
  return () => {
    clearTimeout(timer)
    document.removeEventListener('pointerdown', onPointerDown, true)
    document.removeEventListener('keydown', onKeyDown, true)
    if (registered) {
      const i = escapeStack.indexOf(entry)
      if (i >= 0) escapeStack.splice(i, 1)
    }
  }
}

export function createPopup(options: CreatePopupOptions = {}): Popup {
  let isOpen = $state(options.open ?? false)
  let triggerEl: HTMLElement | null = null
  let panelEl: HTMLElement | null = null
  let placement = { side: options.side ?? ('bottom' as PopupSide), align: options.align ?? ('center' as PopupAlign), sideOffset: options.sideOffset, alignOffset: options.alignOffset ?? 0 }
  let releasePlacement: (() => void) | null = null
  const sync = () => {
    releasePlacement?.()
    releasePlacement = null
    if (isOpen && triggerEl && panelEl) {
      releasePlacement = placePopup(triggerEl, panelEl, {
        side: placement.side,
        align: placement.align,
        gap: placement.sideOffset ?? 8,
        alignOffset: placement.alignOffset,
      })
    }
  }
  const set = (next: boolean) => {
    if (isOpen === next) return
    isOpen = next
    options.onOpenChange?.(next)
    if (next) sync()
    else {
      releasePlacement?.()
      releasePlacement = null
    }
  }
  return {
    get open() {
      return isOpen
    },
    get trigger() {
      return triggerEl
    },
    get panel() {
      return panelEl
    },
    openPopup: () => set(true),
    close: () => set(false),
    toggle: () => set(!isOpen),
    setOpen: set,
    setPlacement: (next) => {
      placement = { ...placement, ...next }
      if (isOpen) sync()
    },
    setTempo: () => {},
    setTrigger: (el) => {
      triggerEl = el
      if (isOpen) sync()
      return () => {
        if (triggerEl === el) triggerEl = null
      }
    },
    setPanel: (el) => {
      panelEl = el
      if (isOpen) sync()
      return () => {
        if (panelEl === el) panelEl = null
      }
    },
  }
}

const POPUP_KEY = Symbol('glass-popup')

export function setPopupContext(popup: Popup) {
  setContext(POPUP_KEY, popup)
}

export function getPopupContext(): Popup | undefined {
  return getContext<Popup | undefined>(POPUP_KEY)
}
