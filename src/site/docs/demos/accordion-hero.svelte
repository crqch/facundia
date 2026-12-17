<script lang="ts">
  import { Accordion, type AccordionItem } from '../../../lib/index'

  const items: AccordionItem[] = [
    { value: 'overview', title: 'Overview', content: 'A short summary of what this workspace does and who can see it.' },
    { value: 'notifications', title: 'Notifications', content: 'Choose which mentions, invites and comments send an email or a push alert.' },
    { value: 'appearance', title: 'Appearance', content: 'Use the light, dark or system theme, and switch to compact spacing for denser screens.' },
    { value: 'shortcuts', title: 'Keyboard shortcuts', content: 'Press ? anywhere to see every shortcut for navigation and editing.' },
    { value: 'billing', title: 'Billing', content: 'Review your plan, download past invoices and update the payment method on file.' },
  ]

  let open = $state<string | string[] | null>('overview')
</script>

<div class="demo">
  <Accordion {items} bind:value={open} collapsible />
</div>

<style>
  .demo {
    display: flex;
    width: min(30rem, 100%);
    min-height: 22rem;
    align-items: center;
    justify-content: center;
  }
</style>
