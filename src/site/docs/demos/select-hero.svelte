<script lang="ts">
  import { Select } from '../../../lib/index'

  const options = [
    { value: 'standard', label: 'Standard' },
    { value: 'express', label: 'Express' },
    { value: 'same-day', label: 'Same day' },
    { value: 'pickup', label: 'Pickup (closed today)', disabled: true },
  ]

  let value = $state<string | null>(null)
</script>

<div class="demo">
  <div class="field">
    <Select label="Delivery" placeholder="Choose a speed" {options} bind:value />
  </div>
</div>

<style>
  .demo {
    position: relative;
    isolation: isolate;
    display: flex;
    width: 100%;
    min-height: 12rem;
    align-items: center;
    justify-content: center;
  }

  .field {
    width: min(16rem, 100%);
  }
</style>
