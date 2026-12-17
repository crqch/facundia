<script lang="ts">
  import { Button, Dialog, DialogClose } from '../../../lib/index'
  import Icon from '../Icon.svelte'

  let open = $state(false)
  let name = $state('Spring launch')
</script>

<div class="demo">
  <Button size="lg" icon={pencilIcon} iconPosition="start" onclick={() => (open = true)}>
    {name}
  </Button>

  <Dialog
    bind:open
    title="Rename board"
    description="Everyone on the team will see the new name."
    trigger={undefined}
  >
    {#snippet children({ close })}
      <form
        class="form"
        onsubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget as HTMLFormElement)
          name = String(data.get('name') ?? '').trim()
          close()
        }}
      >
        <input name="name" aria-label="Board name" value={name} required autocomplete="off" />
        <div class="actions">
          <DialogClose>Cancel</DialogClose>
          <DialogClose type="submit" variant="solid">Save</DialogClose>
        </div>
      </form>
    {/snippet}
  </Dialog>
</div>

{#snippet pencilIcon()}<Icon name="pencil" size={16} />{/snippet}

<style>
  .demo {
    position: relative;
    isolation: isolate;
    display: flex;
    min-height: 12rem;
    align-items: center;
    justify-content: center;
  }

  .form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  input {
    height: 3rem;
    margin-inline: -0.5rem;
    border: 0;
    border-radius: 9999px;
    background: color-mix(in srgb, currentColor 8%, transparent);
    padding: 0 1.25rem;
    font: inherit;
    color: var(--foreground);
    outline: none;
  }

  input:focus-visible {
    outline: 2px solid #3291ff;
    outline-offset: 2px;
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
  }
</style>
