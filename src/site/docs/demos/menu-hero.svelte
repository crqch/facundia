<script lang="ts">
  import { Menu, type MenuItem } from '../../../lib/index'

  let log = $state('Pick an action')
  const items: MenuItem[] = [
    { id: 'duplicate', label: 'Duplicate layer', shortcut: '⌘D', onSelect: () => (log = 'Duplicated') },
    { id: 'copy', label: 'Copy code', shortcut: '⌘C', onSelect: () => (log = 'Copied code') },
    { separator: true },
    { id: 'delete', label: 'Delete', destructive: true, onSelect: () => (log = 'Deleted') },
  ]
</script>

<div class="demo">
  <Menu triggerLabel="Actions" {items} opening="grow" />
  <p class="status">{log}</p>
</div>

<style>
  .demo {
    position: relative;
    isolation: isolate;
    display: flex;
    min-height: 14rem;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2.5rem;
  }

  .status {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--text-caption);
    color: var(--muted-foreground);
  }
</style>
