<script lang="ts">
  import { COMPONENT_PAGES, START_PAGES } from './content'
  import Icon from './Icon.svelte'
  import { docsPath, handleLink } from '../router.svelte'

  let { slug }: { slug: string } = $props()

  const resources = [
    { label: 'Registry index', href: '/r/index.json', external: false },
    { label: 'llms.txt', href: '/llms.txt', external: false },
    { label: 'GitHub', href: 'https://github.com/crqch/facundia', external: true },
  ]
</script>

<aside class="docs-sidebar" aria-label="Docs">
  <div class="sidebar-panel glass">
    <nav class="sidebar-scroll" aria-label="Documentation">
      <div class="group">
        <p class="group-title">Guide</p>
        {#each START_PAGES as page}
          <a
            href={docsPath(page.slug)}
            class="row"
            class:active={slug === page.slug}
            aria-current={slug === page.slug ? 'page' : undefined}
            onclick={(event) => handleLink(event, docsPath(page.slug))}
          >
            <span aria-hidden="true" class="mark"></span>
            <span class="row-label">{page.title}</span>
          </a>
        {/each}
      </div>

      <div class="group">
        <p class="group-title">Components</p>
        {#each COMPONENT_PAGES as page}
          <a
            href={docsPath(page.slug)}
            class="row"
            class:active={slug === page.slug}
            aria-current={slug === page.slug ? 'page' : undefined}
            onclick={(event) => handleLink(event, docsPath(page.slug))}
          >
            <span aria-hidden="true" class="mark"></span>
            <span class="row-label">{page.title}</span>
          </a>
        {/each}
      </div>

      <div class="group">
        <p class="group-title">More</p>
        {#each resources as item}
          {#if item.external}
            <a href={item.href} target="_blank" rel="noreferrer" class="row">
              <span aria-hidden="true" class="mark"></span>
              <span class="row-label">{item.label}</span>
              <Icon name="external" size={12} class="ext-ico" />
            </a>
          {:else}
            <a href={item.href} class="row">
              <span aria-hidden="true" class="mark"></span>
              <span class="row-label">{item.label}</span>
            </a>
          {/if}
        {/each}
      </div>
    </nav>

    <p class="side-note"><span aria-hidden="true" class="side-dot"></span>MIT · v0.1 beta · Svelte 5</p>
  </div>
</aside>

<style>
  .docs-sidebar {
    display: none;
  }

  @media (min-width: 1024px) {
    .docs-sidebar {
      position: sticky;
      top: 5.35rem;
      display: flex;
      height: calc(100dvh - 6.1rem);
      align-self: start;
      padding-block: 0.25rem 1.5rem;
    }
  }

  .sidebar-panel {
    display: flex;
    width: 100%;
    min-height: 0;
    flex-direction: column;
    border-radius: 22px;
    padding: 0.85rem 0.55rem 0.7rem;
  }

  .sidebar-scroll {
    display: flex;
    min-height: 0;
    flex: 1;
    flex-direction: column;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding-inline: 0.15rem;
    padding-bottom: 1.2rem;
    -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 1.4rem), transparent 100%);
    mask-image: linear-gradient(to bottom, #000 calc(100% - 1.4rem), transparent 100%);
  }

  .group {
    display: flex;
    flex-direction: column;
    gap: 0.08rem;
    margin-bottom: 1.15rem;
  }

  .group-title {
    margin: 0;
    padding: 0 0.6rem 0.45rem;
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--faint);
  }

  .row {
    display: flex;
    height: 1.88rem;
    align-items: center;
    gap: 0.5rem;
    border-radius: 999px;
    padding: 0 0.65rem;
    font-size: 0.8125rem;
    color: var(--muted-foreground);
    transition:
      color 140ms ease,
      background-color 140ms ease,
      box-shadow 140ms ease;
  }

  .mark {
    width: 5px;
    height: 5px;
    flex-shrink: 0;
    border-radius: 50%;
    background: transparent;
    transition:
      background-color 140ms ease,
      box-shadow 140ms ease;
  }

  .row:hover {
    background: color-mix(in srgb, var(--surface-solid) 42%, transparent);
    color: var(--foreground);
  }

  .row.active {
    background: var(--surface-strong);
    color: var(--foreground);
    font-weight: 500;
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 0 0 1px var(--border),
      0 6px 14px -10px rgb(19 32 58 / 0.3);
  }

  :global([data-theme='dark']) .row.active {
    background: var(--pill-active);
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 0 0 1px var(--border);
  }

  .row.active .mark {
    background: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }

  .row-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .row :global(.ext-ico) {
    margin-left: auto;
    flex-shrink: 0;
    color: var(--faint);
  }

  .side-note {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    margin: 0;
    border-top: 1px solid var(--border);
    padding: 0.72rem 0.65rem 0.08rem;
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.02em;
    color: var(--faint);
  }

  .side-dot {
    width: 0.36rem;
    height: 0.36rem;
    border-radius: 50%;
    background: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }
</style>
