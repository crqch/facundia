<script lang="ts">
  import { Button, Card, Counter, RangeSlider, Switch, Tabs } from '../lib/index'
  import { COMPONENT_PAGES } from './docs/content'
  import Icon from './docs/Icon.svelte'
  import { FEATURED_SLUGS } from './featured'
  import { registryAddCommand } from './registry'

  let {
    components,
    onNavigate,
  }: {
    components: readonly { slug: string; name: string }[]
    onNavigate: (to: string) => void
  } = $props()

  let distanceKey = $state('week')
  let brightness = $state(64)
  let notifications = $state(true)
  let copiedCmd = $state(false)

  const installCmd = registryAddCommand('facundia-all')

  const rangeOptions = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'quarter', label: 'Quarter' },
  ]

  const distances: Record<string, number> = { day: 8.4, week: 52.1, month: 214, quarter: 640 }
  const distancePeriod: Record<string, string> = { day: 'day', week: 'week', month: 'month', quarter: 'quarter' }

  const pageMeta = Object.fromEntries(COMPONENT_PAGES.map((page) => [page.slug, page]))

  const featured = FEATURED_SLUGS.map((slug) => components.find((comp) => comp.slug === slug)).filter(
    (comp): comp is { slug: string; name: string } => !!comp,
  )
  const componentCols = [featured.slice(0, 3), featured.slice(3)]

  const principles = [
    {
      icon: 'navigation' as const,
      title: 'Solid where you act.',
      body: 'Buttons, tabs, fields and switches are tonal fills with a soft gradient rim and a Material-style state layer. Hover and press change colour and depth, never layout.',
    },
    {
      icon: 'layers' as const,
      title: 'Soft where you read.',
      body: 'Cards, dialogs, menus and toasts add a restrained frosted surface over a soft elevation. Reduced transparency, reduced motion and low-power devices all fall back to solid fills cleanly.',
    },
    {
      icon: 'clock' as const,
      title: 'Quick where it moves.',
      body: 'Press feedback, sliding pills, origin-aware popups and drawn checks finish in 120–260 milliseconds on a strong ease-out curve. No springs, no morphing, no page sweeps.',
    },
    {
      icon: 'file' as const,
      title: 'Yours once installed.',
      body: 'The registry copies plain Svelte files and CSS into your project under $lib/components/ui/facundia. Edit them, theme them with CSS variables, or use only the pieces you need.',
    },
  ]

  async function copyInstall() {
    try {
      await navigator.clipboard.writeText(installCmd)
    } catch {
      return
    }
    copiedCmd = true
    window.setTimeout(() => (copiedCmd = false), 1400)
  }

  function go(to: string) {
    onNavigate(to)
  }
</script>

{#snippet arrowIcon()}
  <Icon name="arrow-right" size={15} />
{/snippet}

<main class="home">
  <section class="hero">
    <div class="site-shell hero-grid">
      <div class="hero-copy">
        <h1><span>Eloquent</span><span>components,</span><em>fluent motion.</em></h1>
        <p class="hero-lead">
          A Svelte 5 UI kit that pairs Material's clear structure with Apple-style restraint:
          tonal controls with gradient rims, a few frosted surfaces, and quick CSS motion.
        </p>
        <div class="hero-actions">
          <Button
            size="lg"
            material="tinted"
            class="cta cta-primary"
            href="/docs#components"
            icon={arrowIcon}
            onclick={(event) => {
              event.preventDefault()
              go('/docs#components')
            }}
          >
            Browse components
          </Button>
          <Button
            size="lg"
            class="cta cta-secondary"
            href="/docs/installation"
            onclick={(event) => {
              event.preventDefault()
              go('/docs/installation')
            }}
          >
            Installation
          </Button>
        </div>
        <div class="hero-command glass">
          <span aria-hidden="true" class="cmd-prompt">$</span>
          <code>{installCmd}</code>
          <Button size="sm" class="cmd-copy" onclick={copyInstall} aria-label="Copy install command">
            {copiedCmd ? 'Copied' : 'Copy'}
          </Button>
        </div>
        <p class="hero-meta">
          <span class="meta-group">Svelte 5 · shadcn-svelte registry</span>
          <span class="meta-group">21 components · MIT</span>
        </p>
      </div>

      <div class="hero-stage">
        <div class="hero-scene">
          <div class="scene-pane glass" aria-hidden="true"></div>
          <div class="scene-field">
            <div class="scene-card-wrap">
              <Card class="plate-card">
                <div class="specimen">
                  <div class="specimen-head">
                    <Tabs aria-label="Range" bind:value={distanceKey} options={rangeOptions} />
                  </div>
                  <div class="specimen-metric">
                    <div class="metric-value">
                      <Counter value={distances[distanceKey]} locales="en-US" />
                      <span class="metric-unit">km</span>
                    </div>
                    <p class="metric-caption">Distance this {distancePeriod[distanceKey]}</p>
                  </div>
                  <div class="specimen-controls">
                    <RangeSlider label="Brightness" bind:value={brightness} startIcon="moon" endIcon="sun" />
                    <Switch bind:checked={notifications} label="Notifications" description="Banners and sounds" />
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
        <p class="scene-caption">
          Every piece above is a real Facundia component. Add any of them from the registry.
        </p>
      </div>
    </div>
  </section>


  <section class="catalogue" id="catalogue">
    <div class="site-shell">
      <div class="section-head">
        <h2>A few pieces <em>to start.</em></h2>
        <p>
          A small selection from the kit. Every component has a live demo, a props table and
          copyable source in the docs. Add one from the registry, or the whole set in a single
          command.
        </p>
      </div>

      <div class="cat-panel glass">
        <div class="cat-grid">
          {#each componentCols as col}
            <div class="cat-col">
              {#each col as comp}
                {@const meta = pageMeta[comp.slug]}
                <a
                  class="cat-row"
                  href={`/docs/${comp.slug}`}
                  onclick={(event) => {
                    event.preventDefault()
                    go(`/docs/${comp.slug}`)
                  }}
                >
                  <span class="cat-main">
                    <span class="cat-title">{comp.name}</span>
                    {#if meta?.signature}<span class="cat-sig">{meta.signature}</span>{/if}
                  </span>
                  <span aria-hidden="true" class="cat-arrow"><Icon name="arrow-right" size={14} /></span>
                </a>
              {/each}
            </div>
          {/each}
        </div>
      </div>

      <div class="cat-foot">
        <Button
          href="/docs#components"
          class="cat-foot-link"
          icon={arrowIcon}
          onclick={(event) => {
            event.preventDefault()
            go('/docs#components')
          }}
        >
          Browse all {components.length} components
        </Button>
      </div>
    </div>
  </section>

  <section class="principles">
    <div class="site-shell principles-grid">
      <div class="principles-intro">
        <h2>Two materials,<br /><em>one motion language.</em></h2>
        <p>
          Most of the interface stays quiet. Weight, border and spacing do the structural work;
          frost appears only where something floats above the page.
        </p>
      </div>
      <div class="principles-panel glass">
        {#each principles as principle}
          <article class="principle">
            <span class="principle-icon" aria-hidden="true"><Icon name={principle.icon} size={16} /></span>
            <div>
              <h3>{principle.title}</h3>
              <p>{principle.body}</p>
            </div>
          </article>
        {/each}
      </div>
    </div>
  </section>

  <section class="install">
    <div class="site-shell">
      <div class="install-panel glass">
        <div class="install-copy">
          <h2>Let shadcn-svelte<br /><em>do the install.</em></h2>
          <p>
            No separate UI package to track. The shadcn-svelte CLI copies the components, styles
            and helpers into your project as editable source.
          </p>
          <ol class="install-steps">
            <li class="install-step">
              <span class="step-num" aria-hidden="true">1</span>
              <p>Initialize Svelte 5 and Tailwind v4 with <code>shadcn-svelte init</code>.</p>
            </li>
            <li class="install-step">
              <span class="step-num" aria-hidden="true">2</span>
              <p>Add the bundle, or a single component, from this site's <code>/r/</code> registry.</p>
            </li>
            <li class="install-step">
              <span class="step-num" aria-hidden="true">3</span>
              <p>Import from <code>$lib/components/ui/facundia/&lt;component&gt;</code> and edit freely.</p>
            </li>
          </ol>
          <Button
            href="/docs/installation"
            class="install-link"
            icon={arrowIcon}
            onclick={(event) => {
              event.preventDefault()
              go('/docs/installation')
            }}
          >
            Read the installation guide
          </Button>
        </div>

        <div class="terminal">
          <div class="terminal-head">
            <span class="terminal-app"><span class="terminal-dot" aria-hidden="true"></span>shadcn-svelte CLI</span>
            <Button
              size="sm"
              material="tinted"
              class="terminal-copy"
              style="background: rgb(255 255 255 / 0.08); color: #eaf1ff"
              onclick={copyInstall}
              aria-label="Copy install command"
            >
              {copiedCmd ? 'Copied' : 'Copy'}
            </Button>
          </div>
          <pre class="terminal-code"><span aria-hidden="true" class="terminal-prompt">$</span> <code>{installCmd}</code></pre>
          <p class="terminal-note">
            Run it where the docs are served; the command uses this page's origin so the registry
            URL always resolves. Needs a project initialized with <code>shadcn-svelte init</code>.
          </p>
        </div>
      </div>
    </div>
  </section>
</main>

<style>
  .home {
    overflow: clip;
  }

  /* ── Hero ── */
  .hero {
    padding-block: clamp(2.75rem, 6vw, 5rem) clamp(2.25rem, 4.5vw, 3.75rem);
  }

  .hero-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(2.5rem, 5vw, 4rem);
    align-items: center;
  }

  @media (min-width: 980px) {
    .hero-grid {
      grid-template-columns: minmax(0, 1.04fr) minmax(0, 0.96fr);
      gap: clamp(2rem, 4vw, 3.5rem);
    }
  }

  .hero-copy > * {
    animation: rise-in 520ms var(--ease-out) both;
  }
  .hero-copy > :nth-child(2) { animation-delay: 60ms; }
  .hero-copy > :nth-child(3) { animation-delay: 120ms; }
  .hero-copy > :nth-child(4) { animation-delay: 175ms; }
  .hero-copy > :nth-child(5) { animation-delay: 225ms; }

  @keyframes rise-in {
    from {
      opacity: 0;
      translate: 0 12px;
    }
  }

  h1 {
    margin: 0;
    font-family: var(--font-sans);
    font-weight: 600;
    font-size: clamp(2.6rem, 5.2vw, 4.85rem);
    line-height: 0.95;
    letter-spacing: -0.04em;
    color: var(--foreground);
  }

  h1 span,
  h1 em {
    display: block;
  }

  h1 em {
    font-style: normal;
    font-weight: 600;
    font-size: 1em;
    line-height: inherit;
    letter-spacing: inherit;
    color: var(--accent);
  }

  .hero-lead {
    margin: 1.55rem 0 0;
    max-width: 45ch;
    font-size: clamp(0.98rem, 1.15vw, 1.08rem);
    line-height: 1.65;
    color: var(--ink-soft);
    text-wrap: pretty;
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.7rem;
    margin-top: 1.75rem;
  }

  :global(.lg-btn.cta) {
    font-family: var(--font-sans);
    font-weight: 500;
    letter-spacing: -0.005em;
  }

  :global(.lg-btn.cta-primary) {
    background: var(--accent);
    color: var(--accent-ink);
  }

  :global(.lg-btn.cta-secondary) {
    font-weight: 500;
  }

  .hero-command {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    max-width: 40rem;
    margin-top: 1.65rem;
    border-radius: 16px;
    padding: 0.45rem 0.45rem 0.45rem 0.9rem;
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 0 0 1px var(--glass-outline);
    font-family: var(--font-mono);
    font-size: 0.71rem;
    line-height: 1.55;
    color: var(--foreground);
  }

  .cmd-prompt {
    flex-shrink: 0;
    color: var(--accent);
    font-weight: 500;
  }

  .hero-command code {
    min-width: 0;
    flex: 1;
    overflow-wrap: anywhere;
    font: inherit;
  }

  :global(.lg-btn.cmd-copy) {
    flex-shrink: 0;
    align-self: center;
    height: 1.95rem;
    padding: 0 0.72rem;
    font-family: var(--font-sans);
    font-size: 0.72rem;
    font-weight: 500;
  }

  .hero-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.15rem 0.9rem;
    margin: 0.8rem 0 0;
    font-size: 0.74rem;
    color: var(--faint);
  }

  .meta-group {
    white-space: nowrap;
  }

  /* Live specimen scene */
  .hero-stage {
    display: flex;
    width: 100%;
    max-width: 34rem;
    min-width: 0;
    flex-direction: column;
    gap: 0.9rem;
    margin-inline: auto;
    animation: scene-in 620ms 120ms var(--ease-out) both;
  }

  @media (min-width: 980px) {
    .hero-stage {
      max-width: none;
      margin-inline: 0;
    }
  }

  @keyframes scene-in {
    from {
      opacity: 0;
      translate: 0 16px;
      scale: 0.985;
    }
  }

  .hero-scene {
    position: relative;
    isolation: isolate;
    padding: 0.55rem 0.55rem 0 0;
  }

  .scene-pane {
    position: absolute;
    top: -0.35rem;
    right: -0.15rem;
    bottom: 1.8rem;
    left: 1.7rem;
    z-index: -1;
    border-radius: 34px;
    opacity: 0.72;
    rotate: 2.4deg;
    background: var(--surface-2);
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 0 0 1px var(--glass-outline);
  }

  .scene-field {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    min-height: 29rem;
    place-items: center;
    overflow: hidden;
    border: 1px solid var(--glass-edge);
    border-radius: 32px;
    padding: 2.25rem 1.35rem;
    background-color: var(--surface);
    background-image:
      radial-gradient(44% 46% at 84% 16%, var(--glow-blue), transparent 72%),
      radial-gradient(42% 44% at 14% 80%, var(--glow-violet), transparent 72%),
      radial-gradient(34% 38% at 80% 88%, var(--glow-peach), transparent 74%),
      linear-gradient(180deg, color-mix(in srgb, var(--surface-strong) 48%, transparent), transparent 46%);
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 0 0 1px var(--glass-outline),
      var(--shadow-soft);
  }

  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .scene-field {
      -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(1.55);
      backdrop-filter: blur(var(--glass-blur)) saturate(1.55);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    .scene-field {
      background: var(--surface-solid);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }

  :global([data-ui-lite]) .scene-field {
    background: var(--surface-solid);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }


  .scene-card-wrap {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 20.5rem;
    min-width: 0;
  }

  :global(.plate-card) {
    width: 100%;
    min-width: 0;
    border-radius: 24px;
    padding: 1.15rem;
  }

  .specimen {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
  }

  .specimen-head {
    display: flex;
    justify-content: center;
  }

  .specimen-metric {
    text-align: center;
  }

  .metric-value {
    display: flex;
    align-items: baseline;
    justify-content: center;
    gap: 0.35rem;
    font-family: var(--font-sans);
    font-size: 2.8rem;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.04em;
    color: var(--foreground);
  }

  .metric-unit {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 400;
    letter-spacing: 0;
    color: var(--muted-foreground);
  }

  .metric-caption {
    margin: 0.4rem 0 0;
    font-size: 0.78rem;
    color: var(--muted-foreground);
  }

  .specimen-controls {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .scene-caption {
    margin: 0;
    padding-inline: 0.4rem;
    font-size: 0.76rem;
    line-height: 1.5;
    color: var(--muted-foreground);
    text-align: center;
    text-wrap: pretty;
  }


  /* ── Catalogue ── */
  .catalogue {
    padding-block: clamp(4rem, 8vw, 6.5rem) clamp(3rem, 6vw, 4.5rem);
  }

  .section-head {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem 4rem;
    align-items: end;
    margin-bottom: clamp(1.6rem, 3.5vw, 2.5rem);
  }

  @media (min-width: 860px) {
    .section-head {
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
    }
  }

  h2 {
    margin: 0;
    font-family: var(--font-sans);
    font-weight: 600;
    font-size: clamp(1.95rem, 3.5vw, 2.85rem);
    line-height: 1.03;
    letter-spacing: -0.04em;
    color: var(--foreground);
    text-wrap: balance;
  }

  h2 em {
    font-style: normal;
    font-weight: 600;
    font-size: 1em;
    letter-spacing: inherit;
    color: var(--accent);
  }

  .section-head p {
    margin: 0;
    max-width: 42ch;
    font-size: 0.95rem;
    line-height: 1.65;
    color: var(--muted-foreground);
    text-wrap: pretty;
  }

  .cat-panel {
    border-radius: 26px;
    padding: 0.55rem;
  }

  .cat-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    column-gap: 1.5rem;
  }

  @media (min-width: 820px) {
    .cat-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 2rem;
    }
  }

  .cat-col {
    display: flex;
    min-width: 0;
    flex-direction: column;
  }

  .cat-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    border-radius: 13px;
    padding: 0.74rem 0.8rem;
    transition:
      background-color 140ms ease,
      color 140ms ease;
  }

  .cat-row:hover {
    background: color-mix(in srgb, var(--surface-solid) 54%, transparent);
  }

  .cat-main {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 0.16rem;
  }

  .cat-title {
    font-size: 0.94rem;
    font-weight: 500;
    line-height: 1.25;
    letter-spacing: -0.01em;
    color: var(--foreground);
  }

  .cat-sig {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.77rem;
    line-height: 1.45;
    color: var(--muted-foreground);
  }

  .cat-arrow {
    display: inline-grid;
    width: 1.9rem;
    height: 1.9rem;
    flex-shrink: 0;
    place-items: center;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--muted-foreground);
    transition:
      background-color 150ms ease,
      border-color 150ms ease,
      color 150ms ease,
      translate 180ms var(--ease-out);
  }

  .cat-row:hover .cat-arrow {
    border-color: transparent;
    background: var(--accent);
    color: var(--accent-ink);
    translate: 2px 0;
  }

  .cat-foot {
    margin-top: 1.35rem;
  }

  :global(.lg-btn.cat-foot-link) {
    height: 2.35rem;
    padding: 0 1.05rem;
    font-family: var(--font-sans);
    font-size: 0.82rem;
    font-weight: 500;
  }

  /* ── Principles ── */
  .principles {
    padding-block: clamp(2rem, 4vw, 3rem) clamp(4rem, 8vw, 6.5rem);
  }

  .principles-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2.25rem clamp(2rem, 5vw, 4.5rem);
  }

  @media (min-width: 900px) {
    .principles-grid {
      grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    }
    .principles-intro {
      position: sticky;
      top: 6.5rem;
      align-self: start;
    }
  }

  .principles-intro p {
    margin: 1.3rem 0 0;
    max-width: 34ch;
    font-size: 0.95rem;
    line-height: 1.65;
    color: var(--muted-foreground);
  }

  .principles-panel {
    border-radius: 26px;
    padding: 0.45rem 1.5rem;
  }

  .principle {
    display: grid;
    grid-template-columns: 2.15rem minmax(0, 1fr);
    gap: 1rem;
    align-items: start;
    padding-block: 1.35rem;
  }

  .principle + .principle {
    border-top: 1px solid var(--border);
  }

  .principle-icon {
    display: inline-grid;
    width: 2.15rem;
    height: 2.15rem;
    place-items: center;
    border: 1px solid var(--border);
    border-radius: 11px;
    background: var(--surface-strong);
    color: var(--accent);
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 5px 12px -8px rgb(19 32 58 / 0.28);
  }

  .principle h3 {
    margin: 0.12rem 0 0.32rem;
    font-family: var(--font-sans);
    font-weight: 600;
    font-size: 1rem;
    line-height: 1.25;
    letter-spacing: -0.015em;
    color: var(--foreground);
  }

  .principle p {
    margin: 0;
    max-width: 56ch;
    font-size: 0.88rem;
    line-height: 1.65;
    color: var(--muted-foreground);
  }

  /* ── Install panel ── */
  .install {
    padding-bottom: clamp(2.5rem, 5vw, 3.75rem);
  }

  .install-panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(2rem, 4vw, 3.5rem);
    align-items: center;
    border-radius: 32px;
    padding: clamp(1.5rem, 3.5vw, 3.1rem);
  }

  @media (min-width: 960px) {
    .install-panel {
      grid-template-columns: minmax(0, 0.97fr) minmax(0, 1.03fr);
    }
  }

  .install-copy > p {
    margin: 1.25rem 0 0;
    max-width: 46ch;
    font-size: 0.94rem;
    line-height: 1.65;
    color: var(--ink-soft);
  }

  .install-steps {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
    margin: 1.6rem 0 0;
    padding: 0;
    list-style: none;
  }

  .install-step {
    display: grid;
    grid-template-columns: 1.55rem minmax(0, 1fr);
    gap: 0.7rem;
    align-items: start;
  }

  .step-num {
    display: inline-grid;
    width: 1.5rem;
    height: 1.5rem;
    place-items: center;
    border: 1px solid color-mix(in srgb, var(--accent) 26%, transparent);
    border-radius: 50%;
    background: var(--accent-soft);
    font-family: var(--font-mono);
    font-size: 0.64rem;
    font-weight: 500;
    color: var(--accent);
  }

  .install-step p {
    margin: 0.12rem 0 0;
    font-size: 0.87rem;
    line-height: 1.55;
    color: var(--ink-soft);
  }

  .install-step code {
    border-radius: 5px;
    background: var(--muted);
    padding: 0.07rem 0.32rem;
    font-family: var(--font-mono);
    font-size: 0.82em;
    color: var(--foreground);
  }

  :global(.lg-btn.install-link) {
    height: 2.35rem;
    margin-top: 1.55rem;
    padding: 0 1.05rem;
    font-family: var(--font-sans);
    font-size: 0.82rem;
    font-weight: 500;
  }

  .terminal {
    position: relative;
    overflow: hidden;
    border: 1px solid rgb(255 255 255 / 0.12);
    border-radius: 22px;
    background:
      radial-gradient(120% 120% at 100% 0%, rgb(92 151 255 / 0.24), transparent 55%),
      linear-gradient(180deg, #111a2c, #0a101d);
    color: #eaf1ff;
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.16),
      0 30px 70px -34px rgb(8 15 30 / 0.75);
  }

  .terminal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    border-bottom: 1px solid rgb(255 255 255 / 0.08);
    padding: 0.7rem 0.75rem 0.7rem 1.05rem;
  }

  .terminal-app {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.76rem;
    font-weight: 500;
    color: rgb(234 241 255 / 0.76);
  }

  .terminal-dot {
    width: 0.42rem;
    height: 0.42rem;
    border-radius: 50%;
    background: #6cb3ff;
    box-shadow: 0 0 0 3px rgb(108 179 255 / 0.16);
  }

  :global(.lg-btn.terminal-copy) {
    height: 1.9rem;
    padding: 0 0.72rem;
    font-family: var(--font-sans);
    font-size: 0.7rem;
    font-weight: 500;
  }

  .terminal-code {
    margin: 0;
    padding: 1.25rem 1rem;
    overflow-wrap: anywhere;
    font-family: var(--font-mono);
    font-size: 0.7rem;
    line-height: 1.7;
    white-space: pre-wrap;
    color: #eaf1ff;
  }

  .terminal-code code {
    font: inherit;
  }

  .terminal-prompt {
    user-select: none;
    color: #6cb3ff;
  }

  .terminal-note {
    margin: 0;
    border-top: 1px solid rgb(255 255 255 / 0.08);
    padding: 0.8rem 1.15rem 0.95rem;
    font-size: 0.74rem;
    line-height: 1.55;
    color: rgb(234 241 255 / 0.58);
  }

  .terminal-note code {
    border-radius: 4px;
    background: rgb(255 255 255 / 0.08);
    padding: 0.05rem 0.3rem;
    font-family: var(--font-mono);
    font-size: 0.9em;
    color: #dbe8ff;
  }

  @media (max-width: 560px) {
    .scene-field {
      min-height: 27rem;
      padding: 1.6rem 1rem;
      border-radius: 26px;
    }
    .scene-pane {
      border-radius: 28px;
    }
    .principles-panel {
      padding-inline: 1.1rem;
    }
  }

  @media (max-width: 400px) {
    .scene-field {
      padding-inline: 0.85rem;
    }
    :global(.plate-card) {
      padding: 1rem;
    }
    .specimen-head :global(.lg-tabs) {
      width: 100%;
      gap: 0.1rem;
      padding: 0.2rem;
    }
    .specimen-head :global(.lg-tabs[data-size='md'] .lg-tab) {
      flex: 1;
      height: 1.85rem;
      padding-inline: 0.3rem;
      font-size: 0.72rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-copy > *,
    .hero-stage {
      animation: none;
    }
    .cat-arrow {
      transition: none;
    }
    .cat-row:hover .cat-arrow {
      translate: 0 0;
    }
  }
</style>
