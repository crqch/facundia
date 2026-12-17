<script lang="ts">
  import { Button } from '../../lib/index'
  import { registryAddCommand } from '../registry'

  let { item = 'facundia-all' }: { item?: string } = $props()

  let copied = $state(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const command = $derived(registryAddCommand(item))

  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
    } catch {
      return
    }
    copied = true
    clearTimeout(timer)
    timer = setTimeout(() => (copied = false), 1400)
  }
</script>

<div class="install">
  <div class="install-bar">
    <span class="install-kind"><span aria-hidden="true" class="kind-dot"></span>shadcn-svelte CLI</span>
    <span class="install-item">r/{item}.json</span>
    <Button size="sm" class="copy" onclick={copy} aria-label="Copy install command">
      <span aria-hidden="true" class="icon-swap">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" class="copy-icon" data-shown={!copied}>
          <path d="M9 9h11v11H9Z" />
          <path d="M15 9V4H4v11h5" />
        </svg>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" class="copy-icon" data-shown={copied}>
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </span>
    </Button>
    <span role="status" class="sr-only">{copied ? 'Copied' : ''}</span>
  </div>
  <div class="install-cmd">
    <span aria-hidden="true" class="prompt">$</span>
    <code>{command}</code>
  </div>
  <p class="install-note">
    Installs into <code class="inline-code">$lib/components/ui/facundia</code> through your
    <code class="inline-code">ui</code> alias. Requires a project initialized with
    <code class="inline-code">shadcn-svelte init</code>.
  </p>
</div>

<style>
  .install {
    overflow: hidden;
    border-radius: 16px;
    border: 1px solid var(--border);
    background: var(--surface);
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 16px 40px -32px rgb(19 32 58 / 0.35);
  }

  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .install {
      -webkit-backdrop-filter: blur(18px) saturate(1.4);
      backdrop-filter: blur(18px) saturate(1.4);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    .install {
      background: var(--surface-solid);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }

  :global([data-ui-lite]) .install {
    background: var(--surface-solid);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }

  .install-bar {
    display: flex;
    height: 2.65rem;
    align-items: center;
    gap: 0.5rem;
    border-bottom: 1px solid var(--border);
    padding: 0 0.4rem 0 0.95rem;
    background: color-mix(in srgb, var(--surface-strong) 36%, transparent);
  }

  .install-kind {
    display: inline-flex;
    align-items: center;
    gap: 0.42rem;
    font-family: var(--font-sans);
    font-size: 0.74rem;
    font-weight: 500;
    color: var(--foreground);
  }

  .kind-dot {
    width: 0.4rem;
    height: 0.4rem;
    border-radius: 50%;
    background: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }

  .install-item {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: var(--font-mono);
    font-size: 0.65rem;
    color: var(--faint);
  }

  :global(.lg-btn.copy) {
    width: 1.85rem;
    height: 1.85rem;
    margin-left: auto;
    padding: 0;
  }

  .copy-icon {
    width: 0.86rem;
    height: 0.86rem;
  }

  .install-cmd {
    display: flex;
    align-items: baseline;
    gap: 0.65rem;
    padding: 0.85rem 1rem;
  }

  .prompt {
    user-select: none;
    font-family: var(--font-mono);
    font-size: 0.78rem;
    color: var(--accent);
  }

  .install-cmd code {
    min-width: 0;
    flex: 1;
    overflow-wrap: anywhere;
    font-family: var(--font-mono);
    font-size: 0.78rem;
    line-height: 1.6;
    white-space: pre-wrap;
    color: var(--foreground);
  }

  .install-note {
    margin: 0;
    border-top: 1px solid var(--border);
    padding: 0.68rem 1rem;
    font-size: 0.76rem;
    line-height: 1.58;
    color: var(--muted-foreground);
  }

  .inline-code {
    border: 1px solid var(--border);
    border-radius: 5px;
    background: var(--muted);
    padding: 0.04rem 0.32rem;
    font-family: var(--font-mono);
    font-size: 0.88em;
    color: var(--foreground);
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
