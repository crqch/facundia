<script lang="ts">
// Layer — a static tonal surface behind a host element: a soft gradient fill, a gradient
// rim, an inner highlight and a diffuse shadow. No blur, refraction, sheen or pointer physics.
// Compatibility props from the original kit remain accepted and ignored.

import { resolveColor } from './engine'

export type LayerMaterial = 'clear' | 'tinted'
export type LayerDroplet = 'none' | 'apart' | 'merged'

export type LayerOptics = {
  tintColor?: string
  borderColor?: string
  borderAlpha?: number
  borderWidth?: number
  outlineColor?: string
  outlineAlpha?: number
  outlineWidth?: number
  frostMix?: number
  frostEdge?: number
  saturation?: number
  clearBlur?: number
  clearBlurEdge?: number
  refraction?: number
  bendMode?: 'edge' | 'radial' | 'bezel'
  bendDepth?: number
  bendCurve?: number
  dispersion?: number
  magnify?: number
  zoom?: number
  rimShine?: number
  light?: number
  rim?: number
  rimWidth?: number
  bevel?: number
  fresnel?: number
  inner?: number
  reflection?: number
  caustic?: number
  mirror?: number
  cursorLight?: boolean
  shadow?: number
  shadowSoftness?: number
  shadowOffset?: number
  shadowFlush?: boolean
  dark?: {
    tint?: number
    tintColor?: string
    borderColor?: string
    borderAlpha?: number
    outlineColor?: string
    outlineAlpha?: number
  }
}

export type LayerProps = {
  material?: LayerMaterial
  droplet?: LayerDroplet
  tint?: number
  blur?: number
  backdrop?: string
  live?: boolean
  slack?: number | { x?: number; y?: number; fixedWidth?: boolean }
  except?: string
  trigger?: string
  disabled?: boolean
  swell?: boolean
  pulse?: unknown
  pulseHold?: number
  pull?: boolean
  restHeight?: number
  optics?: LayerOptics
}

const lightOf = new WeakMap<Element, () => void>()
/** Kept for API compatibility; lighting is a no-op in the plain build. */
export const lightLayer = (host: Element) => lightOf.get(host)?.()

/** Kept for API compatibility. */
export function whenSettled(hold: (timer: number) => void, take: () => void) {
  hold(window.setTimeout(take, 120))
}

let {
  material = 'clear',
  optics,
}: LayerProps = $props()

let layerEl = $state<HTMLSpanElement | undefined>()

const layerStyle = $derived.by(() => {
  const o = optics ?? {}
  const parts: string[] = []
  if (o.tintColor) {
    const [r, g, b] = resolveColor(o.tintColor)
    parts.push(`--lg-surface:rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)})`)
  }
  if (o.borderColor !== undefined && (o.borderAlpha ?? 0) > 0) {
    const [r, g, b] = resolveColor(o.borderColor)
    parts.push(`--ui-border:rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)} / ${Math.max(0, Math.min(1, o.borderAlpha ?? 1)).toFixed(3)})`)
  }
  return parts.join(';')
})

$effect(() => {
  const host = layerEl?.parentElement as HTMLElement | null
  if (!host) return
  const prevReady = host.dataset.glassReady
  const prevTone = host.dataset.glassTone
  const root = document.documentElement
  const media = window.matchMedia?.('(prefers-color-scheme: dark)')
  const resolveTone = () => {
    const attr = root.getAttribute('data-theme')
    if (attr === 'dark') return 'dark'
    if (attr === 'light') return 'light'
    // shadcn-svelte switches themes with `.dark` on <html> (e.g. mode-watcher).
    if (root.classList.contains('dark') || root.classList.contains('light')) {
      return root.classList.contains('dark') ? 'dark' : 'light'
    }
    if (host.closest('.dark')) return 'dark'
    if (host.closest('.light')) return 'light'
    return media?.matches ? 'dark' : 'light'
  }
  const applyTone = () => {
    host.dataset.glassTone = resolveTone()
  }
  host.dataset.glassReady = ''
  applyTone()
  lightOf.set(host, () => {})
  const observer = new MutationObserver(applyTone)
  observer.observe(root, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] })
  media?.addEventListener?.('change', applyTone)
  return () => {
    observer.disconnect()
    media?.removeEventListener?.('change', applyTone)
    if (prevReady === undefined) delete host.dataset.glassReady
    else host.dataset.glassReady = prevReady
    if (prevTone === undefined) delete host.dataset.glassTone
    else host.dataset.glassTone = prevTone
    lightOf.delete(host)
  }
})
</script>

<span bind:this={layerEl} aria-hidden="true" class="lg-layer" data-material={material} style={layerStyle}></span>
