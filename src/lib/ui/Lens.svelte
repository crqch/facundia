<script lang="ts">
// Lens — a flat sliding pill that marks the selected option in a tab list or segmented
// control. One 200 ms ease-out glide between tabs; resize/font reflows reposition instantly.

export type LensProps = {
  value: string | number | null
  orientation?: 'horizontal' | 'vertical'
  disabled?: boolean
}

let { value, orientation, disabled = false }: LensProps = $props()

let lensEl = $state<HTMLSpanElement | undefined>()
let placed = false
let initialized = false
let disabledNow = false
let placeRef: ((animate: boolean) => void) | null = null

// Set up measurement once per mounted lens element. The ResizeObserver must not be recreated
// when the selection changes: observing an element fires an initial callback, which would
// reposition the pill without animating and cut the glide short.
$effect(() => {
  const lens = lensEl
  const root = lens?.parentElement as HTMLElement | null
  if (!lens || !root) return

  let frame = 0
  const place = (animate: boolean) => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      if (!lens.isConnected) return
      const selected = root.querySelector<HTMLElement>(
        '[role="tab"][aria-selected="true"], [role="radio"][aria-checked="true"], [aria-selected="true"], [aria-checked="true"]',
      )
      if (!selected || disabledNow) {
        lens.style.opacity = '0'
        return
      }
      const box = root.getBoundingClientRect()
      const r = selected.getBoundingClientRect()
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      const instant = !animate || !placed || reduced
      if (instant) lens.style.transition = 'none'
      else lens.style.transition = ''
      lens.style.opacity = '1'
      lens.style.width = `${r.width}px`
      lens.style.height = `${r.height}px`
      lens.style.transform = `translate3d(${(r.left - box.left).toFixed(2)}px, ${(r.top - box.top).toFixed(2)}px, 0)`
      if (instant) {
        void lens.offsetWidth
        placed = true
        // Restore the stylesheet transition after the instant move has been committed.
        frame = requestAnimationFrame(() => {
          if (lens.isConnected) lens.style.transition = ''
        })
      }
    })
  }

  placeRef = place
  const ro = new ResizeObserver(() => place(false))
  ro.observe(root)
  root.querySelectorAll<HTMLElement>('[role="tab"], [role="radio"]').forEach((tab) => ro.observe(tab))
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    void document.fonts.ready.then(() => place(false))
  }

  return () => {
    placeRef = null
    cancelAnimationFrame(frame)
    ro.disconnect()
  }
})

// Selection, axis or disabled changes: the first run places instantly, later runs glide.
$effect(() => {
  const current = value
  const axis = orientation
  const isDisabled = disabled
  void current
  void axis
  disabledNow = isDisabled
  if (!placeRef) return
  const first = !initialized
  initialized = true
  placeRef(!first)
})
</script>

<span bind:this={lensEl} aria-hidden="true" class="lg-lens"></span>

<style>
  .lg-lens {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 0;
    display: block;
    border-radius: 9999px;
    pointer-events: none;
    opacity: 0;
    background: var(--ui-pill-fill, var(--ui-pill, #ffffff));
    box-shadow:
      inset 0 1px 0 var(--ui-control-highlight, rgb(255 255 255 / 0.9)),
      inset 0 0 0 1px var(--ui-border, rgb(15 23 42 / 0.1)),
      0 4px 10px -6px var(--ui-border-strong, rgb(15 23 42 / 0.2));
    transition:
      transform 200ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      width 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      height 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      opacity 120ms ease;
    will-change: transform;
  }
  @media (prefers-reduced-motion: reduce) {
    .lg-lens {
      transition: opacity 100ms ease !important;
    }
  }
</style>
