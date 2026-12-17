<script lang="ts">
  import { Button } from '../../lib/index'
  import { highlight, langOf, type CodeLang } from './highlight'

  let {
    code,
    title,
    bare = false,
    class: className = '',
    lang,
  }: {
    code: string
    title?: string
    /** Drop the frame, for use inside another box. */
    bare?: boolean
    class?: string
    lang?: CodeLang
  } = $props()

  const resolvedLang = $derived(lang ?? langOf(title))
  const tokens = $derived(highlight(code, resolvedLang))

  let copied = $state(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      return
    }
    copied = true
    clearTimeout(timer)
    timer = setTimeout(() => (copied = false), 1400)
  }
</script>

<div class="code-block {className}" class:bare data-bare={bare}>
  {#if title}
    <div class="code-head">
      <span class="code-title">{title}</span>
      <Button size="sm" class="code-copy" onclick={copy} aria-label="Copy code" title="Copy">
        <span aria-hidden="true" class="icon-swap">
          <svg class="code-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" data-shown={!copied}>
            <path d="M9 9h11v11H9Z" />
            <path d="M15 9V4H4v11h5" />
          </svg>
          <svg class="code-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" data-shown={copied}>
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </span>
        <span role="status" class="sr-only">{copied ? 'Copied' : ''}</span>
      </Button>
    </div>
  {:else}
    <Button size="sm" class="code-copy code-copy-float" onclick={copy} aria-label="Copy code" title="Copy">
      <span aria-hidden="true" class="icon-swap">
        <svg class="code-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" data-shown={!copied}>
          <path d="M9 9h11v11H9Z" />
          <path d="M15 9V4H4v11h5" />
        </svg>
        <svg class="code-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" data-shown={copied}>
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </span>
      <span role="status" class="sr-only">{copied ? 'Copied' : ''}</span>
    </Button>
  {/if}
  <pre class="code-pre"><code>{#each tokens as token}<span class={token.kind ? `tok-${token.kind}` : undefined}>{token.text}</span>{/each}</code></pre>
</div>

<style>
  .code-block {
    position: relative;
    overflow: hidden;
    border-radius: 16px;
    border: 1px solid var(--border);
    background: var(--code);
    box-shadow: inset 0 1px 0 var(--glass-highlight);
  }

  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .code-block:not([data-bare='true']) {
      -webkit-backdrop-filter: blur(18px) saturate(1.4);
      backdrop-filter: blur(18px) saturate(1.4);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    .code-block:not([data-bare='true']) {
      background: var(--surface-solid);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }

  :global([data-ui-lite]) .code-block:not([data-bare='true']) {
    background: var(--surface-solid);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }

  .code-block[data-bare='true'] {
    border: 0;
    border-radius: 0;
    box-shadow: none;
  }

  .code-head {
    display: flex;
    min-height: 2.6rem;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    border-bottom: 1px solid var(--border);
    padding: 0 0.45rem 0 1rem;
    background: color-mix(in srgb, var(--surface-strong) 36%, transparent);
  }

  .code-title {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: var(--font-mono);
    font-size: 0.67rem;
    letter-spacing: 0.02em;
    color: var(--muted-foreground);
  }

  :global(.lg-btn.code-copy) {
    width: 1.85rem;
    height: 1.85rem;
    padding: 0;
  }

  :global(.lg-btn.code-copy-float) {
    position: absolute;
    top: 0.55rem;
    right: 0.55rem;
    z-index: 1;
  }

  .code-icon {
    width: 0.86rem;
    height: 0.86rem;
  }

  .code-pre {
    margin: 0;
    max-height: 32rem;
    overflow: auto;
    padding: 1rem 1.1rem;
    font-family: var(--font-mono);
    font-size: 0.77rem;
    line-height: 1.72;
    color: var(--foreground);
    tab-size: 2;
  }

  .code-pre code {
    font: inherit;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
</style>
