<script module lang="ts">
// Carousel — a centred row of slides with tonal controls, one 260 ms ease-out translation
// when the active slide changes, an optional CSS edge fade mask and no scaling or dimming of
// neighbours. Autoplay, when enabled, pauses under reduced motion.

export type CarouselOrientation = 'horizontal' | 'vertical'

export type CarouselSlide = {
  id?: string | number
  label?: string
  [key: string]: unknown
}

export type CarouselFade = boolean | { edge?: string; blur?: number }

export const CAROUSEL = {
  scale: 1,
  dim: 1,
  dot: 8,
  bar: 24,
  small: { dot: 6, bar: 18 },
  narrow: 420,
  morph: '180ms ease',
  slop: 6,
  edge: '0px',
  blur: 0,
  layers: 0,
  bend: { push: 0, reach: 0, swell: 0, swellReach: 0, bow: 0, depth: 0, split: 0 },
  watch: 0,
  glide: 0,
  snap: 0,
} as const

export type CarouselBend = boolean | Partial<{ [K in keyof typeof CAROUSEL.bend]: number }>
</script>

<script lang="ts" generics="T = CarouselSlide">
import { onMount, untrack, type Snippet } from 'svelte'
import type { LayerMaterial } from './Layer.svelte'
import { clamp } from './engine'

export type CarouselProps<Item = CarouselSlide> = {
  index?: number
  onIndexChange?: (index: number) => void
  slides?: readonly Item[]
  items?: readonly Item[]
  slide?: Snippet<[Item, number, { active: boolean; inView: boolean }]>
  children?: Snippet
  orientation?: CarouselOrientation
  loop?: boolean
  showControls?: boolean
  showDots?: boolean
  showIndicators?: boolean
  interval?: number
  playing?: boolean
  defaultPlaying?: boolean
  slideSize?: string
  height?: string
  fade?: CarouselFade
  bend?: CarouselBend
  material?: LayerMaterial
  tint?: number
  disabled?: boolean
  'aria-label'?: string
  indicatorLabel?: (slideNumber: number) => string
  class?: string
  style?: string
  [key: string]: unknown
}

let {
  index = $bindable(0),
  onIndexChange,
  slides: slidesProp,
  items: itemsProp,
  slide,
  children,
  orientation = 'horizontal',
  loop = false,
  showControls = true,
  showDots,
  showIndicators,
  interval,
  playing = $bindable<boolean | undefined>(undefined),
  defaultPlaying = false,
  slideSize,
  height = '32rem',
  fade = true,
  bend,
  material,
  tint,
  disabled = false,
  'aria-label': ariaLabel = 'Carousel',
  indicatorLabel = (n: number) => `Slide ${n}`,
  class: className = '',
  style = '',
  ...rest
}: CarouselProps<T> = $props()

const GAP = 16
void bend
void material
void tint
const vertical = $derived(orientation === 'vertical')
const resolvedSlides = $derived((slidesProp ?? itemsProp ?? []) as readonly T[])
const slideCount = $derived(resolvedSlides.length)
const hasIndicators = $derived(showDots ?? showIndicators ?? true)
const rotates = $derived(interval !== undefined && interval > 0)
const resolvedSlideSize = $derived(slideSize ?? (vertical ? '7.5rem' : 'min(72cqw, 308px)'))

let viewportEl = $state<HTMLDivElement | undefined>()
let contentEl = $state<HTMLDivElement | undefined>()
let viewportSize = $state(0)
let slidePx = $state(0)
let dragOffset = $state(0)
let dragging = $state(false)
let hoverPaused = $state(false)
let focusPaused = $state(false)
let hiddenPaused = $state(false)
let internalPlaying = $state(untrack(() => defaultPlaying))
let drag: { id: number; x: number; y: number; moved: boolean } | null = null

const isPlaying = $derived(playing !== undefined ? playing : internalPlaying)
const paused = $derived(hoverPaused || focusPaused || hiddenPaused)
const step = $derived(slidePx + GAP)
const offset = $derived(viewportSize / 2 - slidePx / 2 - index * step)
const trackStyle = $derived(
  `transform: translate3d(${vertical ? 0 : (offset + dragOffset).toFixed(2)}px, ${vertical ? (offset + dragOffset).toFixed(2) : 0}px, 0);`,
)

function setIndex(next: number) {
  if (slideCount <= 0) return
  let target = next
  if (target < 0 || target >= slideCount) {
    if (!loop) return
    target = ((target % slideCount) + slideCount) % slideCount
  }
  if (target === index) return
  index = target
  onIndexChange?.(target)
}

function go(delta: number) {
  if (disabled || slideCount <= 1) return
  setIndex(index + delta)
}

function setPlaying(next: boolean) {
  if (playing !== undefined) playing = next
  else internalPlaying = next
}

function onKeyDown(e: KeyboardEvent) {
  if (disabled) return
  const prevKey = vertical ? 'ArrowUp' : 'ArrowLeft'
  const nextKey = vertical ? 'ArrowDown' : 'ArrowRight'
  if (e.key === prevKey) {
    e.preventDefault()
    go(-1)
  } else if (e.key === nextKey) {
    e.preventDefault()
    go(1)
  } else if (e.key === 'Home') {
    e.preventDefault()
    setIndex(0)
  } else if (e.key === 'End') {
    e.preventDefault()
    setIndex(slideCount - 1)
  }
}

function onPointerDown(e: PointerEvent) {
  if (disabled || slideCount <= 1 || e.button !== 0) return
  if ((e.target as Element).closest('button, a, input, select, textarea')) return
  viewportEl?.setPointerCapture(e.pointerId)
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
  dragging = true
  dragOffset = 0
}

function onPointerMove(e: PointerEvent) {
  if (!drag || e.pointerId !== drag.id) return
  const raw = vertical ? e.clientY - drag.y : e.clientX - drag.x
  if (!drag.moved && Math.abs(raw) < 4) return
  drag.moved = true
  dragOffset = clamp(raw, -step, step)
}

function onPointerUp(e: PointerEvent) {
  if (!drag || e.pointerId !== drag.id) return
  const info = drag
  drag = null
  dragging = false
  try {
    viewportEl?.releasePointerCapture(e.pointerId)
  } catch {
    // ignore
  }
  const delta = dragOffset
  dragOffset = 0
  if (!info.moved) return
  const threshold = Math.max(24, slidePx * 0.2)
  if (Math.abs(delta) > threshold) go(delta < 0 ? 1 : -1)
}

// Auto-advance (simple interval; no animated progress bar).
$effect(() => {
  if (!rotates || !isPlaying || paused || disabled || slideCount <= 1) return
  const id = window.setInterval(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    if (loop) setIndex(index + 1)
    else if (index < slideCount - 1) setIndex(index + 1)
    else setIndex(0)
  }, interval)
  return () => window.clearInterval(id)
})

onMount(() => {
  const onVis = () => (hiddenPaused = document.hidden)
  document.addEventListener('visibilitychange', onVis)
  return () => document.removeEventListener('visibilitychange', onVis)
})

$effect(() => {
  const vp = viewportEl
  const content = contentEl
  void resolvedSlides.length
  void height
  if (!vp || !content) return
  let raf = 0
  const measure = () => {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(() => {
      if (!vp.isConnected) return
      viewportSize = vertical ? vp.clientHeight : vp.clientWidth
      const first = content.querySelector<HTMLElement>('[data-carousel-item]')
      slidePx = first ? (vertical ? first.offsetHeight : first.offsetWidth) : 0
    })
  }
  measure()
  const ro = new ResizeObserver(measure)
  ro.observe(vp)
  ro.observe(content)
  const first = content.querySelector<HTMLElement>('[data-carousel-item]')
  if (first) ro.observe(first)
  window.addEventListener('resize', measure, { passive: true })
  return () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    window.removeEventListener('resize', measure)
  }
})

$effect(() => {
  const count = slideCount
  if (count > 0 && index > count - 1) {
    index = count - 1
    onIndexChange?.(index)
  }
})

const rootStyle = $derived(
  [
    `--lg-carousel-slide:${resolvedSlideSize}`,
    `--lg-carousel-gap:${GAP}px`,
    `--lg-carousel-height:${vertical ? height : 'auto'}`,
    style,
  ].join(';'),
)
</script>

<section
  aria-roledescription="carousel"
  aria-label={ariaLabel}
  data-orientation={orientation}
  data-disabled={disabled ? '' : undefined}
  class={`lg-carousel lg-carousel--${orientation} ${className}`}
  style={rootStyle}
  onpointerenter={() => rotates && (hoverPaused = true)}
  onpointerleave={() => (hoverPaused = false)}
  onfocusin={() => rotates && (focusPaused = true)}
  onfocusout={() => (focusPaused = false)}
  {...rest}
>
  <div class="lg-carousel__window" data-fade={fade === false ? undefined : ''}>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
    <div
      bind:this={viewportEl}
      class="lg-carousel__viewport"
      tabindex={disabled ? -1 : 0}
      role="group"
      aria-label={`${ariaLabel} slides`}
      data-dragging={dragging ? '' : undefined}
      onkeydown={onKeyDown}
      onpointerdown={onPointerDown}
      onpointermove={onPointerMove}
      onpointerup={onPointerUp}
      onpointercancel={onPointerUp}
    >
      <div bind:this={contentEl} class="lg-carousel__content" style={trackStyle}>
        {#if resolvedSlides.length > 0}
          {#each resolvedSlides as item, i (item && typeof item === 'object' && 'id' in item && item.id != null ? item.id : i)}
            <div
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${resolvedSlides.length}`}
              data-carousel-item=""
              data-active={i === index ? '' : undefined}
              class="lg-carousel__item"
            >
              <div class="lg-carousel__face">
                {#if slide}
                  {@render slide(item, i, { active: i === index, inView: Math.abs(i - index) <= 1 })}
                {:else if typeof item === 'string' || typeof item === 'number'}
                  <div class="lg-carousel__default-slide">{item}</div>
                {:else if item && typeof item === 'object' && 'label' in item && item.label != null}
                  <div class="lg-carousel__default-slide">{String(item.label)}</div>
                {/if}
              </div>
            </div>
          {/each}
        {:else if children}
          <div class="lg-carousel__children">{@render children()}</div>
        {/if}
      </div>
    </div>
  </div>

  {#if (showControls || hasIndicators || rotates) && slideCount > 0}
    <div class="lg-carousel__bar">
      {#if hasIndicators}
        <div class="lg-carousel__dots" role="tablist" aria-label={`${ariaLabel} slides`}>
          {#each Array.from({ length: slideCount }, (_, i) => i) as i (i)}
            <button
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={indicatorLabel(i + 1)}
              tabindex={i === index ? 0 : -1}
              data-active={i === index ? '' : undefined}
              class="lg-carousel__dot"
              onclick={() => setIndex(i)}
              onkeydown={(e) => {
                const prevKey = vertical ? 'ArrowUp' : 'ArrowLeft'
                const nextKey = vertical ? 'ArrowDown' : 'ArrowRight'
                if (e.key === prevKey || e.key === nextKey) {
                  e.preventDefault()
                  const next = (i + (e.key === nextKey ? 1 : -1) + slideCount) % slideCount
                  setIndex(next)
                  ;(e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus()
                } else if (e.key === 'Home' || e.key === 'End') {
                  e.preventDefault()
                  const next = e.key === 'Home' ? 0 : slideCount - 1
                  setIndex(next)
                  ;(e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus()
                }
              }}
            >
              <span class="lg-carousel__dot-pip"></span>
            </button>
          {/each}
        </div>
      {/if}

      {#if showControls}
        <div class="lg-carousel__arrows">
          {#if rotates}
            <button
              type="button"
              class="lg-carousel__disc"
              aria-label={isPlaying ? 'Pause slide rotation' : 'Start slide rotation'}
              {disabled}
              onclick={() => setPlaying(!isPlaying)}
            >
              {#if isPlaying}
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="5.5" width="3.5" height="13" rx="1" /><rect x="13.5" y="5.5" width="3.5" height="13" rx="1" /></svg>
              {:else}
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.2-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5Z" /></svg>
              {/if}
            </button>
          {/if}
          <button type="button" class="lg-carousel__disc" aria-label="Previous slide" disabled={disabled || (!loop && index <= 0)} onclick={() => go(-1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              {#if vertical}<path d="m6 15 6-6 6 6" />{:else}<path d="m14.5 6-6 6 6 6" />{/if}
            </svg>
          </button>
          <button type="button" class="lg-carousel__disc" aria-label="Next slide" disabled={disabled || (!loop && index >= slideCount - 1)} onclick={() => go(1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              {#if vertical}<path d="m6 9 6 6 6-6" />{:else}<path d="m9.5 6 6 6-6 6" />{/if}
            </svg>
          </button>
        </div>
      {/if}
    </div>
  {/if}
</section>

<style>
  .lg-carousel {
    position: relative;
    display: flex;
    width: 100%;
    flex-direction: column;
    gap: 1rem;
    container-type: inline-size;
    color: var(--ui-text, #171717);
  }
  .lg-carousel__window {
    position: relative;
    width: 100%;
    overflow: hidden;
    border-radius: 16px;
  }
  .lg-carousel--horizontal .lg-carousel__window[data-fade] {
    -webkit-mask-image: linear-gradient(to right, transparent 0, #000 7%, #000 93%, transparent 100%);
    mask-image: linear-gradient(to right, transparent 0, #000 7%, #000 93%, transparent 100%);
  }
  .lg-carousel--vertical .lg-carousel__window {
    height: var(--lg-carousel-height, 32rem);
  }
  .lg-carousel--vertical .lg-carousel__window[data-fade] {
    -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 9%, #000 91%, transparent 100%);
    mask-image: linear-gradient(to bottom, transparent 0, #000 9%, #000 91%, transparent 100%);
  }
  .lg-carousel__viewport {
    position: relative;
    width: 100%;
    overflow: hidden;
    outline: none;
    cursor: grab;
    touch-action: pan-y;
    -webkit-tap-highlight-color: transparent;
  }
  .lg-carousel--vertical .lg-carousel__viewport {
    height: 100%;
    touch-action: pan-x;
  }
  .lg-carousel__viewport[data-dragging] {
    cursor: grabbing;
  }
  .lg-carousel__viewport:focus-visible {
    outline: 2px solid var(--ui-accent, #006ad6);
    outline-offset: 3px;
    border-radius: 16px;
  }
  .lg-carousel__content {
    display: flex;
    align-items: stretch;
    gap: var(--lg-carousel-gap, 16px);
    width: max-content;
    transition: transform 260ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-carousel__viewport[data-dragging] .lg-carousel__content {
    transition: none;
  }
  .lg-carousel--vertical .lg-carousel__content {
    flex-direction: column;
    align-items: center;
    width: 100%;
  }
  .lg-carousel__item {
    width: var(--lg-carousel-slide, min(72cqw, 308px));
    flex-shrink: 0;
  }
  .lg-carousel--vertical .lg-carousel__item {
    width: var(--lg-carousel-slide, 7.5rem);
    height: var(--lg-carousel-slide, 7.5rem);
  }
  .lg-carousel__face {
    width: 100%;
    height: 100%;
  }
  .lg-carousel__default-slide {
    display: grid;
    min-height: 3rem;
    place-items: center;
    border-radius: 12px;
    background-color: var(--ui-surface-2, #f1f2f4);
    padding: 1rem;
    font-size: 0.875rem;
    font-weight: 600;
  }
  .lg-carousel__children {
    display: flex;
    gap: var(--lg-carousel-gap, 16px);
  }
  .lg-carousel__bar {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding-bottom: 0.25rem;
  }
  .lg-carousel__dots {
    display: flex;
    height: 2.25rem;
    align-items: center;
    gap: 2px;
    padding: 0 0.55rem;
    border-radius: 9999px;
    background-color: var(--ui-surface, #ffffff);
    box-shadow:
      inset 0 0 0 1px var(--ui-border, rgb(15 23 42 / 0.12)),
      var(--ui-shadow, 0 1px 2px rgb(15 23 42 / 0.05));
  }
  .lg-carousel__dot {
    display: grid;
    width: 1.5rem;
    height: 1.5rem;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 9999px;
    background: transparent;
    cursor: pointer;
    outline: none;
  }
  .lg-carousel__dot:focus-visible {
    outline: 2px solid var(--ui-accent, #006ad6);
    outline-offset: 1px;
  }
  .lg-carousel__dot-pip {
    display: block;
    width: 0.4rem;
    height: 0.4rem;
    border-radius: 9999px;
    background: color-mix(in srgb, var(--ui-text, #171717) 28%, transparent);
    transition:
      width 200ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      background-color 150ms ease;
  }
  .lg-carousel__dot[data-active] .lg-carousel__dot-pip {
    width: 1.15rem;
    background: var(--ui-accent, #006ad6);
  }
  .lg-carousel__arrows {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .lg-carousel__disc {
    display: inline-grid;
    width: 2.25rem;
    height: 2.25rem;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 9999px;
    background-color: var(--ui-surface, #ffffff);
    color: var(--ui-text, #171717);
    box-shadow:
      inset 0 0 0 1px var(--ui-border, rgb(15 23 42 / 0.12)),
      var(--ui-shadow, 0 1px 2px rgb(15 23 42 / 0.05));
    cursor: pointer;
    outline: none;
    scale: 1;
    transition:
      background-color 130ms ease,
      scale 100ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  @media (hover: hover) and (pointer: fine) {
    .lg-carousel__disc:hover:not(:disabled) {
      background-color: var(--ui-surface-hover, #f4f5f7);
    }
  }
  .lg-carousel__disc:active:not(:disabled) {
    scale: 0.94;
  }
  .lg-carousel__disc svg {
    width: 1rem;
    height: 1rem;
  }
  .lg-carousel__disc:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
  .lg-carousel__disc:focus-visible {
    outline: 2px solid var(--ui-accent, #006ad6);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .lg-carousel__disc:active:not(:disabled) {
      scale: 1;
    }
    .lg-carousel__content {
      transition-duration: 1ms !important;
    }
    .lg-carousel__dot-pip {
      transition-duration: 1ms !important;
    }
    .lg-carousel__disc {
      transition-duration: 90ms !important;
    }
  }
</style>
