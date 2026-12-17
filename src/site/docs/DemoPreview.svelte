<script lang="ts">
  import type { Component } from 'svelte'
  import { Tabs } from '../../lib/index'
  import CodeBlock from './CodeBlock.svelte'
  import { demoSource, loadDemo } from './demos'
  import { rewriteFacundiaImports } from './facundia-imports'

  let {
    id,
    title,
    class: className = '',
  }: {
    id: string
    title?: string
    class?: string
  } = $props()

  let loaded = $state<Component | undefined>(undefined)
  const source = $derived(rewriteFacundiaImports(demoSource(id)))
  let tab = $state<'preview' | 'code'>('preview')
  const viewTabs = [
    { value: 'preview', label: 'Preview' },
    { value: 'code', label: 'Code' },
  ] as const
  let lastId = $state('')
  $effect(() => {
    if (id !== lastId) {
      lastId = id
      tab = 'preview'
    }
  })

  // Load the demo's component chunk on demand; it is tiny and cached after the first visit.
  $effect(() => {
    const demoId = id
    let cancelled = false
    loaded = undefined
    const pending = loadDemo(demoId)
    if (!pending) return
    void pending.then((demo) => {
      if (!cancelled) loaded = demo.Component
    })
    return () => {
      cancelled = true
    }
  })
</script>

<div class="preview {className}">
  <div class="preview-bar">
    <Tabs
      class="preview-tabs"
      aria-label={title ?? 'Example'}
      size="sm"
      value={tab}
      options={viewTabs}
      onValueChange={(value) => (tab = value)}
    />
    <span class="preview-file">{id}.svelte</span>
  </div>

  <!-- The preview stays mounted so the glass keeps its state when you peek at the code. -->
  <div
    role="tabpanel"
    id={`panel-preview-${id}`}
    aria-label={`${title ?? id} preview`}
    class="preview-panel"
    hidden={tab !== 'preview'}
  >
    <div class="stage luminous">
      {#if loaded}
        {@const Demo = loaded}
        <Demo />
      {:else if source}
        <p class="missing" aria-hidden="true">Loading preview…</p>
      {:else}
        <p class="missing">Missing demo: {id}</p>
      {/if}
    </div>
  </div>

  <div
    role="tabpanel"
    id={`panel-code-${id}`}
    aria-label={`${title ?? id} code`}
    class="preview-panel"
    hidden={tab !== 'code'}
  >
    {#if source}
      <CodeBlock code={source} bare />
    {:else}
      <p class="missing">Missing demo: {id}</p>
    {/if}
  </div>
</div>

<style>
  .preview {
    overflow: hidden;
    border-radius: 22px;
    border: 1px solid var(--glass-edge);
    background: var(--surface);
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 0 0 1px var(--glass-outline),
      var(--shadow-soft);
  }

  @media (prefers-reduced-transparency: reduce) {
    .preview {
      background: var(--surface-solid);
    }
  }

  :global([data-ui-lite]) .preview {
    background: var(--surface-solid);
  }

  /* No backdrop-filter here: it would become the containing block for fixed-position popups. */
  /* A popup opened from the stage draws past the preview's edge. */
  .preview:has(:global([data-glass-popup][data-open])) {
    overflow: visible;
  }

  .preview-bar {
    display: flex;
    min-height: 3.2rem;
    align-items: center;
    gap: 0.75rem;
    border-bottom: 1px solid var(--border);
    padding: 0.5rem 0.8rem 0.5rem 0.85rem;
    background: color-mix(in srgb, var(--surface-strong) 42%, transparent);
  }

  .preview-bar :global(.preview-tabs) {
    flex-shrink: 0;
  }

  .preview-file {
    min-width: 0;
    margin-left: auto;
    overflow: hidden;
    padding-right: 0.1rem;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: var(--font-mono);
    font-size: 0.63rem;
    letter-spacing: 0.02em;
    color: var(--faint);
  }

  @media (max-width: 520px) {
    .preview-file {
      display: none;
    }
  }

  .preview-panel[hidden] {
    display: none;
  }

  .preview :global(.code-block[data-bare='true']) {
    background: var(--code);
  }

  .stage {
    position: relative;
    display: flex;
    min-height: 22rem;
    align-items: center;
    justify-content: center;
    padding: 2.5rem 1.25rem;
  }

  @media (min-width: 640px) {
    .stage {
      padding: 3rem 2rem;
    }
  }

  .missing {
    font-family: var(--font-mono);
    font-size: var(--text-caption);
    color: var(--muted-foreground);
  }
</style>
