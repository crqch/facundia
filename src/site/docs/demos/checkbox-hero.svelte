<script lang="ts">
  import { Checkbox } from '../../../lib/index'

  let remember = $state(true)
</script>

<div class="demo">
  <Checkbox bind:checked={remember} label="Remember this device" />
  <Checkbox checked={false} label="Circle" shape="circle" />
</div>

<style>
  .demo {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
</style>
