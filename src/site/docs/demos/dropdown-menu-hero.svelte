<script lang="ts">
  import { DropdownMenu, type DropdownMenuEntry } from '../../../lib/index'

  let log = $state('Pick an action')

  const items: DropdownMenuEntry[] = [
    { id: 'rename', label: 'Rename', shortcut: '⌘R', onSelect: () => (log = 'Renamed') },
    { id: 'duplicate', label: 'Duplicate', shortcut: '⌘D', onSelect: () => (log = 'Duplicated') },
    { id: 'share', label: 'Share', shortcut: '⌘⇧S', onSelect: () => (log = 'Shared') },
    { type: 'separator' },
    { id: 'delete', label: 'Delete', destructive: true, onSelect: () => (log = 'Deleted') },
  ]
</script>

<div class="demo">
  <DropdownMenu triggerLabel="Options" {items} opening="stretch" />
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
