// Tiny runtime helpers kept for API compatibility: damped spring maths (used by the date
// reel), tempo state, a shared on-demand frame loop and a CSS colour resolver. No rendering
// takes place here.

export type Rgb = [number, number, number]
export type Rgba = [number, number, number, number]

/** Damped spring. `omega` = speed (rad/s), `zeta` = damping ratio (< 1 bounces). Returns true while moving. */
export type Spring = { x: number; v: number }

export function stepSpring(s: Spring, target: number, { omega, zeta }: { omega: number; zeta: number }, dt: number) {
  const d = s.x - target
  if (zeta > 0.9995) {
    const b = s.v + omega * d
    const e = Math.exp(-omega * dt)
    s.x = target + (d + b * dt) * e
    s.v = (s.v - omega * b * dt) * e
  } else {
    const wd = omega * Math.sqrt(1 - zeta * zeta)
    const b = (s.v + zeta * omega * d) / wd
    const e = Math.exp(-zeta * omega * dt)
    const cos = Math.cos(wd * dt)
    const sin = Math.sin(wd * dt)
    const x = (d * cos + b * sin) * e
    s.x = target + x
    s.v = e * wd * (b * cos - d * sin) - zeta * omega * x
  }
  const scale = Math.max(1, Math.abs(target))
  const settled = Math.abs(s.x - target) < 5e-4 * scale && Math.abs(s.v) < 0.005 * scale
  if (settled) {
    s.x = target
    s.v = 0
  }
  return !settled
}

/** A rubber band: a short pull follows almost one to one, a long one nears `limit` and never reaches it. */
export function rubberBand(offset: number, limit: number, resistance = 0.55) {
  if (!(limit > 0)) return 0
  return Math.sign(offset) * limit * (1 - 1 / ((Math.abs(offset) * resistance) / limit + 1))
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
export const rgbCss = (c: Rgb) => `rgb(${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)})`

const isVisibleColor = (c: string) => !!c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c) && !/\/\s*0\)$/.test(c)

/** The colour an element sits on: the first ancestor with a painted background. */
export function surfaceColorOf(el: Element | null): string {
  if (typeof window === 'undefined') return 'white'
  for (let a = el; a; a = a.parentElement) {
    const c = getComputedStyle(a).backgroundColor
    if (isVisibleColor(c)) return c
  }
  return getComputedStyle(document.documentElement).colorScheme.includes('dark') ? 'black' : 'white'
}

/** The lens is designed 120 units tall; kept for API compatibility. */
export const DESIGN_HEIGHT = 120

// ── Look constants kept for API compatibility (CSS does the rendering now) ──────────────────────

export const GLOW = {
  amount: 3.55,
  stack: 3,
  select: 0.45,
  selectReach: 1.6,
  selectSpread: 1.2,
  selectLeave: 0.5,
  reach: 1.65,
  spread: 3,
  hold: 0.2,
  riseSpeed: 60,
  fadeSpeed: 5.5,
  spreadSpeed: 5,
  cover: 0.9,
  coverUntil: 0.1,
  coverFadeSpeed: 10,
  halo: 0.35,
}
export const MIRROR = {
  line: 1,
  band: 0.7,
  depth: 0.58,
  fall: 1,
  soft: 1,
  gain: 1.8,
  dim: 0.65,
  under: 0.08,
  underFull: 0.24,
  reach: 0.55,
  reachMin: 24,
  reachMax: 96,
  near: 0.25,
  mid: 0.35,
  far: 0.4,
  bounce: 0.6,
  tint: 1,
  fade: 600,
}
export const GLOW_SMALL: typeof GLOW = { ...GLOW, reach: 0.7, spread: 0.7, riseSpeed: 24, coverUntil: 0.5 }
export const GLOW_BRIEF = { hold: 0.05, riseSpeed: 90, fadeSpeed: 11, spreadSpeed: 10 }
export const MORPH_GLOW: typeof GLOW = { ...GLOW, stack: 3.5, hold: 0.5 }
export const MORPH_GLOW_SMALL: typeof GLOW_SMALL = { ...GLOW_SMALL, stack: MORPH_GLOW.stack, hold: MORPH_GLOW.hold }
export const LIGHT = {
  on: true,
  strength: 0.3,
  strengthDark: 0.16,
  press: 1,
  size: 0.9,
  sizeMin: 36,
  sizeMax: 180,
  rise: 0.24,
  riseBounce: 0.2,
  fade: 0.42,
}
export const SPRINGS = {
  press: { omega: 16, zeta: 0.6 },
  hoverX: { omega: 17, zeta: 0.42 },
  hoverY: { omega: 12, zeta: 0.34 },
  dropletOut: { omega: 5, zeta: 0.72 },
  dropletIn: { omega: 13, zeta: 0.7 },
  budBody: { omega: 9, zeta: 0.6 },
  budOut: { omega: 10.8, zeta: 0.75 },
  budIn: { omega: 31.46, zeta: 1 },
  slide: { omega: 14, zeta: 0.75 },
  drag: { omega: 40, zeta: 0.999 },
} as const
export const PULL = {
  on: true,
  smallUntil: 72,
  smallReach: 4,
  smallReachPerPx: 0.15,
  reach: 3,
  reachPerPx: 0.04,
  reachMax: 10,
  resistance: 0.55,
  follow: 0.18,
  followPerPx: 5e-4,
  release: 0.5,
  releaseBounce: 0.42,
  stretch: 0.5,
  stretchPerSpeed: 7e-5,
  stretchPerDrift: 5e-5,
  smallStretchMax: 0.2,
  stretchMax: 0.12,
  driftIn: 12,
  driftOut: 10,
}
export const COHESION = {
  on: false,
  reach: 1.2,
  reachMin: 2,
  reachMax: 6,
  light: 0.07,
  lightFade: 1,
}
export function cohesionSoftness(height: number) {
  if (!COHESION.on) return 0
  return Math.min(Math.max(COHESION.reach * height, COHESION.reachMin), Math.max(COHESION.reachMin, COHESION.reachMax))
}
export const BUD = {
  wait: 0.117,
  lead: 0.05,
  stagger: 0.02,
  from: 0.5,
  seed: 0.35,
  grown: 0.55,
  grownStep: 0.05,
  overshoot: 0.06,
  softness: 0.26,
}
export const HANDED_ON = new WeakSet<Event>()

// ── Tempo ───────────────────────────────────────────────────────────────────────────────────────

export type Tempo = 'default' | 'quick'
export const QUICK = {
  stretch: { open: 2.12, close: 1.12 },
  morph: { open: 3.4, close: 2.08 },
  menu: { open: 0.4, close: 0.27 },
}
let tempoNow: Tempo = 'default'
const tempoListeners = new Set<() => void>()

export const getTempo = () => tempoNow
export function setTempo(tempo: Tempo) {
  tempoNow = tempo
  if (typeof document !== 'undefined') {
    if (tempo === 'quick') document.documentElement.dataset.getTempo = 'quick'
    else delete document.documentElement.dataset.getTempo
  }
  tempoListeners.forEach((l) => l())
}
export function onTempo(listener: () => void) {
  tempoListeners.add(listener)
  return () => void tempoListeners.delete(listener)
}
export const tempoOf = (own?: Tempo) => own ?? tempoNow
export const TEMPO_CSS = `[data-glass-tempo=quick]{--glass-swap-time:.18s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.18s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}
[data-glass-tempo=default]{--glass-swap-time:.26s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.28s;--glass-letter-ease:ease-out}`

// ── Shared, on-demand frame loop (no drawing, only motion callbacks) ────────────────────────────

type Driver = (dt: number) => boolean

const drivers = new Set<Driver>()
let raf = 0
let last = 0

function tick(now: number) {
  raf = 0
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60
  last = now
  let again = false
  for (const step of [...drivers]) {
    let moving = false
    try {
      moving = step(dt)
    } catch {
      moving = false
    }
    if (moving) again = true
    else drivers.delete(step)
  }
  if (again && drivers.size) {
    raf = requestAnimationFrame(tick)
  } else {
    last = 0
  }
}

function schedule() {
  if (typeof window === 'undefined' || raf || !drivers.size) return
  raf = requestAnimationFrame(tick)
}

function drive(step: Driver) {
  drivers.add(step)
  schedule()
  return () => void drivers.delete(step)
}

// ── Colour helpers ──────────────────────────────────────────────────────────────────────────────

const colorCache = new Map<string, Rgba>()
let probe: HTMLSpanElement | null = null

/** Any CSS colour (oklch, var(), color-mix…) → 0..1 RGBA. Uses computed style only. */
export function resolveColor(css: string): Rgba {
  const key = css.trim()
  const hit = colorCache.get(key)
  if (hit) return hit
  if (typeof document === 'undefined') return [1, 1, 1, 1]
  if (!probe) {
    probe = document.createElement('span')
    probe.setAttribute('aria-hidden', 'true')
    probe.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;pointer-events:none;visibility:hidden'
    document.body.appendChild(probe)
  }
  probe.style.color = ''
  probe.style.color = key || 'transparent'
  const out = getComputedStyle(probe).color
  let rgba: Rgba = [1, 1, 1, 1]
  const m = out.match(/rgba?\(([^)]+)\)/i)
  if (m) {
    const parts = m[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean).map(Number)
    rgba = [(parts[0] ?? 255) / 255, (parts[1] ?? 255) / 255, (parts[2] ?? 255) / 255, Number.isFinite(parts[3]) ? parts[3] : 1]
  } else if (out && out !== 'transparent') {
    // color(srgb r g b / a) or color(display-p3 …)
    const c = out.match(/color\([^)]*?([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\)/i)
    if (c) {
      const a = c[4]?.endsWith('%') ? parseFloat(c[4]) / 100 : Number(c[4] ?? 1)
      rgba = [Number(c[1]), Number(c[2]), Number(c[3]), Number.isFinite(a) ? a : 1]
    }
  }
  if (colorCache.size > 256) colorCache.clear()
  colorCache.set(key, rgba)
  return rgba
}

// ── Minimal engine facade ────────────────────────────────────────────────────────────────────────
// Components still call `engine.drive(...)` for their own spring motion. Everything visual is CSS.

export type Engine = {
  wake: () => void
  drive: (step: Driver) => () => void
  light: (view: unknown) => void
  lit: (view: unknown) => boolean
  resolveColor: (css: string) => Rgba
  add: (view: unknown) => void
  remove: (view: unknown) => void
}

let engine: Engine | null | undefined

/**
 * Lite mode: mark the document so frosted surfaces fall back to solid fills on very small
 * devices or data-saver connections. Safe to call more than once; runs automatically on import.
 */
export function detectLiteMode(): void {
  if (typeof document === 'undefined') return
  try {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
    const low =
      (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) ||
      (nav.deviceMemory && nav.deviceMemory <= 2) ||
      !!nav.connection?.saveData
    if (low) document.documentElement.dataset.uiLite = ''
  } catch {
    // ignore
  }
}

if (typeof window !== 'undefined') detectLiteMode()

export function getEngine(): Engine | null {
  if (typeof window === 'undefined') return null
  if (engine === undefined) {
    engine = {
      add: () => {},
      remove: () => {},
      wake: schedule,
      drive,
      light: () => {},
      lit: () => false,
      resolveColor,
    }
  }
  return engine
}

/** True when the browser asks for less motion. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}
