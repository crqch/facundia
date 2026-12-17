<script lang="ts">
// RangeSlider — a native <input type="range"> under a polished flat track, solid accent
// fill and simple circular thumb. Thumb and fill follow the pointer 1:1; a small state halo and
// scale confirm the press. No lens, glass or gradient.

import { clamp } from '../engine'
import { iconShapes, type IconName, type Theme } from './shared'

export type { IconName }
export type RangeSliderSize = 'sm' | 'md' | 'lg' | 'xl'

export type RangeSliderProps = {
  value?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  name?: string
  theme?: Theme
  color?: string
  size?: RangeSliderSize
  startIcon?: IconName | 'none'
  endIcon?: IconName | 'none'
  showValue?: boolean
  restFrost?: number
  lensScale?: number
  refraction?: number
  dispersion?: number
  rimIntensity?: number
  magnification?: number
  motionStretch?: number
  motionSmoothing?: number
  pressSpeed?: number
  pressBounce?: number
  disabled?: boolean
  id?: string
  class?: string
}

const trackHeights: Record<RangeSliderSize, number> = { sm: 5, md: 6, lg: 8, xl: 10 }
const THUMB = 18

let {
  value = $bindable(50),
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label = 'Volume',
  name,
  theme,
  color,
  size = 'md',
  startIcon = 'none',
  endIcon = 'none',
  showValue = true,
  restFrost,
  lensScale,
  refraction,
  dispersion,
  rimIntensity,
  magnification,
  motionStretch,
  motionSmoothing,
  pressSpeed,
  pressBounce,
  disabled = false,
  id,
  class: className = '',
}: RangeSliderProps = $props()

const uid = $props.id()
const inputId = $derived(id ?? `lg-slider-${uid}`)
const trackH = $derived(trackHeights[size] ?? trackHeights.md)
const fraction = $derived(max > min ? clamp((value - min) / (max - min), 0, 1) : 0)
const displayValue = $derived(Number.isInteger(step) ? Math.round(value) : Number(value.toFixed(2)))
void restFrost
void lensScale
void refraction
void dispersion
void rimIntensity
void magnification
void motionStretch
void motionSmoothing
void pressSpeed
void pressBounce

let areaEl = $state<HTMLDivElement | undefined>()
let areaW = $state(0)
let pressed = $state(false)

$effect(() => {
  const el = areaEl
  if (!el) return
  const read = () => (areaW = el.clientWidth)
  read()
  const ro = new ResizeObserver(read)
  ro.observe(el)
  return () => ro.disconnect()
})

$effect(() => {
  if (!pressed) return
  const up = () => (pressed = false)
  window.addEventListener('pointerup', up, { once: true })
  window.addEventListener('pointercancel', up, { once: true })
  return () => {
    window.removeEventListener('pointerup', up)
    window.removeEventListener('pointercancel', up)
  }
})

const travel = $derived(Math.max(0, areaW - THUMB))
const thumbX = $derived(fraction * travel)
const fillW = $derived(thumbX + THUMB / 2)

function onInput(e: Event & { currentTarget: HTMLInputElement }) {
  const next = Number(e.currentTarget.value)
  value = next
  onValueChange?.(next)
}

const rootStyle = $derived(
  `--lg-range-track:${trackH}px;--lg-range-thumb:${THUMB}px;--lg-range-thumb-x:${thumbX.toFixed(2)}px;--lg-range-fill-w:${fillW.toFixed(2)}px;--lg-range-accent:${color ?? 'var(--ui-accent, #006ad6)'};`,
)
</script>

{#snippet glyph(name: IconName)}
  {@const shape = iconShapes[name]}
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    {#each shape.circles ?? [] as [cx, cy, r] (`${cx}-${cy}-${r}`)}
      <circle {cx} {cy} {r} />
    {/each}
    {#each shape.paths as d (d)}
      <path {d} />
    {/each}
  </svg>
{/snippet}

<div data-theme={theme} class={`lg-ctrl lg-range ${className}`} style={rootStyle} data-disabled={disabled ? '' : undefined}>
  {#if label || showValue}
    <div class="lg-range__header">
      {#if label}
        <label for={inputId} class="lg-range__label">{label}</label>
      {:else}
        <span></span>
      {/if}
      {#if showValue}
        <span class="lg-range__value" aria-hidden="true">{displayValue}</span>
      {/if}
    </div>
  {/if}

  <div class="lg-range__row" data-pressed={pressed ? '' : undefined}>
    {#if startIcon !== 'none'}
      <span class="lg-range__end lg-range__end--start">{@render glyph(startIcon)}</span>
    {/if}
    <div bind:this={areaEl} class="lg-range__area">
      <div aria-hidden="true" class="lg-range__track">
        <span class="lg-range__fill" style:width={`${fillW}px`}></span>
      </div>
      <div aria-hidden="true" class="lg-range__thumb"></div>
      <input
        id={inputId}
        class="lg-range__input"
        type="range"
        {name}
        {min}
        {max}
        {step}
        {value}
        {disabled}
        aria-label={label}
        oninput={onInput}
        onpointerdown={() => !disabled && (pressed = true)}
        onpointerup={() => (pressed = false)}
        onpointercancel={() => (pressed = false)}
        onblur={() => (pressed = false)}
      />
    </div>
    {#if endIcon !== 'none'}
      <span class="lg-range__end lg-range__end--end">{@render glyph(endIcon)}</span>
    {/if}
  </div>
</div>

<style>
  .lg-range {
    --lg-text: var(--ui-text, #111827);
    --lg-muted: var(--ui-muted, #667085);
    display: flex;
    width: 100%;
    flex-direction: column;
    gap: 8px;
    color: var(--lg-text);
  }
  .lg-range[data-disabled] {
    opacity: 0.5;
  }
  .lg-range__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-inline: 2px;
  }
  .lg-range__label {
    font-size: 0.8125rem;
    font-weight: 550;
    color: var(--lg-text);
    cursor: pointer;
  }
  .lg-range__value {
    display: inline-flex;
    min-width: 2rem;
    height: 1.35rem;
    align-items: center;
    justify-content: center;
    padding: 0 0.4rem;
    border-radius: 6px;
    background-color: var(--ui-surface-2, #f1f2f4);
    font-family: var(--font-mono, ui-monospace, monospace);
    font-size: 0.7rem;
    font-variant-numeric: tabular-nums;
    color: var(--lg-muted);
  }
  .lg-range__row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-inline: 4px;
  }
  .lg-range__end {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    color: var(--lg-muted);
    transition: color 150ms ease, opacity 150ms ease;
    opacity: 0.8;
  }
  .lg-range__end :global(svg) {
    width: 100%;
    height: 100%;
  }
  .lg-range__end--start {
    color: color-mix(in srgb, var(--lg-range-accent, #006ad6) 55%, var(--lg-muted));
  }
  .lg-range__row[data-pressed] .lg-range__end {
    color: var(--lg-range-accent, #006ad6);
    opacity: 1;
  }

  .lg-range__area {
    position: relative;
    display: flex;
    height: 32px;
    flex: 1;
    align-items: center;
    border-radius: 9999px;
  }
  .lg-range__area:has(.lg-range__input:focus-visible)::after {
    content: '';
    position: absolute;
    inset: 0 -4px;
    border-radius: 9999px;
    box-shadow: 0 0 0 2px #006ad6;
    pointer-events: none;
  }
  .lg-range__track {
    position: absolute;
    top: 50%;
    right: 0;
    left: 0;
    height: var(--lg-range-track, 6px);
    overflow: hidden;
    border-radius: 9999px;
    background-color: color-mix(in srgb, var(--ui-text, #111827) 13%, transparent);
    transform: translateY(-50%);
    pointer-events: none;
  }
  .lg-range__fill {
    display: block;
    height: 100%;
    border-radius: inherit;
    background-color: var(--lg-range-accent, #006ad6);
    transition: width 120ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-range__row[data-pressed] .lg-range__fill {
    transition: none;
  }
  .lg-range__thumb {
    position: absolute;
    top: 50%;
    left: 0;
    width: var(--lg-range-thumb, 18px);
    height: var(--lg-range-thumb, 18px);
    border-radius: 9999px;
    background-color: #ffffff;
    box-shadow:
      inset 0 0 0 1px var(--ui-border-strong, rgb(15 23 42 / 0.2)),
      0 1px 3px rgb(16 24 40 / 0.22);
    /* `translate` is applied after `scale`, so pressing the thumb (scale > 1) never
       scales its travel distance: it keeps tracking the pointer 1:1. */
    translate: var(--lg-range-thumb-x, 0px) -50%;
    scale: 1;
    transition:
      translate 120ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      scale 130ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      box-shadow 150ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
    pointer-events: none;
    will-change: translate;
  }
  .lg-range__row[data-pressed] .lg-range__thumb {
    transition:
      scale 130ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      box-shadow 150ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
    scale: 1.08;
    box-shadow:
      inset 0 0 0 1px var(--ui-border-strong, rgb(15 23 42 / 0.2)),
      0 1px 4px rgb(16 24 40 / 0.22),
      0 0 0 6px color-mix(in srgb, var(--lg-range-accent, #006ad6) 16%, transparent);
  }
  @media (hover: hover) and (pointer: fine) {
    .lg-range:not([data-disabled]) .lg-range__area:hover .lg-range__thumb {
      box-shadow:
        inset 0 0 0 1px var(--ui-border-strong, rgb(15 23 42 / 0.2)),
        0 1px 4px rgb(16 24 40 / 0.22),
        0 0 0 5px color-mix(in srgb, var(--lg-range-accent, #006ad6) 10%, transparent);
    }
  }

  .lg-range__input {
    position: absolute;
    inset: 0;
    z-index: 2;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    opacity: 0;
    cursor: pointer;
    -webkit-appearance: none;
    appearance: none;
  }
  .lg-range__input:disabled {
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    .lg-range__fill,
    .lg-range__thumb {
      transition-duration: 1ms !important;
    }
    .lg-range__row[data-pressed] .lg-range__thumb {
      scale: 1;
    }
  }
</style>
