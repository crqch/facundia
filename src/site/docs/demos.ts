import type { Component } from 'svelte'

/**
 * Live demos and their exact source: the code under a preview IS the demo file.
 * Demo components are loaded lazily (one small chunk per demo) so the landing page and
 * docs tiles only pay for what is actually shown. Raw source text is tiny and eager.
 */
const loaders = import.meta.glob<{ default: Component }>('./demos/*.svelte')
const sources = import.meta.glob<string>('./demos/*.svelte', { eager: true, query: '?raw', import: 'default' })

const id = (path: string) => path.slice('./demos/'.length, -'.svelte'.length)

const sourceMap: Record<string, string> = Object.fromEntries(
  Object.keys(sources).map((path) => [id(path), (sources[path] ?? '').trim()]),
)

export type Demo = { Component: Component; source: string }

const cache = new Map<string, Promise<Demo>>()

/** Load a demo's component chunk (cached). Returns undefined for an unknown id. */
export function loadDemo(demoId: string): Promise<Demo> | undefined {
  const key = `./demos/${demoId}.svelte`
  const loader = loaders[key]
  if (!loader) return undefined
  let pending = cache.get(demoId)
  if (!pending) {
    pending = loader().then((mod) => ({ Component: mod.default, source: sourceMap[demoId] ?? '' }))
    cache.set(demoId, pending)
  }
  return pending
}

/** Exact demo source text for the Code tab. */
export function demoSource(demoId: string): string {
  return sourceMap[demoId] ?? ''
}

export function demoById(demoId: string): Promise<Demo> | undefined {
  return loadDemo(demoId)
}
