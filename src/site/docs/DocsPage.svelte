<script lang="ts">
  import { pageBySlug } from './content'
  import DocsArticle from './DocsArticle.svelte'
  import DocsSidebar from './DocsSidebar.svelte'
  import { docsPath, handleLink } from '../router.svelte'

  let { slug }: { slug: string } = $props()

  const page = $derived(pageBySlug(slug))
</script>

{#if page}
  <div class="docs-shell">
    <DocsSidebar {slug} />
    <DocsArticle {page} />
  </div>
{:else}
  <div class="not-found site-shell">
    <p class="code">404</p>
    <h1>Page not found</h1>
    <p>The page you are looking for does not exist.</p>
    <a class="back press" href={docsPath('introduction')} onclick={(event) => handleLink(event, docsPath('introduction'))}>
      Back to the docs
    </a>
  </div>
{/if}

<style>
  .docs-shell {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    width: 100%;
    max-width: 1340px;
    min-height: calc(100dvh - 5rem);
    margin-inline: auto;
    padding-inline: clamp(1.1rem, 4vw, 2.75rem);
  }

  @media (min-width: 1024px) {
    .docs-shell {
      grid-template-columns: 13.5rem minmax(0, 1fr);
      column-gap: clamp(1.5rem, 3.2vw, 3rem);
      padding-inline: clamp(1.1rem, 4vw, 2.75rem);
    }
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

  .code {
    margin: 0 0 0.5rem;
    font-family: var(--font-mono);
    font-size: 0.7rem;
    letter-spacing: 0.08em;
    color: var(--faint);
  }

  h1 {
    margin: 0;
    font-family: var(--font-sans);
    font-weight: 600;
    font-size: clamp(2.5rem, 6vw, 4rem);
    line-height: 1.02;
    letter-spacing: -0.045em;
  }

  .not-found p {
    margin: 0;
    color: var(--muted-foreground);
  }

  .back {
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
