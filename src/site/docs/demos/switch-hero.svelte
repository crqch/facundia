<script lang="ts">
  import { Switch } from '../../../lib/index'

  let on = $state(true)
</script>

<div class="demo">
  <Switch bind:checked={on} label="Notifications" description="Banners and sounds" />
</div>

<style>
  .demo {
    display: flex;
    align-items: center;
    justify-content: center;
  }
</style>
