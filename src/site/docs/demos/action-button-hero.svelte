<script lang="ts">
  import { ActionButton } from '../../../lib/index'

  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
</script>

<div class="demo">
  <ActionButton
    size="lg"
    material="tinted"
    style="background: #006ad6; color: #fff"
    pendingLabel="Deploying"
    successLabel="Deployed"
    resetAfter={2600}
    onAction={() => wait(1400)}
  >
    Deploy to production
  </ActionButton>
</div>

<style>
  .demo {
    display: flex;
    align-items: center;
    justify-content: center;
  }
</style>
