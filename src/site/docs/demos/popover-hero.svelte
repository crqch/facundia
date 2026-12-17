<script lang="ts">
  import { Popover, PopoverClose } from '../../../lib/index'
  import Icon from '../Icon.svelte'

  const times = [
    { label: 'In an hour', icon: alarmIcon },
    { label: 'Tonight at 8', icon: moonIcon },
    { label: 'Tomorrow morning', icon: sunriseIcon },
  ]

  let picked = $state<string | null>(null)
</script>

<div class="demo">
  <Popover
    triggerLabel={picked ?? 'Remind me'}
    triggerIcon={alarmIcon}
    title="Remind me"
    description="We will send one notification, then leave you alone."
    opening="morph"
  >
    {#snippet children()}
      <div class="options">
        {#each times as time (time.label)}
          <PopoverClose onclick={() => (picked = time.label)}>
            {@render time.icon()}
            {time.label}
          </PopoverClose>
        {/each}
      </div>
    {/snippet}
  </Popover>
</div>

{#snippet alarmIcon()}<Icon name="alarm" size={16} />{/snippet}
{#snippet moonIcon()}<Icon name="moon" size={16} />{/snippet}
{#snippet sunriseIcon()}<Icon name="sunrise" size={16} />{/snippet}

<style>
  .demo {
    position: relative;
    isolation: isolate;
    display: flex;
    min-height: 16rem;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2.5rem;
  }

  .options {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 0.375rem;
  }

  .options :global(.lg-popover-close) {
    justify-content: flex-start;
    padding: 0 1rem;
  }
</style>
