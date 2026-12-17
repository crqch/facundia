<script lang="ts">
  import { Button } from '../../../lib/index'
  import Icon from '../Icon.svelte'
</script>

<div class="demo">
  <Button size="xl" tint={0} icon={playIcon} iconPosition="start">Play</Button>
</div>

{#snippet playIcon()}
  <Icon name="play" size={20} />
{/snippet}

<style>
  .demo {
    position: relative;
    isolation: isolate;
    display: flex;
    width: 100%;
    min-height: 14rem;
    align-items: center;
    justify-content: center;
  }
</style>
