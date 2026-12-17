<script lang="ts">
  import Inline from './Inline.svelte'
  import type { PropRow } from './content'

  let { rows }: { rows: PropRow[] } = $props()
</script>

<div class="props-wrap">
  <table>
    <thead>
      <tr>
        <th class="col-name">Prop</th>
        <th class="col-type">Type</th>
        <th>Default</th>
      </tr>
    </thead>
    <tbody>
      {#each rows as row}
        <tr>
          <td>
            <code class="prop-name">{row.name}</code>
            <p class="prop-desc"><Inline text={row.description} /></p>
          </td>
          <td><code class="prop-type">{row.type}</code></td>
          <td><code class="prop-default">{row.default ?? 'None'}</code></td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .props-wrap {
    overflow-x: auto;
    border: 1px solid var(--border);
    border-radius: 18px;
    background: var(--surface);
    box-shadow: inset 0 1px 0 var(--glass-highlight);
  }

  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .props-wrap {
      -webkit-backdrop-filter: blur(18px) saturate(1.4);
      backdrop-filter: blur(18px) saturate(1.4);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    .props-wrap {
      background: var(--surface-solid);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }

  :global([data-ui-lite]) .props-wrap {
    background: var(--surface-solid);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }

  table {
    width: 100%;
    min-width: 34rem;
    border-collapse: collapse;
    text-align: left;
    font-size: 0.84rem;
  }

  thead {
    background: color-mix(in srgb, var(--surface-strong) 42%, transparent);
  }

  th {
    padding: 0.68rem 0.85rem;
    border-bottom: 1px solid var(--border);
    font-family: var(--font-sans);
    font-size: 0.64rem;
    font-weight: 600;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--faint);
    white-space: nowrap;
  }

  th:first-child,
  td:first-child {
    padding-left: 1.1rem;
  }

  th:last-child,
  td:last-child {
    padding-right: 1.1rem;
  }

  .col-name {
    width: 40%;
  }

  .col-type {
    width: 32%;
  }

  tbody tr + tr {
    border-top: 1px solid var(--border);
  }

  tbody tr {
    transition: background-color 130ms ease;
  }

  tbody tr:hover {
    background: color-mix(in srgb, var(--surface-solid) 34%, transparent);
  }

  td {
    padding: 0.8rem 0.85rem;
    vertical-align: top;
    color: var(--ink-soft);
  }

  .prop-name {
    font-family: var(--font-mono);
    font-size: 0.77rem;
    font-weight: 500;
    color: var(--foreground);
  }

  .prop-desc {
    margin: 0.28rem 0 0;
    font-size: 0.82rem;
    line-height: 1.55;
  }

  .prop-type,
  .prop-default {
    font-family: var(--font-mono);
    font-size: 0.69rem;
    line-height: 1.55;
    overflow-wrap: anywhere;
  }

  .prop-type {
    color: var(--tok-tag);
  }

  .prop-default {
    color: var(--muted-foreground);
  }
</style>
