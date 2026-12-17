/** Runtime registry helpers: the docs site serves the generated shadcn-svelte registry at /r. */

export function registryOrigin(): string {
  return typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'
}

export function registryItemUrl(item: string): string {
  return `${registryOrigin()}/r/${item}.json`
}

export function registryAddCommand(item = 'facundia-all'): string {
  return `npx shadcn-svelte@latest add ${registryItemUrl(item)}`
}
