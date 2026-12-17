<script lang="ts">
  import BrandMark from './BrandMark.svelte'
  import Icon from './docs/Icon.svelte'
  import { FEATURED_SLUGS } from './featured'

  let {
    components,
    onNavigate,
  }: {
    components: readonly { slug: string; name: string }[]
    onNavigate: (to: string) => void
  } = $props()

  const featured = $derived(
    FEATURED_SLUGS.map((slug) => components.find((comp) => comp.slug === slug)).filter(
      (comp): comp is { slug: string; name: string } => !!comp,
    ),
  )
</script>

<footer class="site-footer">
  <div class="site-shell">
    <div class="foot-panel glass">
      <div class="foot-grid">
        <div class="foot-brand">
          <button type="button" class="brand press" onclick={() => onNavigate('/')} aria-label="Facundia home">
            <span class="brand-mark" aria-hidden="true">
              <BrandMark />
            </span>
            <span class="brand-text">Facundia</span>
          </button>
          <p class="foot-desc">
            Eloquent components, fluent motion. Svelte 5 controls between Material structure and
            Apple-style material, distributed as a shadcn-svelte registry.
          </p>
        </div>

        <div class="foot-col">
          <p class="foot-head">Explore</p>
          <button type="button" class="foot-link" onclick={() => onNavigate('/')}>Home</button>
          <button type="button" class="foot-link" onclick={() => onNavigate('/docs')}>Documentation</button>
          <button type="button" class="foot-link" onclick={() => onNavigate('/docs/installation')}>Installation</button>
          <button type="button" class="foot-link" onclick={() => onNavigate('/docs/ai')}>For AI agents</button>
        </div>

        <div class="foot-col">
          <p class="foot-head">Resources</p>
          <a class="foot-link" href="/llms.txt">llms.txt</a>
          <a class="foot-link" href="/r/index.json">Registry index</a>
          <a class="foot-link foot-ext" href="https://github.com/crqch/facundia" target="_blank" rel="noreferrer">
            GitHub <Icon name="external" size={12} />
          </a>
        </div>

        <div class="foot-col foot-col-comp">
          <p class="foot-head">Components</p>
          <div class="foot-comp-grid">
            {#each featured as comp}
              <button type="button" class="foot-link" onclick={() => onNavigate(`/docs/${comp.slug}`)}>
                {comp.name}
              </button>
            {/each}
            <button type="button" class="foot-link foot-more" onclick={() => onNavigate('/docs#components')}>
              All components
            </button>
          </div>
        </div>
      </div>

      <div class="foot-bottom">
        <p>MIT licensed.</p>
        <p class="foot-meta">v0.1 beta · Svelte 5 · shadcn-svelte registry</p>
      </div>
    </div>
  </div>
</footer>

<style>
  .site-footer {
    padding-block: 0.75rem 2.25rem;
  }

  .foot-panel {
    border-radius: 30px;
    padding: clamp(1.5rem, 3.5vw, 2.35rem);
  }

  .foot-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2rem;
    padding-bottom: 2.1rem;
  }

  @media (min-width: 720px) {
    .foot-grid {
      grid-template-columns: minmax(0, 1.1fr) 0.55fr 0.65fr;
      gap: 2rem;
    }
    .foot-col-comp {
      grid-column: 1 / -1;
      padding-top: 0.25rem;
    }
  }

  @media (min-width: 1024px) {
    .foot-grid {
      grid-template-columns: minmax(0, 1.15fr) 0.52fr 0.62fr minmax(0, 1.35fr);
    }
    .foot-col-comp {
      grid-column: auto;
      padding-top: 0;
    }
  }

  .brand {
    display: inline-flex;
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
    width: 1.6rem;
    height: 1.6rem;
  }

  .brand-text {
    font-family: var(--font-sans);
    font-size: 1.15rem;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.03em;
  }

  .foot-desc {
    margin: 1rem 0 0;
    max-width: 36ch;
    font-size: 0.85rem;
    line-height: 1.65;
    color: var(--muted-foreground);
  }

  .foot-col {
    display: flex;
    min-width: 0;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.12rem;
  }

  .foot-head {
    margin: 0 0 0.65rem;
    font-size: 0.66rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--faint);
  }

  .foot-link {
    border: 0;
    background: none;
    padding: 0.22rem 0;
    font: inherit;
    font-size: 0.84rem;
    line-height: 1.4;
    text-align: left;
    color: var(--muted-foreground);
    cursor: pointer;
    transition: color 130ms ease;
  }

  .foot-link:hover {
    color: var(--foreground);
  }

  .foot-ext {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
  }

  .foot-ext :global(svg) {
    color: var(--faint);
  }

  .foot-more {
    color: var(--accent);
  }

  .foot-more:hover {
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .foot-comp-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.1rem 1.25rem;
    width: 100%;
  }

  @media (min-width: 640px) and (max-width: 1023px) {
    .foot-comp-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  .foot-bottom {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1.5rem;
    border-top: 1px solid var(--border);
    padding-top: 1.1rem;
    font-size: 0.75rem;
    color: var(--faint);
  }

  .foot-bottom p {
    margin: 0;
  }

  .foot-meta {
    font-family: var(--font-mono);
    font-size: 0.64rem;
    letter-spacing: 0.02em;
  }
</style>
