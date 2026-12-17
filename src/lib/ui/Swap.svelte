<script lang="ts">
// Swap — a label or icon slot. Plain and instant; the name is kept for API compatibility.

import type { Snippet } from 'svelte'

let { children }: { children?: Snippet } = $props()
</script>

<span class="lg-swap" style="display:inline-flex;align-items:center">
  {@render children?.()}
</span>
