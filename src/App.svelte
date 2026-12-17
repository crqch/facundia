<script lang="ts">
  import { onMount, type Component } from 'svelte'
  import './lib/ui/styles.css'
  import Toaster from './lib/ui/Toaster.svelte'
  import Header from './site/Header.svelte'
  import Footer from './site/Footer.svelte'
  import HomePage from './site/HomePage.svelte'
  import { pageBySlug } from './site/docs/content'
  import { router } from './site/router.svelte'

  const route = $derived(router.route)

  // Docs (sidebar, articles, props tables, syntax highlighting) load on demand so the landing
  // page only ships the hero, the slide control and the toaster.
  let DocsPage = $state<Component<{ slug: string }> | undefined>(undefined)
  $effect(() => {
    if (route.kind !== 'docs' || DocsPage) return
    let cancelled = false
    void import('./site/docs/DocsPage.svelte').then((mod) => {
      if (!cancelled) DocsPage = mod.default
    })
    return () => {
      cancelled = true
    }
  })

  const COMPONENTS = [
    { slug: 'button', name: 'Button' },
    { slug: 'action-button', name: 'Action Button' },
    { slug: 'tabs', name: 'Tabs' },
    { slug: 'badge', name: 'Badge' },
    { slug: 'slide-to-confirm', name: 'Slide to Confirm' },
    { slug: 'card', name: 'Card' },
    { slug: 'range-slider', name: 'Range Slider' },
    { slug: 'switch', name: 'Switch' },
    { slug: 'checkbox', name: 'Checkbox' },
    { slug: 'select', name: 'Select' },
    { slug: 'button-group', name: 'Button Group' },
    { slug: 'dropdown-menu', name: 'Dropdown Menu' },
    { slug: 'popover', name: 'Popover' },
    { slug: 'menu', name: 'Menu' },
    { slug: 'search', name: 'Search' },
    { slug: 'input', name: 'Input' },
    { slug: 'dialog', name: 'Dialog' },
    { slug: 'accordion', name: 'Accordion' },
    { slug: 'toast', name: 'Toast' },
    { slug: 'date-reel', name: 'Date Reel' },
    { slug: 'carousel', name: 'Carousel' },
  ] as const

  $effect(() => {
    if (typeof document === 'undefined') return
    if (route.kind === 'home') document.title = 'Facundia · eloquent Svelte 5 components, fluent motion'
    else if (route.kind === 'docs') {
      const page = pageBySlug(route.slug)
      document.title = page ? `${page.title} · Facundia` : 'Page not found · Facundia'
    } else document.title = 'Page not found · Facundia'
  })

  onMount(() => {
    const onPop = () => router.sync()
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  })

  function navigate(to: string) {
    router.navigate(to)
  }
</script>

<Header pathname={router.pathname} onNavigate={navigate} />

{#if route.kind === 'home'}
  <HomePage components={COMPONENTS} onNavigate={navigate} />
{:else if route.kind === 'docs'}
  {#if DocsPage}
    <DocsPage slug={route.slug} />
  {:else}
    <div class="docs-loading site-shell" aria-hidden="true"></div>
  {/if}
{:else}
  <main class="not-found site-shell">
    <p class="nf-code">404</p>
    <h1>Page not found</h1>
    <p>The page you are looking for does not exist.</p>
    <a href="/" class="nf-back press" onclick={(event) => { event.preventDefault(); navigate('/') }}>Back to home</a>
  </main>
{/if}

<Footer components={COMPONENTS} onNavigate={navigate} />

<Toaster title="Notifications" />

<style>
  .docs-loading {
    min-height: calc(100dvh - 4rem);
  }
  .not-found {
    display: flex;
    min-height: 62vh;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 0.65rem;
    padding-block: 4rem;
  }

  .nf-code {
    margin: 0 0 0.5rem;
    font-family: var(--font-mono);
    font-size: 0.7rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--faint);
  }

  h1 {
    margin: 0;
    font-family: var(--font-sans);
    font-weight: 600;
    font-size: clamp(2.4rem, 6vw, 3.75rem);
    line-height: 1.02;
    letter-spacing: -0.045em;
  }

  .not-found p {
    margin: 0;
    color: var(--muted-foreground);
  }

  .nf-back {
    margin-top: 1rem;
    border: 1px solid color-mix(in srgb, var(--accent) 60%, transparent);
    border-radius: 999px;
    background: var(--accent);
    padding: 0.68rem 1.1rem;
    font-size: 0.84rem;
    font-weight: 500;
    color: var(--accent-ink);
    box-shadow: 0 8px 20px -10px color-mix(in srgb, var(--accent) 70%, transparent);
  }
</style>
