<script lang="ts">
// Switch — an on/off toggle with a tonal track and a knob that slides across in 200 ms,
// stretching slightly while pressed and settling instantly under reduced motion.

import type { Theme } from './shared'

export type SwitchSize = 'sm' | 'md' | 'lg'
export type SwitchLabelSide = 'left' | 'right'

export type SwitchProps = {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: string
  description?: string
  theme?: Theme
  color?: string
  size?: SwitchSize
  labelSide?: SwitchLabelSide
  disabled?: boolean
  name?: string
  lensScale?: number
  refraction?: number
  knobBounce?: number
  id?: string
  class?: string
}

const dims: Record<SwitchSize, { w: number; h: number; knob: number }> = {
  sm: { w: 38, h: 22, knob: 16 },
  md: { w: 46, h: 26, knob: 20 },
  lg: { w: 56, h: 32, knob: 24 },
}

let {
  checked = $bindable(false),
  onCheckedChange,
  label = 'Notifications',
  description,
  theme,
  color,
  size = 'md',
  labelSide = 'right',
  disabled = false,
  name,
  lensScale,
  refraction,
  knobBounce,
  id,
  class: className = '',
}: SwitchProps = $props()

const uid = $props.id()
const controlId = $derived(id ?? `lg-switch-${uid}`)
const labelId = $derived(`${controlId}-label`)
const d = $derived(dims[size] ?? dims.md)
const pad = 3
const travel = $derived(d.w - d.knob - pad * 2)
void lensScale
void refraction
void knobBounce

function toggle() {
  if (disabled) return
  const next = !checked
  checked = next
  onCheckedChange?.(next)
}

const rootStyle = $derived(
  `--lg-switch-w:${d.w}px;--lg-switch-h:${d.h}px;--lg-switch-knob:${d.knob}px;--lg-switch-travel:${Math.max(0, travel)}px;--lg-switch-accent:${color ?? 'var(--ui-accent, #006ad6)'};`,
)
</script>

{#snippet control()}
  <button
    id={controlId}
    type="button"
    role="switch"
    aria-checked={checked}
    aria-labelledby={label ? labelId : undefined}
    aria-label={!label ? 'Switch' : undefined}
    {disabled}
    data-checked={checked ? '' : undefined}
    onclick={toggle}
    class="lg-ctrl-switch__track"
  >
    <span aria-hidden="true" class="lg-ctrl-switch__knob"></span>
  </button>
  {#if name}
    <input type="checkbox" {name} {checked} {disabled} tabindex="-1" aria-hidden="true" class="lg-ctrl-sr" />
  {/if}
{/snippet}

{#if !label}
  <span data-theme={theme} class={`lg-ctrl lg-ctrl-switch-only ${className}`} style={rootStyle}>{@render control()}</span>
{:else}
  <div data-theme={theme} class={`lg-ctrl lg-ctrl-switch ${labelSide === 'left' ? 'lg-ctrl-switch--left' : ''} ${className}`} style={rootStyle}>
    {@render control()}
    <label id={labelId} for={controlId} class="lg-ctrl-switch__label">
      <span class="lg-ctrl-label-text">{label}</span>
      {#if description}
        <span class="lg-ctrl-description">{description}</span>
      {/if}
    </label>
  </div>
{/if}

<style>
  .lg-ctrl {
    --lg-text: var(--ui-text, #111827);
    --lg-muted: var(--ui-muted, #6b7280);
    color: var(--lg-text);
  }
  .lg-ctrl-switch-only {
    display: inline-flex;
  }
  .lg-ctrl-switch {
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }
  .lg-ctrl-switch--left {
    flex-direction: row-reverse;
    justify-content: flex-end;
  }
  .lg-ctrl-switch__track {
    position: relative;
    display: inline-block;
    width: var(--lg-switch-w, 46px);
    height: var(--lg-switch-h, 26px);
    flex-shrink: 0;
    padding: 0;
    border: 0;
    border-radius: 9999px;
    background-color: color-mix(in srgb, var(--ui-text, #111827) 18%, transparent);
    box-shadow: inset 0 0 0 1px transparent;
    cursor: pointer;
    outline: none;
    transition:
      background-color 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      box-shadow 150ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-ctrl-switch__track[data-checked] {
    background-color: var(--lg-switch-accent, #006ad6);
  }
  @media (hover: hover) and (pointer: fine) {
    .lg-ctrl-switch__track:not(:disabled):hover {
      box-shadow: inset 0 0 0 1px var(--ui-border-strong, rgb(15 23 42 / 0.2));
    }
  }
  .lg-ctrl-switch__track:focus-visible {
    outline: 2px solid var(--ui-accent, #006ad6);
    outline-offset: 2px;
  }
  .lg-ctrl-switch__track:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }
  .lg-ctrl-switch__knob {
    position: absolute;
    top: 50%;
    left: 3px;
    display: block;
    width: var(--lg-switch-knob, 20px);
    height: var(--lg-switch-knob, 20px);
    border-radius: 9999px;
    background-color: #ffffff;
    box-shadow: 0 1px 3px rgb(16 24 40 / 0.28), 0 0 0 0.5px rgb(16 24 40 / 0.06);
    transform: translate3d(0, -50%, 0);
    scale: 1 1;
    transition:
      transform 200ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      scale 130ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1));
  }
  .lg-ctrl-switch__track[data-checked] .lg-ctrl-switch__knob {
    transform: translate3d(var(--lg-switch-travel, 20px), -50%, 0);
  }
  .lg-ctrl-switch__track:not(:disabled):active .lg-ctrl-switch__knob {
    scale: 1.12 1;
  }
  .lg-ctrl-switch__label {
    display: flex;
    flex-direction: column;
    gap: 2px;
    cursor: pointer;
    line-height: 1.3;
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
    .lg-ctrl-switch__track {
      transition-duration: 120ms !important;
    }
    .lg-ctrl-switch__knob {
      transition-duration: 1ms !important;
      scale: 1 1 !important;
    }
  }
</style>
