<script lang="ts">
  import { CATALOG } from './content'
  import Tile from './ComponentTile.svelte'

  const WIDE = new Set(['carousel'])
  const narrow = CATALOG.filter((page) => !WIDE.has(page.slug))
  const odd = narrow.length % 2 === 1 ? narrow[narrow.length - 1] : null
</script>

<div class="component-grid" id="components">
  {#each CATALOG as page}
    <Tile {page} wide={WIDE.has(page.slug) || page === odd} />
  {/each}
</div>

<style>
  .component-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
    margin-top: 0.75rem;
    scroll-margin-top: 6.25rem;
  }

  @media (min-width: 640px) {
    .component-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-auto-flow: dense;
    }
  }
</style>
