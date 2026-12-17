<script lang="ts">
// Reveal — an icon that reveals its word beside it. `keep` keeps the icon in place and
// opens a clipped column for the word with one 180 ms ease-out; otherwise icon and word swap.

import type { Snippet } from 'svelte'

export type RevealProps = {
  word: string
  shown: boolean
  keep?: boolean
  children?: Snippet
}

let { word, shown, keep = false, children }: RevealProps = $props()
</script>

{#if keep}
  <span class="lg-reveal-keep">
    {@render children?.()}
    <span class="lg-reveal-keep-wrap" data-shown={shown ? '' : undefined} aria-hidden={!shown}>
      <span class="lg-reveal-keep-inner">
        <span class="lg-reveal-word">{word}</span>
      </span>
    </span>
  </span>
{:else}
  <span class="lg-reveal-swap">
    <span class="lg-reveal-layer" data-visible={!shown ? '' : undefined}>
      {@render children?.()}
    </span>
    <span class="lg-reveal-layer" data-visible={shown ? '' : undefined} aria-hidden={!shown}>
      <span class="lg-reveal-word">{word}</span>
    </span>
  </span>
{/if}

<style>
  .lg-reveal-keep {
    display: inline-flex;
    align-items: center;
  }
  .lg-reveal-keep-wrap {
    display: grid;
    grid-template-columns: 0fr;
    opacity: 0;
    transition:
      grid-template-columns 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      opacity 140ms ease;
  }
  .lg-reveal-keep-wrap[data-shown] {
    grid-template-columns: 1fr;
    opacity: 1;
  }
  .lg-reveal-keep-inner {
    min-width: 0;
    overflow: hidden;
  }
  .lg-reveal-word {
    display: block;
    width: max-content;
    padding-left: 0.35rem;
    white-space: nowrap;
  }
  .lg-reveal-swap {
    display: grid;
    align-items: center;
  }
  .lg-reveal-layer {
    grid-area: 1 / 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transform: translateY(4px);
    pointer-events: none;
    transition:
      opacity 130ms ease,
      transform 160ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-reveal-layer[data-visible] {
    opacity: 1;
    transform: translateY(0);
    pointer-events: auto;
  }
  @media (prefers-reduced-motion: reduce) {
    .lg-reveal-keep-wrap {
      transition: opacity 100ms ease;
    }
    .lg-reveal-layer {
      transform: none !important;
      transition: opacity 100ms ease;
    }
  }
</style>
