/**
 * A very small client-side router for the demo site.
 *
 * `/` is the landing page, `/docs` is the docs index (the introduction page, whose grid
 * shows every component), and `/docs/<slug>` is one docs page. The site is a static SPA, so
 * `public/_redirects` sends every path to index.html on hosts that read it.
 */

export type Route =
  | { kind: 'home' }
  | { kind: 'docs'; slug: string }
  | { kind: 'not-found' }

const DOCS_PREFIX = '/docs'

export function parseRoute(pathname: string): Route {
  const path = (pathname || '/').replace(/\/+$/, '') || '/'
  if (path === '/') return { kind: 'home' }
  if (path === DOCS_PREFIX) return { kind: 'docs', slug: 'introduction' }
  if (path.startsWith(`${DOCS_PREFIX}/`)) {
    const slug = path.slice(DOCS_PREFIX.length + 1)
    if (!slug.includes('/')) return { kind: 'docs', slug }
  }
  return { kind: 'not-found' }
}

export const docsPath = (slug: string) => (slug === 'introduction' ? DOCS_PREFIX : `${DOCS_PREFIX}/${slug}`)

class RouterStore {
  pathname = $state(typeof window === 'undefined' ? '/' : window.location.pathname)
  hash = $state(typeof window === 'undefined' ? '' : window.location.hash)
  route = $derived(parseRoute(this.pathname))

  /** Push (or replace) a path, then scroll to the top or to the requested heading. */
  navigate(to: string, options: { replace?: boolean; keepScroll?: boolean } = {}) {
    if (typeof window === 'undefined') return
    const url = new URL(to, window.location.origin)
    const same = url.pathname === window.location.pathname && url.hash === window.location.hash
    if (!same) {
      if (options.replace) window.history.replaceState(null, '', url.pathname + url.search + url.hash)
      else window.history.pushState(null, '', url.pathname + url.search + url.hash)
    }
    this.pathname = url.pathname
    this.hash = url.hash
    if (options.keepScroll) return
    if (url.hash) {
      const id = decodeURIComponent(url.hash.slice(1))
      let attempts = 0
      // The docs page loads lazily, so retry briefly until the anchor exists.
      const scrollToHash = () => {
        const el = document.getElementById(id)
        if (el) {
          el.scrollIntoView({ block: 'start' })
          return
        }
        if (attempts++ < 90) requestAnimationFrame(scrollToHash)
        else window.scrollTo({ top: 0 })
      }
      requestAnimationFrame(scrollToHash)
      return
    }
    if (same) return
    window.scrollTo({ top: 0 })
  }

  /** Called by the popstate listener in App. */
  sync() {
    if (typeof window === 'undefined') return
    this.pathname = window.location.pathname
    this.hash = window.location.hash
  }
}

export const router = new RouterStore()

/** For anchors inside docs content: navigate in the SPA, but let modified clicks alone. */
export function handleLink(event: MouseEvent, to: string) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  router.navigate(to)
}
