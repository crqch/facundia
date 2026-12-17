<script lang="ts">
  import { Button } from '../../../lib/index'
  import Icon from '../Icon.svelte'

  const tints = [0, 0.25, 0.5, 0.75, 1]
</script>

<div class="demo">
  <div class="row">
    <code>material</code>
    <div class="buttons">
      <Button>Clear</Button>
      <Button material="tinted" style="background: #006ad6; color: #fff">Save</Button>
    </div>
  </div>

  <div class="row">
    <code>tint</code>
    <div class="buttons">
      {#each tints as tint}
        <Button size="sm" tint={tint}>{tint}</Button>
      {/each}
    </div>
  </div>

  <div class="row">
    <code>size</code>
    <div class="buttons">
      <Button size="sm">sm</Button>
      <Button size="md">md</Button>
      <Button size="lg">lg</Button>
      <Button size="xl">xl</Button>
    </div>
  </div>

  <div class="row">
    <code>icon</code>
    <div class="buttons">
      <Button size="lg" icon={backIcon} iconPosition="start">Back</Button>
      <Button
        size="lg"
        material="tinted"
        style="background: #006ad6; color: #fff"
        icon={nextIcon}
      >
        Next
      </Button>
      <Button size="lg" aria-label="Add">
        {#snippet children()}<Icon name="plus" size={17} />{/snippet}
      </Button>
    </div>
  </div>
</div>

{#snippet backIcon()}<Icon name="arrow-left" size={16} />{/snippet}
{#snippet nextIcon()}<Icon name="arrow-right" size={16} />{/snippet}

<style>
  .demo {
    display: flex;
    width: 100%;
    max-width: 36rem;
    flex-direction: column;
    gap: 1.55rem;
  }

  .row {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  @media (min-width: 560px) {
    .row {
      flex-direction: row;
      align-items: center;
      gap: 1.25rem;
    }
  }

  code {
    width: 4.75rem;
    flex-shrink: 0;
    font-family: var(--font-mono);
    font-size: var(--text-caption);
    color: var(--muted-foreground);
  }

  .buttons {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.55rem;
  }
</style>
