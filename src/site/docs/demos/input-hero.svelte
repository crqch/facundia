<script lang="ts">
  import { Button, Input } from '../../../lib/index'
  import Icon from '../Icon.svelte'

  let email = $state('')
  const invalid = $derived(email.length > 0 && !email.includes('.'))
</script>

<div class="demo">
  <form class="form" onsubmit={(event) => event.preventDefault()}>
    <div class="field">
      <label for="demo-email">Email</label>
      <div class="row">
        <Input
          id="demo-email"
          bind:value={email}
          size="lg"
          type="email"
          placeholder="you@example.com"
          leading={mailIcon}
          error={invalid ? 'Include a domain dot' : false}
        />
        <Button type="submit" size="lg" material="tinted" style="background: #006ad6; color: #fff">
          Subscribe
        </Button>
      </div>
    </div>
  </form>
</div>

{#snippet mailIcon()}<Icon name="mail" size={16} />{/snippet}

<style>
  .demo {
    position: relative;
    isolation: isolate;
    display: flex;
    width: 100%;
    min-height: 13rem;
    align-items: center;
    justify-content: center;
  }

  .form {
    width: min(30rem, 100%);
  }

  .field {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 0.4rem;
  }

  .row {
    display: flex;
    min-width: 0;
    flex-direction: column;
    align-items: flex-start;
    gap: 1.55rem;
  }

  @media (min-width: 520px) {
    .row {
      flex-direction: row;
      align-items: flex-start;
      gap: 0.75rem;
    }
  }

  .field :global(.lg-input-wrap) {
    width: 100%;
    flex: 1;
  }

  /* The error message sits in reserved space under the field, so showing it never shifts the input. */
  .field :global(.lg-input__error) {
    position: absolute;
    top: calc(100% + 0.28rem);
    left: 0.25rem;
  }

  label {
    padding-left: 1rem;
    font-size: var(--text-body-sm);
    font-weight: 500;
    color: var(--foreground);
  }
</style>
