<script lang="ts">
  import { createRawSnippet } from 'svelte'
  import { Search, type SearchLayer } from '../../../lib/index'

  const svgIcon = (paths: string) =>
    createRawSnippet(() => ({
      render: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`,
    }))

  let picked = $state('Type to search…')

  const layers: SearchLayer[] = [
    {
      value: 'components',
      label: 'Components',
      icon: svgIcon('<path d="m12 3.5 9 4.5-9 4.5-9-4.5Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>'),
      items: [
        { value: 'button', label: 'Button', description: 'Press' },
        { value: 'tabs', label: 'Tabs', description: 'Select' },
        { value: 'dialog', label: 'Dialog', description: 'Focus' },
        { value: 'toast', label: 'Toaster', description: 'Notify' },
        { value: 'reel', label: 'DateReel', description: 'Pick' },
      ],
    },
    {
      value: 'tokens',
      label: 'Tokens',
      icon: svgIcon('<circle cx="12" cy="12" r="3.5"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>'),
      items: [
        { value: 'surface', label: 'surface', description: 'Tonal control surface' },
        { value: 'material', label: 'material', description: 'Frosted elevated surface' },
        { value: 'accent', label: 'accent', description: 'Default blue #0a84ff' },
      ],
    },
  ]
</script>

<div class="demo">
  <Search
    label="Search"
    placeholder="Search…"
    {layers}
    layersAfter={1200}
    onSelect={(item) => (picked = item.label)}
  />
  <p class="status">{picked}</p>
</div>

<style>
  .demo {
    display: flex;
    width: min(30rem, 100%);
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .status {
    margin: 0;
    text-align: center;
    font-family: var(--font-mono);
    font-size: var(--text-caption);
    color: var(--muted-foreground);
  }
</style>
