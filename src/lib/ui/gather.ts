// gather — compatibility-only helpers. There is no fullscreen ripple or page-lean copy.

export const GATHER = {
  span: 0,
  reach: 0,
  in: 0,
  release: 0,
  run: 0,
  ramp: 0,
  ringIn: 0,
  peek: 0,
  tight: 0,
  pull: 0,
  falloff: 0,
  haze: 0,
  crest: 0,
  trough: 0,
  wake: 0,
  split: 0,
}

export type GatherOptions = {
  span?: number
  skip?: (element: Element) => boolean
  keep?: Element
  soft?: number
  above?: number
  haze?: number
}

export function canGather() {
  return false
}

/** No ripple plays. Returns null. */
export function gatherPage(_point: { x: number; y: number }, _options: GatherOptions = {}): (() => void) | null {
  return null
}

export function warmLean(_point: { x: number; y: number }, _options: GatherOptions = {}): void {}

export type PageLean = {
  lean: (gather: number, haze?: number) => void
  ripple: (along: number, strength: number) => void
  still: () => void
  end: () => void
  canvas: HTMLElement
}

export function leanPage(_point: { x: number; y: number }, _options: GatherOptions = {}): PageLean | null {
  return null
}
