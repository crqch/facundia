<script lang="ts">
  import { anchor, neighbours, tocOf, type Block, type DocPage } from './content'
  import { docsPath, handleLink } from '../router.svelte'
  import { Button } from '../../lib/index'
  import CodeBlock from './CodeBlock.svelte'
  import ComponentGrid from './ComponentGrid.svelte'
  import DemoPreview from './DemoPreview.svelte'
  import DocsJump from './DocsJump.svelte'
  import Icon from './Icon.svelte'
  import Inline from './Inline.svelte'
  import InstallCommand from './InstallCommand.svelte'
  import PropsTable from './PropsTable.svelte'
  import { registryAddCommand } from '../registry'

  let { page }: { page: DocPage } = $props()

  const prev = $derived(neighbours(page.slug).prev)
  const next = $derived(neighbours(page.slug).next)
  const toc = $derived(tocOf(page))

  const sourceFile = $derived.by(() => {
    if (page.group !== 'components') return null
    const map: Record<string, string> = {
      button: 'Button.svelte',
      'action-button': 'ActionButton.svelte',
      tabs: 'Tabs.svelte',
      badge: 'Badge.svelte',
      'slide-to-confirm': 'SlideToConfirm.svelte',
      card: 'Card.svelte',
      'range-slider': 'controls/RangeSlider.svelte',
      switch: 'controls/Switch.svelte',
      checkbox: 'controls/Checkbox.svelte',
      select: 'Select.svelte',
      'button-group': 'ButtonGroup.svelte',
      'dropdown-menu': 'DropdownMenu.svelte',
      popover: 'Popover.svelte',
      menu: 'Menu.svelte',
      search: 'Search.svelte',
      input: 'Input.svelte',
      dialog: 'Dialog.svelte',
      accordion: 'Accordion.svelte',
      toast: 'Toaster.svelte',
      'date-reel': 'DateReel.svelte',
      carousel: 'Carousel.svelte',
    }
    const file = map[page.slug]
    return file ? `https://github.com/crqch/facundia/blob/main/src/lib/ui/${file}` : null
  })

  // ── Copy page ──────────────────────────────────────────────────────────────
  let copied = $state(false)
  let copyTimer: ReturnType<typeof setTimeout> | undefined

  function pageText(doc: DocPage): string {
    const out: string[] = [`# ${doc.title}`, '', doc.description, '']
    for (const block of doc.blocks) {
      switch (block.type) {
        case 'p':
          out.push(strip(block.text), '')
          break
        case 'h':
          out.push(`## ${block.text}`, '')
          break
        case 'list':
          for (const item of block.items) out.push(`- ${strip(item)}`)
          out.push('')
          break
        case 'note':
          out.push(`> ${strip(block.text)}`, '')
          break
        case 'warning':
          out.push('> [!WARNING]', `> ${strip(block.text)}`, '')
          break
        case 'code':
          out.push('```svelte', block.code, '```', '')
          break
        case 'install':
          out.push('```bash', registryAddCommand(page.slug === 'installation' ? 'facundia-all' : page.slug), '```', '')
          break
        case 'props':
          out.push('| Prop | Type | Default |', '| --- | --- | --- |')
          for (const row of block.rows) out.push(`| ${row.name} | ${row.type} | ${row.default ?? 'None'} |`)
          out.push('')
          break
        case 'when':
          out.push('Use it for:', ...block.use.map((item) => `- ${strip(item)}`), '', 'Not for:', ...block.avoid.map((item) => `- ${strip(item)}`), '')
          break
        case 'demo':
          out.push(`Demo: ${block.id}`, '')
          break
      }
    }
    return out.join('\n')
  }

  const strip = (text: string) => text.replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1')

  async function copyPage() {
    try {
      await navigator.clipboard.writeText(pageText(page))
    } catch {
      return
    }
    copied = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => (copied = false), 1400)
  }

  // ── On this page ───────────────────────────────────────────────────────────
  let active = $state<string | null>(null)

  $effect(() => {
    const items = toc
    if (!items.length) return
    const elements = items.map((item) => document.getElementById(item.id)).filter((el): el is HTMLElement => !!el)
    if (!elements.length) return
    active = elements[0].id
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (hit) active = hit.target.id
      },
      { rootMargin: '-96px 0px -60% 0px' },
    )
    for (const el of elements) observer.observe(el)
    return () => observer.disconnect()
  })
</script>

{#snippet blockView(block: Block)}
  {#if block.type === 'p'}
    <p class="doc-p"><Inline text={block.text} /></p>
  {:else if block.type === 'h'}
    <h2 id={anchor(block.text)} class="doc-h2">{block.text}</h2>
  {:else if block.type === 'list'}
    <ul class="doc-list">
      {#each block.items as item}<li><Inline text={item} /></li>{/each}
    </ul>
  {:else if block.type === 'note'}
    <aside class="doc-note">
      <span class="note-tag">Note</span>
      <p><Inline text={block.text} /></p>
    </aside>
  {:else if block.type === 'warning'}
    <aside class="doc-note doc-warning">
      <span class="note-tag">Heads up</span>
      <p><Inline text={block.text} /></p>
    </aside>
  {:else if block.type === 'demo'}
    <figure class="doc-figure">
      {#if block.title}<figcaption>{block.title}</figcaption>{/if}
      <DemoPreview id={block.id} title={block.title} />
    </figure>
  {:else if block.type === 'code'}
    <CodeBlock code={block.code} title={block.title} />
  {:else if block.type === 'install'}
    <h2 id="installation" class="doc-h2">{block.title ?? 'Installation'}</h2>
    <InstallCommand item={page.slug === 'installation' ? 'facundia-all' : page.slug} />
  {:else if block.type === 'props'}
    <PropsTable rows={block.rows} />
  {:else if block.type === 'when'}
    <div class="when-grid">
      <div class="when-col">
        <p class="when-title"><span aria-hidden="true" class="when-mark yes"></span>Use it for</p>
        <ul>
          {#each block.use as item}<li><span><Inline text={item} /></span></li>{/each}
        </ul>
      </div>
      <div class="when-col">
        <p class="when-title"><span aria-hidden="true" class="when-mark no"></span>Not for</p>
        <ul>
          {#each block.avoid as item}<li><span><Inline text={item} /></span></li>{/each}
        </ul>
      </div>
    </div>
  {:else if block.type === 'index'}
    <ComponentGrid />
  {/if}
{/snippet}

{#snippet copyPageIcon()}
  <span aria-hidden="true" class="icon-swap">
    <span data-shown={!copied}><Icon name="copy" size={13} /></span>
    <span data-shown={copied}><Icon name="check" size={13} /></span>
  </span>
{/snippet}

{#snippet sourceIcon()}
  <Icon name="github" size={13} />
{/snippet}

<main class="docs-main">
  <div class="docs-layout">
    <article class="docs-article">
      <DocsJump slug={page.slug} />

      <header class="docs-head">
        <div class="head-top">
          <p class="crumb">Docs <span aria-hidden="true">/</span> {page.group === 'start' ? 'Guide' : 'Components'}</p>
          <div class="head-nav">
            {#if prev}
              <Button
                size="sm"
                class="nav-sq"
                href={docsPath(prev.slug)}
                aria-label={`Previous: ${prev.title}`}
                title={prev.title}
                onclick={(event) => handleLink(event, docsPath(prev.slug))}
              >
                <Icon name="arrow-left" size={15} />
              </Button>
            {/if}
            {#if next}
              <Button
                size="sm"
                class="nav-sq"
                href={docsPath(next.slug)}
                aria-label={`Next: ${next.title}`}
                title={next.title}
                onclick={(event) => handleLink(event, docsPath(next.slug))}
              >
                <Icon name="arrow-right" size={15} />
              </Button>
            {/if}
          </div>
        </div>
        <h1>{page.title}</h1>
        <p class="head-desc">{page.description}</p>
        <div class="head-actions">
          <Button
            size="sm"
            class="head-action"
            icon={copyPageIcon}
            iconPosition="start"
            onclick={copyPage}
          >
            {copied ? 'Copied' : 'Copy page'}
          </Button>
          <span role="status" class="sr-only">{copied ? 'Copied' : ''}</span>
          {#if sourceFile}
            <Button
              size="sm"
              class="head-action"
              icon={sourceIcon}
              iconPosition="start"
              href={sourceFile}
              target="_blank"
              rel="noreferrer"
            >
              Source
            </Button>
          {/if}
        </div>
      </header>

      {#if page.hero}
        <DemoPreview id={page.hero} title={page.title} />
      {/if}

      <div class="blocks">
        {#each page.blocks as block}
          {@render blockView(block)}
        {/each}
      </div>

      <nav class="pager" aria-label="Previous and next page">
        {#if prev}
          <a class="pager-link press" href={docsPath(prev.slug)} onclick={(event) => handleLink(event, docsPath(prev.slug))}>
            <span class="pager-label"><Icon name="arrow-left" size={12} /> Previous</span>
            <span class="pager-title">{prev.title}</span>
          </a>
        {:else}
          <span></span>
        {/if}
        {#if next}
          <a class="pager-link pager-next press" href={docsPath(next.slug)} onclick={(event) => handleLink(event, docsPath(next.slug))}>
            <span class="pager-label">Next <Icon name="arrow-right" size={12} /></span>
            <span class="pager-title">{next.title}</span>
          </a>
        {/if}
      </nav>
    </article>

    <aside class="docs-toc" aria-label="On this page">
      {#if toc.length >= 2}
        <div class="toc-card">
          <p class="toc-title">On this page</p>
          <ul>
            {#each toc as item}
              <li>
                <a
                  href={`#${item.id}`}
                  aria-current={active === item.id ? 'location' : undefined}
                  class:active={active === item.id}
                >
                  {item.label}
                </a>
              </li>
            {/each}
          </ul>
          <a class="back-top" href="#content" onclick={(event) => {
            event.preventDefault()
            const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
            window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
          }}>
            <Icon name="arrow-up" size={12} />
            Back to top
          </a>
        </div>
      {/if}
    </aside>
  </div>
</main>

<style>
  .docs-main {
    min-width: 0;
  }

  .docs-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    min-width: 0;
  }

  @media (min-width: 1280px) {
    .docs-layout {
      grid-template-columns: minmax(0, 1fr) 11rem;
      column-gap: 2rem;
    }
  }

  .docs-article {
    display: flex;
    width: 100%;
    max-width: 49rem;
    min-width: 0;
    flex-direction: column;
    gap: 1.15rem;
    padding-block: 1.9rem 4.5rem;
  }

  @media (min-width: 768px) {
    .docs-article {
      padding-block: 2.9rem 5.5rem;
    }
  }

  @media (min-width: 1280px) {
    .docs-article {
      margin-inline: 0 auto;
    }
  }

  /* ── Article header ── */
  .docs-head {
    display: flex;
    flex-direction: column;
    gap: 0.62rem;
    padding-bottom: 0.55rem;
  }

  .head-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.2rem;
  }

  .crumb {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    margin: 0;
    font-size: 0.72rem;
    font-weight: 500;
    color: var(--faint);
  }

  .crumb span {
    color: var(--border-strong);
  }

  .head-nav {
    display: flex;
    gap: 0.4rem;
  }

  :global(.lg-btn.nav-sq) {
    width: 2.15rem;
    height: 2.15rem;
    padding: 0;
  }

  h1 {
    margin: 0;
    font-family: var(--font-sans);
    font-weight: 600;
    font-size: clamp(2.45rem, 5vw, 3.75rem);
    line-height: 1.02;
    letter-spacing: -0.04em;
    color: var(--foreground);
    text-wrap: balance;
  }

  .head-desc {
    margin: 0.28rem 0 0;
    max-width: 58ch;
    font-size: clamp(0.99rem, 1.35vw, 1.08rem);
    line-height: 1.62;
    color: var(--ink-soft);
    text-wrap: pretty;
  }

  .head-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.55rem;
  }

  :global(.lg-btn.head-action) {
    height: 2.05rem;
    gap: 0.4rem;
    padding: 0 0.8rem;
    font-family: var(--font-sans);
    font-size: 0.76rem;
    font-weight: 500;
  }

  /* ── Prose blocks ── */
  .blocks {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-top: 1.15rem;
  }

  .doc-p {
    margin: 0;
    max-width: 67ch;
    font-size: 0.95rem;
    line-height: 1.72;
    color: var(--ink-soft);
  }

  .docs-article :global(code:not(.prop-name):not(.code-pre code)) {
    font-family: var(--font-mono);
    font-size: 0.84em;
  }

  .doc-h2 {
    margin: 2.2rem 0 0.15rem;
    font-family: var(--font-sans);
    font-weight: 600;
    font-size: clamp(1.42rem, 2.4vw, 1.68rem);
    line-height: 1.15;
    letter-spacing: -0.03em;
    color: var(--foreground);
  }

  .doc-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .doc-list li {
    position: relative;
    padding-left: 1.15rem;
    max-width: 65ch;
    font-size: 0.93rem;
    line-height: 1.7;
    color: var(--ink-soft);
  }

  .doc-list li::before {
    content: '';
    position: absolute;
    top: 0.68em;
    left: 0.2rem;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--accent);
  }

  .doc-note {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0.3rem 0.9rem;
    margin: 0.2rem 0;
    border: 1px solid var(--border);
    border-radius: 15px;
    background: var(--surface);
    padding: 0.85rem 1rem;
    box-shadow: inset 0 1px 0 var(--glass-highlight);
  }

  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .doc-note {
      -webkit-backdrop-filter: blur(16px) saturate(1.4);
      backdrop-filter: blur(16px) saturate(1.4);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    .doc-note {
      background: var(--surface-solid);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }

  :global([data-ui-lite]) .doc-note {
    background: var(--surface-solid);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }

  .note-tag {
    padding-top: 0.18rem;
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--accent);
    white-space: nowrap;
  }

  .doc-note p {
    margin: 0;
    font-size: 0.88rem;
    line-height: 1.62;
    color: var(--ink-soft);
  }

  .doc-warning .note-tag {
    color: var(--danger-ink);
  }

  .doc-figure {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin: 0.35rem 0 0.15rem;
  }

  .doc-figure figcaption {
    padding-left: 0.2rem;
    font-size: 0.78rem;
    font-weight: 500;
    color: var(--muted-foreground);
  }

  .when-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.85rem;
    margin: 0.25rem 0;
  }

  @media (min-width: 640px) {
    .when-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .when-col {
    border: 1px solid var(--border);
    border-radius: 17px;
    background: var(--surface);
    padding: 1rem 1.1rem 1.05rem;
    box-shadow: inset 0 1px 0 var(--glass-highlight);
  }

  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .when-col {
      -webkit-backdrop-filter: blur(16px) saturate(1.4);
      backdrop-filter: blur(16px) saturate(1.4);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    .when-col {
      background: var(--surface-solid);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }

  :global([data-ui-lite]) .when-col {
    background: var(--surface-solid);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }

  .when-title {
    display: flex;
    align-items: center;
    gap: 0.48rem;
    margin: 0 0 0.65rem;
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--foreground);
  }

  .when-col ul {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .when-col li {
    position: relative;
    padding-left: 0.95rem;
    font-size: 0.89rem;
    line-height: 1.6;
    color: var(--ink-soft);
  }

  .when-mark {
    width: 6px;
    height: 6px;
    flex-shrink: 0;
    border-radius: 50%;
  }

  .when-mark.yes {
    background: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }

  .when-mark.no {
    border: 1.5px solid var(--faint);
    background: transparent;
  }

  .when-col li::before {
    content: '';
    position: absolute;
    top: 0.68em;
    left: 0.12rem;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--border-strong);
  }

  /* ── Pager ── */
  .pager {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.85rem;
    margin-top: 2.8rem;
  }

  .pager-link {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 0.24rem;
    border: 1px solid var(--border);
    border-radius: 17px;
    background: var(--surface);
    padding: 0.88rem 1rem 0.95rem;
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 14px 32px -26px rgb(19 32 58 / 0.35);
    transition:
      border-color 150ms ease,
      background-color 150ms ease,
      translate 180ms var(--ease-out);
  }

  .pager-link:hover {
    border-color: var(--border-strong);
    background: var(--surface-strong);
    translate: 0 -1px;
  }

  .pager-next {
    align-items: flex-end;
    text-align: right;
  }

  .pager-label {
    display: inline-flex;
    align-items: center;
    gap: 0.32rem;
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--faint);
  }

  .pager-title {
    font-size: 0.98rem;
    font-weight: 500;
    line-height: 1.25;
    letter-spacing: -0.015em;
    color: var(--foreground);
    transition: color 130ms ease;
  }

  .pager-link:hover .pager-title {
    color: var(--accent);
  }

  /* ── TOC ── */
  .docs-toc {
    display: none;
  }

  @media (min-width: 1280px) {
    .docs-toc {
      display: block;
    }
  }

  .toc-card {
    position: sticky;
    top: 6.05rem;
    padding-top: 3.2rem;
  }

  .toc-title {
    margin: 0 0 0.65rem;
    padding-left: 0.55rem;
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--faint);
  }

  .toc-card ul {
    display: flex;
    flex-direction: column;
    gap: 0.05rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .toc-card li a {
    position: relative;
    display: block;
    border-radius: 8px;
    padding: 0.3rem 0.5rem 0.3rem 0.95rem;
    font-size: 0.8rem;
    line-height: 1.45;
    color: var(--muted-foreground);
    transition:
      color 130ms ease,
      background-color 130ms ease;
  }

  .toc-card li a::before {
    content: '';
    position: absolute;
    top: 0.74em;
    left: 0.38rem;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: transparent;
    transition: background-color 130ms ease;
  }

  .toc-card li a:hover {
    color: var(--foreground);
  }

  .toc-card li a.active {
    background: color-mix(in srgb, var(--surface-solid) 42%, transparent);
    color: var(--foreground);
    font-weight: 500;
  }

  .toc-card li a.active::before {
    background: var(--accent);
  }

  .back-top {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    margin-top: 1.1rem;
    margin-left: 0.5rem;
    font-size: 0.73rem;
    font-weight: 500;
    color: var(--muted-foreground);
    transition: color 130ms ease;
  }

  .back-top:hover {
    color: var(--foreground);
  }

  @media (prefers-reduced-motion: reduce) {
    .pager-link,
    .pager-title {
      transition-duration: 1ms;
    }
    .pager-link:hover {
      translate: 0 0;
    }
  }
</style>
