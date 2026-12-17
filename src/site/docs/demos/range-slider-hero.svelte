<script lang="ts">
  import { RangeSlider } from '../../../lib/index'

  let brightness = $state(40)
</script>

<div class="demo">
  <RangeSlider
    bind:value={brightness}
    label="Brightness"
    size="md"
    startIcon="moon"
    endIcon="sun"
    showValue
  />
</div>

<style>
  .demo {
    width: min(22rem, 100%);
  }
</style>
