<script lang="ts">
  import { onMount, type Component } from 'svelte'
  import type { DocPage } from './content'
  import { loadDemo } from './demos'
  import Icon from './Icon.svelte'
  import { docsPath, handleLink } from '../router.svelte'

  let {
    page,
    wide = false,
  }: {
    page: DocPage
    wide?: boolean
  } = $props()

  let loaded = $state<Component | undefined>(undefined)
  let shown = $state(false)
  let stageEl: HTMLDivElement | undefined = $state()

  $effect(() => {
    const hero = page.hero
    if (!shown || !hero) return
    let cancelled = false
    const pending = loadDemo(hero)
    if (!pending) return
    void pending.then((demo) => {
      if (!cancelled) loaded = demo.Component
    })
    return () => {
      cancelled = true
    }
  })

  onMount(() => {
    if (!stageEl) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          shown = true
          observer.disconnect()
        }
      },
      { rootMargin: '60% 0px' },
    )
    observer.observe(stageEl)
    return () => observer.disconnect()
  })
</script>

<article class="tile" class:wide>
  <div class="tile-stage luminous" class:wide-stage={wide} bind:this={stageEl} data-slug={page.slug}>
    {#if shown && loaded}
      {@const Demo = loaded}
      <Demo />
    {/if}
  </div>

  <a
    class="tile-link"
    href={docsPath(page.slug)}
    aria-label={`Open: ${page.title}`}
    onclick={(event) => handleLink(event, docsPath(page.slug))}
  >
    <span class="tile-copy">
      <span class="tile-title">{page.title}</span>
      {#if page.signature}<span class="tile-sig">{page.signature}</span>{/if}
    </span>
    <span aria-hidden="true" class="tile-go"><Icon name="arrow-right" size={15} /></span>
  </a>
</article>

<style>
  .tile {
    position: relative;
    display: flex;
    min-width: 0;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid var(--glass-edge);
    border-radius: 22px;
    background: var(--surface);
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 0 0 1px var(--glass-outline),
      0 14px 36px -28px rgb(19 32 58 / 0.34);
    transition:
      border-color 180ms ease,
      box-shadow 220ms var(--ease-out);
  }

  @media (prefers-reduced-transparency: reduce) {
    .tile {
      background: var(--surface-solid);
    }
  }

  :global([data-ui-lite]) .tile {
    background: var(--surface-solid);
  }

  /* No backdrop-filter, containment or transform here: popups inside a tile position against the viewport. */
  .tile:hover {
    border-color: color-mix(in srgb, var(--accent) 30%, var(--glass-edge));
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 0 0 1px var(--glass-outline),
      0 26px 50px -30px rgb(19 32 58 / 0.44);
  }

  :global([data-theme='dark']) .tile:hover {
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 0 0 1px var(--glass-outline),
      0 28px 52px -30px rgb(0 0 0 / 0.75);
  }

  /* An open select, menu or popover draws past the tile's edges and above neighbour tiles. */
  .tile:has(:global([data-glass-popup][data-open])) {
    z-index: 40;
    overflow: visible;
  }

  @media (min-width: 640px) {
    .tile.wide {
      grid-column: span 2;
    }
  }

  .tile-stage {
    position: relative;
    z-index: 1;
    display: flex;
    min-height: 16rem;
    flex: 1;
    align-items: center;
    justify-content: center;
    padding: 2.2rem 1.25rem 1.4rem;
  }

  @media (min-width: 640px) {
    .tile-stage {
      min-height: 18rem;
      padding: 2.7rem 1.5rem 1.5rem;
    }
  }

  .tile-stage.wide-stage {
    min-height: 18.5rem;
  }

  /* A couple of demos are drawn for a page, not a 300 px tile: show them a little smaller. */
  .tile-stage[data-slug='search'] > :global(*) {
    zoom: 0.82;
  }

  .tile-stage[data-slug='date-reel'] > :global(*) {
    zoom: 0.86;
  }

  .tile-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    border-top: 1px solid var(--border);
    padding: 0.9rem 0.95rem 0.95rem 1.05rem;
    background: color-mix(in srgb, var(--surface-strong) 32%, transparent);
  }

  .tile-copy {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 0.2rem;
  }

  .tile-title {
    font-size: 0.98rem;
    font-weight: 600;
    line-height: 1.25;
    letter-spacing: -0.015em;
    color: var(--foreground);
    transition: color 140ms ease;
  }

  .tile:hover .tile-title {
    color: var(--accent);
  }

  .tile-sig {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.77rem;
    line-height: 1.45;
    color: var(--muted-foreground);
  }

  .tile-go {
    display: inline-grid;
    width: 1.95rem;
    height: 1.95rem;
    flex-shrink: 0;
    place-items: center;
    border: 1px solid var(--border);
    border-radius: 50%;
    background: var(--surface-2);
    color: var(--muted-foreground);
    transition:
      background-color 150ms ease,
      color 150ms ease,
      border-color 150ms ease,
      translate 180ms var(--ease-out);
  }

  .tile:hover .tile-go {
    border-color: transparent;
    background: var(--accent);
    color: var(--accent-ink);
    translate: 2px 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .tile,
    .tile-go {
      transition-duration: 1ms;
    }
    .tile:hover .tile-go {
      translate: 0 0;
    }
  }
</style>
