<script lang="ts">
// Checkbox — a plain checkbox with a native button role, solid accent fill and a check mark.
// No glass cap, glints, scales or pop animations.

import type { Theme } from './shared'

export type CheckboxSize = 'sm' | 'md' | 'lg'
export type CheckboxShape = 'rounded' | 'circle'

export type CheckboxProps = {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: string
  description?: string
  theme?: Theme
  color?: string
  shape?: CheckboxShape
  size?: CheckboxSize
  disabled?: boolean
  name?: string
  swell?: number
  id?: string
  class?: string
}

const boxSizes: Record<CheckboxSize, number> = { sm: 18, md: 22, lg: 28 }

let {
  checked = $bindable(true),
  onCheckedChange,
  label = 'Remember this device',
  description,
  theme,
  color,
  shape = 'rounded',
  size = 'md',
  disabled = false,
  name,
  swell = 1.18,
  id,
  class: className = '',
}: CheckboxProps = $props()

const uid = $props.id()
const controlId = $derived(id ?? `lg-checkbox-${uid}`)
const labelId = $derived(`${controlId}-label`)
const box = $derived(boxSizes[size])
const radius = $derived(shape === 'circle' ? '9999px' : size === 'lg' ? '7px' : size === 'sm' ? '5px' : '6px')
const rootStyle = $derived(`--lg-box:${box}px;--lg-radius:${radius};--lg-accent:${color ?? 'var(--ui-accent, #006ad6)'};`)
void swell

function toggle() {
  if (disabled) return
  const next = !checked
  checked = next
  onCheckedChange?.(next)
}
</script>

<div data-theme={theme} class={`lg-ctrl lg-ctrl-checkbox ${className}`} style={rootStyle}>
  <button
    id={controlId}
    type="button"
    role="checkbox"
    aria-checked={checked}
    aria-labelledby={label ? labelId : undefined}
    aria-label={!label ? 'Checkbox' : undefined}
    {disabled}
    data-checked={checked ? '' : undefined}
    onclick={toggle}
    class="lg-ctrl-checkbox__box"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m5.5 12.5 4.2 4.2 8.8-9.4" />
    </svg>
  </button>
  {#if name}
    <input type="checkbox" {name} {checked} {disabled} tabindex="-1" aria-hidden="true" class="lg-ctrl-sr" />
  {/if}
  {#if label}
    <label id={labelId} for={controlId} class="lg-ctrl-checkbox__label">
      <span class="lg-ctrl-label-text">{label}</span>
      {#if description}
        <span class="lg-ctrl-description">{description}</span>
      {/if}
    </label>
  {/if}
</div>

<style>
  .lg-ctrl {
    --lg-text: var(--ui-text, #111827);
    --lg-muted: var(--ui-muted, #6b7280);
    color: var(--lg-text);
  }
  .lg-ctrl-checkbox {
    display: inline-flex;
    align-items: flex-start;
    gap: 10px;
  }
  .lg-ctrl-checkbox__box {
    display: inline-grid;
    width: var(--lg-box, 22px);
    height: var(--lg-box, 22px);
    flex-shrink: 0;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: var(--lg-radius, 6px);
    background-color: transparent;
    color: #ffffff;
    box-shadow: inset 0 0 0 1.5px var(--ui-border-strong, rgb(15 23 42 / 0.24));
    cursor: pointer;
    outline: none;
    scale: 1;
    transition:
      background-color 160ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      box-shadow 150ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      scale 110ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-ctrl-checkbox__box[data-checked] {
    background-color: var(--lg-accent, #006ad6);
    box-shadow: inset 0 0 0 1.5px var(--lg-accent, #006ad6);
  }
  @media (hover: hover) and (pointer: fine) {
    .lg-ctrl-checkbox__box:not(:disabled):not([data-checked]):hover {
      background-color: var(--ui-surface-hover, #f4f5f7);
      box-shadow: inset 0 0 0 1.5px var(--ui-border-strong, rgb(15 23 42 / 0.3));
    }
  }
  .lg-ctrl-checkbox__box:not(:disabled):active {
    scale: 0.92;
  }
  .lg-ctrl-checkbox__box:focus-visible {
    outline: 2px solid var(--ui-accent, #006ad6);
    outline-offset: 2px;
  }
  .lg-ctrl-checkbox__box:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }
  .lg-ctrl-checkbox__box svg {
    width: 76%;
    height: 76%;
  }
  .lg-ctrl-checkbox__box svg path {
    stroke-dasharray: 24;
    stroke-dashoffset: 24;
    transition: stroke-dashoffset 140ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)) 20ms;
  }
  .lg-ctrl-checkbox__box[data-checked] svg path {
    stroke-dashoffset: 0;
  }
  .lg-ctrl-checkbox__label {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding-top: 1px;
    line-height: 1.3;
    cursor: pointer;
  }
  .lg-ctrl-label-text {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--lg-text);
  }
  .lg-ctrl-description {
    font-size: 0.75rem;
    line-height: 1.35;
    color: var(--lg-muted);
  }
  .lg-ctrl-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    .lg-ctrl-checkbox__box {
      transition-duration: 100ms !important;
    }
    .lg-ctrl-checkbox__box:not(:disabled):active {
      scale: 1;
    }
    .lg-ctrl-checkbox__box svg path {
      transition-duration: 1ms !important;
      transition-delay: 0s !important;
    }
  }
</style>
