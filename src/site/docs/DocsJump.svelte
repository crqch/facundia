<script lang="ts">
  import { tick, untrack } from 'svelte'
  import { COMPONENT_PAGES, START_PAGES } from './content'
  import Icon from './Icon.svelte'
  import { docsPath, router } from '../router.svelte'

  let { slug }: { slug: string } = $props()

  const uid = $props.id()
  const panelId = `docs-jump-${uid}`
  const labelId = `${panelId}-label`
  const valueId = `${panelId}-value`

  const sections = [
    {
      label: 'Get started',
      items: START_PAGES.map((page, i) => ({ slug: page.slug, title: page.title, index: i })),
    },
    {
      label: 'Components',
      items: COMPONENT_PAGES.map((page, i) => ({
        slug: page.slug,
        title: page.title,
        index: START_PAGES.length + i,
      })),
    },
  ]
  const pages = sections.flatMap((section) => section.items)
  const current = $derived(pages.find((page) => page.slug === slug) ?? pages[0])

  let open = $state(false)
  let activeIndex = $state(-1)
  let wrapEl: HTMLDivElement | undefined = $state()
  let triggerEl: HTMLButtonElement | undefined = $state()
  let panelEl: HTMLDivElement | undefined = $state()

  function focusOption(index: number) {
    const buttons = panelEl?.querySelectorAll<HTMLButtonElement>('[data-jump-option]')
    const button = buttons?.[index]
    if (!button) return
    button.focus({ preventScroll: true })
    button.scrollIntoView({ block: 'nearest' })
  }

  function openMenu() {
    activeIndex = Math.max(0, pages.findIndex((page) => page.slug === slug))
    open = true
    void tick().then(() => focusOption(activeIndex))
  }

  function close(focusTrigger = false) {
    if (!open) return
    open = false
    activeIndex = -1
    if (focusTrigger) {
      void tick().then(() => triggerEl?.focus({ preventScroll: true }))
    }
  }

  function toggle() {
    if (open) close(true)
    else openMenu()
  }

  function choose(next: string) {
    close(true)
    if (next !== slug) router.navigate(docsPath(next))
  }

  function move(delta: number) {
    if (!pages.length) return
    activeIndex = (activeIndex + delta + pages.length) % pages.length
    void tick().then(() => focusOption(activeIndex))
  }

  function onTriggerKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) openMenu()
    }
  }

  function onPanelKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      move(1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      move(-1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      activeIndex = 0
      void tick().then(() => focusOption(0))
    } else if (event.key === 'End') {
      event.preventDefault()
      activeIndex = pages.length - 1
      void tick().then(() => focusOption(activeIndex))
    } else if (event.key === 'Tab') {
      event.preventDefault()
      close(true)
    }
  }

  $effect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapEl?.contains(event.target as Node)) close()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close(true)
      }
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  })

  $effect(() => {
    void slug
    untrack(() => {
      if (open) {
        open = false
        activeIndex = -1
      }
    })
  })
</script>

<div class="docs-jump" bind:this={wrapEl}>
  <p class="jump-label" id={labelId}>Docs page</p>
  <button
    bind:this={triggerEl}
    type="button"
    class="jump-trigger glass press"
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-controls={panelId}
    aria-labelledby={`${labelId} ${valueId}`}
    onclick={toggle}
    onkeydown={onTriggerKeyDown}
  >
    <span id={valueId} class="jump-value">{current?.title ?? 'Choose page'}</span>
    <span class="jump-chevron" data-open={open ? '' : undefined} aria-hidden="true">
      <Icon name="chevron-down" size={16} />
    </span>
  </button>

  {#if open}
    <div
      bind:this={panelEl}
      id={panelId}
      class="jump-panel glass"
      role="listbox"
      tabindex="-1"
      aria-labelledby={labelId}
      onkeydown={onPanelKeyDown}
    >
      {#each sections as section}
        <p class="jump-group" role="presentation">{section.label}</p>
        {#each section.items as item (item.slug)}
          <button
            type="button"
            role="option"
            class="jump-option"
            data-jump-option
            aria-selected={item.slug === slug}
            data-active={item.index === activeIndex ? 'true' : undefined}
            tabindex={item.index === activeIndex ? 0 : -1}
            onclick={() => choose(item.slug)}
          >
            <span>{item.title}</span>
            {#if item.slug === slug}
              <span class="jump-check" aria-hidden="true"><Icon name="check" size={14} /></span>
            {/if}
          </button>
        {/each}
      {/each}
    </div>
  {/if}
</div>

<style>
  .docs-jump {
    position: relative;
    z-index: 20;
    margin-bottom: 0.3rem;
  }

  @media (min-width: 1024px) {
    .docs-jump {
      display: none;
    }
  }

  .jump-label {
    margin: 0 0 0.42rem;
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--faint);
  }

  .jump-trigger {
    display: flex;
    width: 100%;
    height: 2.65rem;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    border-radius: 13px;
    padding: 0 0.85rem;
    font-family: var(--font-sans);
    font-size: 0.86rem;
    font-weight: 500;
    line-height: 1;
    text-align: left;
    color: var(--foreground);
    cursor: pointer;
    transition:
      border-color 140ms ease,
      background-color 140ms ease;
  }

  .jump-trigger:hover {
    border-color: color-mix(in srgb, var(--accent) 28%, var(--glass-edge));
  }

  .jump-value {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .jump-chevron {
    display: inline-flex;
    flex-shrink: 0;
    color: var(--muted-foreground);
    transition: transform 170ms var(--ease-out);
  }

  .jump-chevron[data-open] {
    transform: rotate(180deg);
  }

  .jump-panel {
    position: absolute;
    top: calc(100% + 0.45rem);
    right: 0;
    left: 0;
    display: flex;
    max-height: min(56vh, 23rem);
    flex-direction: column;
    overflow-y: auto;
    overscroll-behavior: contain;
    border-radius: 17px;
    padding: 0.4rem;
    box-shadow:
      inset 0 1px 0 var(--glass-highlight),
      0 0 0 1px var(--glass-outline),
      var(--shadow-lift);
    transform-origin: 50% 0;
    animation: jump-in 170ms var(--ease-out) both;
  }

  @keyframes jump-in {
    from {
      opacity: 0;
      translate: 0 -5px;
      scale: 0.985;
    }
  }

  .jump-group {
    margin: 0.45rem 0.65rem 0.2rem;
    font-size: 0.63rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--faint);
  }

  .jump-group:first-child {
    margin-top: 0.2rem;
  }

  .jump-option {
    display: flex;
    width: 100%;
    min-height: 2.1rem;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    border: 0;
    border-radius: 10px;
    background: transparent;
    padding: 0 0.65rem;
    font-family: var(--font-sans);
    font-size: 0.84rem;
    line-height: 1.3;
    text-align: left;
    color: var(--muted-foreground);
    cursor: pointer;
    transition:
      background-color 130ms ease,
      color 130ms ease;
  }

  .jump-option[data-active='true'],
  .jump-option:hover {
    background: var(--surface-strong);
    color: var(--foreground);
  }

  .jump-option[aria-selected='true'] {
    color: var(--foreground);
    font-weight: 500;
  }

  .jump-option:focus-visible {
    outline: none;
    background: var(--surface-strong);
    color: var(--foreground);
    box-shadow: inset 0 0 0 1px var(--border);
  }

  .jump-check {
    display: inline-flex;
    flex-shrink: 0;
    color: var(--accent);
  }

  @media (prefers-reduced-motion: reduce) {
    .jump-chevron {
      transition-duration: 1ms;
    }
    .jump-panel {
      animation: none;
    }
  }
</style>
