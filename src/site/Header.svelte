<script lang="ts">
  import { onMount } from 'svelte'
  import { Button } from '../lib/index'
  import BrandMark from './BrandMark.svelte'
  import { COMPONENT_PAGES } from './docs/content'
  import Icon from './docs/Icon.svelte'
  import { siteTheme, turnTheme } from './theme.svelte'

  const REPO_URL = 'https://github.com/crqch/facundia'

  let { pathname, onNavigate }: { pathname: string; onNavigate: (to: string) => void } = $props()

  let menuOpen = $state(false)

  const isComponentPage = $derived(COMPONENT_PAGES.some((page) => pathname === `/docs/${page.slug}`))
  const section = $derived.by(() => {
    if (pathname === '/docs/installation') return 'install'
    if (isComponentPage) return 'components'
    if (pathname.startsWith('/docs')) return 'docs'
    return null
  })

  const links = [
    { id: 'components', label: 'Components', to: '/docs#components' },
    { id: 'docs', label: 'Docs', to: '/docs' },
    { id: 'install', label: 'Install', to: '/docs/installation' },
  ] as const

  function go(to: string) {
    menuOpen = false
    onNavigate(to)
  }

  onMount(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') menuOpen = false
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
</script>

<svelte:window onclick={() => menuOpen && (menuOpen = false)} />

<header class="site-header">
  <div class="site-shell header-shell">
    <div class="header-bar glass">
      <button type="button" class="brand press" onclick={() => go('/')} aria-label="Facundia home">
        <span class="brand-mark" aria-hidden="true">
          <BrandMark />
        </span>
        <span class="brand-name">Facundia</span>
        <span aria-hidden="true" class="brand-ver">v0.1 beta</span>
      </button>

      <nav class="desk-nav" aria-label="Primary">
        {#each links as link}
          <a
            href={link.to}
            class="nav-link"
            aria-current={section === link.id ? 'page' : undefined}
            onclick={(event) => {
              event.preventDefault()
              go(link.to)
            }}
          >
            {link.label}
          </a>
        {/each}
      </nav>

      <div class="header-actions">
        <Button
          size="sm"
          class="icon-btn"
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub repository"
          title="GitHub repository"
        >
          <Icon name="github" size={16} />
        </Button>
        <Button
          size="sm"
          class="icon-btn"
          onclick={() => turnTheme(siteTheme.theme === 'dark' ? 'light' : 'dark')}
          aria-label={siteTheme.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={siteTheme.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {#if siteTheme.theme === 'dark'}
            <Icon name="moon" size={16} />
          {:else}
            <Icon name="sun" size={16} />
          {/if}
        </Button>
        <Button
          size="sm"
          class="menu-btn"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onclick={(event) => {
            event.stopPropagation()
            menuOpen = !menuOpen
          }}
        >
          <span class="menu-inner">
            <Icon name={menuOpen ? 'close' : 'menu'} size={15} />
            <span>{menuOpen ? 'Close' : 'Menu'}</span>
          </span>
        </Button>
      </div>
    </div>

    {#if menuOpen}
      <nav id="mobile-nav" class="mobile-panel glass" aria-label="Primary mobile">
        {#each links as link}
          <a
            href={link.to}
            class="mobile-link press"
            aria-current={section === link.id ? 'page' : undefined}
            onclick={(event) => {
              event.preventDefault()
              go(link.to)
            }}
          >
            <span>{link.label}</span>
            <Icon name="arrow-right" size={16} />
          </a>
        {/each}
        <a class="mobile-meta press" href={REPO_URL} target="_blank" rel="noreferrer">
          <span>GitHub repository</span>
          <Icon name="external" size={13} />
        </a>
      </nav>
    {/if}
  </div>
</header>

<style>
  .site-header {
    position: sticky;
    top: 0;
    z-index: 45;
    padding-top: 0.85rem;
    pointer-events: none;
  }

  /* A soft frosted scrim lets content pass beneath the floating bar without clutter. */
  .site-header::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to bottom,
      color-mix(in srgb, var(--background-top) 94%, transparent) 0%,
      color-mix(in srgb, var(--background-top) 72%, transparent) 58%,
      transparent 100%
    );
    -webkit-backdrop-filter: blur(10px);
    backdrop-filter: blur(10px);
    -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 62%, transparent 100%);
    mask-image: linear-gradient(to bottom, #000 0%, #000 62%, transparent 100%);
    pointer-events: none;
  }

  @media (prefers-reduced-transparency: reduce) {
    .site-header::before {
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }

  :global([data-ui-lite]) .site-header::before {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }

  .header-shell {
    position: relative;
    z-index: 1;
  }

  .header-bar {
    display: flex;
    height: 3.5rem;
    align-items: center;
    gap: 1rem;
    border-radius: 999px;
    padding: 0 0.5rem 0 0.85rem;
    pointer-events: auto;
    animation: bar-in 420ms var(--ease-out) both;
  }

  @keyframes bar-in {
    from {
      opacity: 0;
      translate: 0 -8px;
    }
  }

  .brand {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: 0.55rem;
    border: 0;
    background: none;
    padding: 0;
    color: var(--foreground);
    cursor: pointer;
  }

  .brand-mark {
    display: inline-flex;
    width: 1.65rem;
    height: 1.65rem;
    flex-shrink: 0;
  }

  .brand-name {
    font-family: var(--font-sans);
    font-size: 1.2rem;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.03em;
    white-space: nowrap;
  }

  .brand-ver {
    margin-left: 0.05rem;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: var(--surface-2);
    padding: 0.15rem 0.38rem;
    font-family: var(--font-mono);
    font-size: 0.56rem;
    line-height: 1.1;
    color: var(--faint);
  }

  .desk-nav {
    display: none;
    align-items: center;
    gap: 0.12rem;
    margin-inline: auto;
  }

  .nav-link {
    border-radius: 999px;
    padding: 0.46rem 0.88rem;
    font-size: 0.84rem;
    font-weight: 500;
    line-height: 1;
    color: var(--muted-foreground);
    transition:
      color 140ms ease,
      background-color 140ms ease,
      box-shadow 140ms ease;
  }

  .nav-link:hover {
    color: var(--foreground);
    background: color-mix(in srgb, var(--surface-solid) 42%, transparent);
  }

  .nav-link[aria-current='page'] {
    color: var(--foreground);
    background: var(--surface-strong);
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 0 0 1px var(--border),
      0 6px 14px -10px rgb(19 32 58 / 0.35);
  }

  :global([data-theme='dark']) .nav-link[aria-current='page'] {
    background: var(--pill-active);
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 0 0 1px var(--border);
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin-left: auto;
  }


  :global(.lg-btn.icon-btn),
  :global(.lg-btn.menu-btn) {
    height: 2.35rem;
    font-family: var(--font-sans);
    font-weight: 500;
  }

  :global(.lg-btn.icon-btn) {
    width: 2.35rem;
    padding: 0;
  }

  :global(.lg-btn.menu-btn) {
    gap: 0;
    padding: 0 0.8rem;
    font-size: 0.76rem;
  }

  .menu-inner {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }

  .mobile-panel {
    position: absolute;
    top: calc(100% + 0.5rem);
    right: clamp(1.1rem, 4vw, 2.75rem);
    left: clamp(1.1rem, 4vw, 2.75rem);
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    border-radius: 22px;
    padding: 0.55rem;
    pointer-events: auto;
    animation: menu-in 180ms var(--ease-out) both;
  }

  @keyframes menu-in {
    from {
      opacity: 0;
      translate: 0 -6px;
    }
  }

  .mobile-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-radius: 14px;
    padding: 0.85rem 0.9rem;
    font-size: 1rem;
    font-weight: 500;
    color: var(--foreground);
    transition:
      background-color 140ms ease,
      color 140ms ease;
  }

  .mobile-link:hover {
    background: color-mix(in srgb, var(--surface-solid) 48%, transparent);
  }

  .mobile-link[aria-current='page'] {
    color: var(--accent);
    background: color-mix(in srgb, var(--surface-solid) 56%, transparent);
  }

  .mobile-link :global(svg) {
    color: var(--faint);
  }

  .mobile-link[aria-current='page'] :global(svg) {
    color: var(--accent);
  }

  .mobile-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 0.35rem;
    border-top: 1px solid var(--border);
    padding: 0.8rem 0.9rem 0.4rem;
    font-size: 0.78rem;
    color: var(--muted-foreground);
  }

  @media (min-width: 780px) {
    .desk-nav {
      display: flex;
    }
    :global(.lg-btn.menu-btn) {
      display: none;
    }
  }


  @media (max-width: 440px) {
    .brand-ver {
      display: none;
    }
  }

  @media (max-width: 380px) {
    .header-bar {
      gap: 0.5rem;
      padding: 0 0.4rem 0 0.7rem;
    }
    .header-actions {
      gap: 0.3rem;
    }
    :global(.lg-btn.menu-btn) {
      padding: 0 0.62rem;
    }
  }

  @media (max-width: 360px) {
    .brand {
      gap: 0.42rem;
    }
    .brand-name {
      font-size: 1.08rem;
    }
    .header-bar {
      gap: 0.35rem;
      padding: 0 0.35rem 0 0.6rem;
    }
    .header-actions {
      gap: 0.25rem;
    }
    :global(.lg-btn.icon-btn) {
      width: 2.15rem;
      height: 2.15rem;
    }
    :global(.lg-btn.menu-btn) {
      height: 2.15rem;
      padding: 0 0.55rem;
      font-size: 0.72rem;
    }
    .menu-inner {
      gap: 0.25rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .header-bar,
    .mobile-panel {
      animation: none;
    }
    :global(.lg-btn.icon-btn),
    :global(.lg-btn.menu-btn) {
      transition-duration: 1ms;
    }
  }
</style>
