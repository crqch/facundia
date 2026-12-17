<script lang="ts">
// ButtonGroupText — text that is not a button: a unit, a count, a label for the items next to it.
// Svelte port of bilalgursen/liquid-glass (MIT).

import type { Snippet } from 'svelte'

export type ButtonGroupTextProps = {
  children?: Snippet
  class?: string
  [key: string]: unknown
}

let { children, class: className = '', ...rest }: ButtonGroupTextProps = $props()
</script>

<span class="lg-group__text {className}" {...rest}>
  {@render children?.()}
</span>
