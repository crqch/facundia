<script module lang="ts">
import type { Snippet } from 'svelte'
import type { HTMLInputAttributes } from 'svelte/elements'

export type InputSize = 'sm' | 'md' | 'lg'

export type InputProps = {
  value?: string
  onValueChange?: (value: string) => void
  type?: HTMLInputAttributes['type']
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  clearable?: boolean
  clearLabel?: string
  size?: InputSize
  material?: 'clear' | 'tinted'
  tint?: number
  blur?: number
  optics?: Record<string, unknown>
  leading?: Snippet
  trailing?: Snippet
  error?: string | boolean
  invalid?: boolean
  shake?: boolean
  ref?: HTMLInputElement
  class?: string
  inputClass?: string
  [key: string]: unknown
}

export const INPUT_SHAKE = { x: [0, -2, 2, -2, 2, 0], ms: 200, ease: 'cubic-bezier(.42,0,1,1)' }
export const INPUT_ERROR = {
  from: { y: 20, scale: 0.9, blur: 4 },
  spring: { bounce: 0.2, visualDuration: 0.2 },
  hideAfter: 2000,
  leave: { y: -20, scale: 1.4, blur: 12, ms: 300, ease: 'cubic-bezier(0,0,.58,1)' },
}
</script>

<script lang="ts">
// Input — a flat text field with optional leading/trailing slots, a clear button that
// fades in with the text, and an inline error message that slides in. No shake, droplet or glow.

let {
  value = $bindable(''),
  onValueChange,
  type = 'text',
  placeholder,
  disabled = false,
  readonly = false,
  clearable = true,
  clearLabel = 'Clear',
  size = 'md',
  material,
  tint,
  blur,
  optics,
  leading,
  trailing,
  error,
  invalid = false,
  shake,
  ref = $bindable<HTMLInputElement | undefined>(undefined),
  class: className = '',
  inputClass = '',
  ...rest
}: InputProps = $props()

const uid = $props.id()
const errorId = `lg-input-${uid}-error`
const heights: Record<InputSize, number> = { sm: 32, md: 40, lg: 48 }
const h = $derived(heights[size] ?? heights.md)
const isInvalid = $derived(Boolean(invalid || error))
const errorMessage = $derived(typeof error === 'string' && error.length > 0 ? error : '')
const describedBy = $derived(
  [typeof rest['aria-describedby'] === 'string' ? rest['aria-describedby'] : null, errorMessage ? errorId : null]
    .filter(Boolean)
    .join(' ') || undefined,
)
const showClear = $derived(clearable && (value ?? '') !== '' && !disabled && !readonly)
void material
void tint
void blur
void optics
void shake

function handleInput(e: Event) {
  const next = (e.currentTarget as HTMLInputElement).value
  value = next
  onValueChange?.(next)
}

function handleClear(e: MouseEvent) {
  e.stopPropagation()
  if (disabled || readonly) return
  value = ''
  onValueChange?.('')
  ref?.focus()
}

function focusOnHostPointerdown(node: HTMLElement) {
  const onPointerDown = (e: PointerEvent) => {
    if (e.target instanceof Element && e.target.closest('button, input')) return
    if (disabled) return
    e.preventDefault()
    ref?.focus()
  }
  node.addEventListener('pointerdown', onPointerDown)
  return { destroy: () => node.removeEventListener('pointerdown', onPointerDown) }
}

type Handlers = {
  onfocus?: (e: FocusEvent) => void
  onblur?: (e: FocusEvent) => void
}
const handlers = rest as Handlers

function handleFocus(e: FocusEvent) {
  handlers.onfocus?.(e)
}
function handleBlur(e: FocusEvent) {
  handlers.onblur?.(e)
}
</script>

<div class={`lg-input-wrap ${className}`}>
  <div
    class="lg-input"
    data-size={size}
    data-invalid={isInvalid ? '' : undefined}
    data-disabled={disabled ? '' : undefined}
    style:height={`${h}px`}
    use:focusOnHostPointerdown
  >
    {#if leading}
      <span class="lg-input__adornment">{@render leading()}</span>
    {/if}
    <input
      {...rest}
      bind:this={ref}
      {type}
      {value}
      {placeholder}
      {disabled}
      {readonly}
      aria-invalid={isInvalid || undefined}
      aria-describedby={describedBy}
      class={`lg-input__field ${inputClass}`}
      oninput={handleInput}
      onfocus={handleFocus}
      onblur={handleBlur}
    />
    {#if trailing}
      <span class="lg-input__adornment">{@render trailing()}</span>
    {/if}
    {#if clearable}
      <button
        type="button"
        class="lg-input__clear"
        aria-label={clearLabel}
        aria-hidden={!showClear || undefined}
        tabindex={showClear ? 0 : -1}
        data-shown={showClear ? '' : undefined}
        onclick={handleClear}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true">
          <path d="M7 7l10 10M17 7 7 17" />
        </svg>
      </button>
    {/if}
  </div>

  {#if errorMessage}
    <p id={errorId} role="alert" class="lg-input__error">{errorMessage}</p>
  {/if}
</div>

<style>
  .lg-input-wrap {
    position: relative;
    display: inline-flex;
    flex-direction: column;
    width: 18rem;
    max-width: 100%;
    flex-shrink: 0;
    gap: 6px;
  }
  .lg-input {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    box-sizing: border-box;
    padding: 0 8px 0 14px;
    border-radius: 12px;
    background: var(--ui-control-fill, var(--ui-surface, #ffffff));
    color: var(--ui-text, #171717);
    box-shadow:
      inset 0 1px 0 var(--ui-control-highlight, rgb(255 255 255 / 0.9)),
      inset 0 0 0 1px var(--ui-border, rgb(15 23 42 / 0.14)),
      var(--ui-shadow, 0 1px 2px rgb(15 23 42 / 0.05));
    cursor: text;
    font-size: 16px;
    transition:
      box-shadow 160ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      background-color 140ms ease;
  }
  @media (hover: hover) and (pointer: fine) {
    .lg-input:not([data-disabled]):not(:focus-within):hover {
      box-shadow:
        inset 0 0 0 1px var(--ui-border-strong, rgb(15 23 42 / 0.2)),
        var(--ui-shadow, 0 1px 2px rgb(15 23 42 / 0.05));
    }
  }
  @media (min-width: 640px) {
    .lg-input[data-size='sm'] {
      font-size: 13px;
    }
    .lg-input[data-size='md'] {
      font-size: 14px;
    }
  }
  .lg-input:focus-within {
    box-shadow:
      inset 0 0 0 2px var(--ui-accent),
      0 0 0 4px color-mix(in srgb, var(--ui-accent) 16%, transparent),
      var(--ui-shadow, 0 1px 2px rgb(15 23 42 / 0.05));
  }
  .lg-input[data-invalid] {
    box-shadow:
      inset 0 1px 0 var(--ui-control-highlight, rgb(255 255 255 / 0.9)),
      inset 0 0 0 1.5px var(--ui-danger, #dc2626);
  }
  .lg-input[data-invalid]:focus-within {
    box-shadow:
      inset 0 0 0 2px var(--ui-danger, #dc2626),
      0 0 0 4px color-mix(in srgb, var(--ui-danger) 16%, transparent);
  }
  .lg-input[data-disabled] {
    cursor: not-allowed;
    opacity: 0.5;
  }
  .lg-input__adornment {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    color: var(--ui-muted, #6b7280);
  }
  .lg-input__adornment :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .lg-input__field {
    flex: 1 1 0%;
    min-width: 0;
    height: 100%;
    border: 0;
    padding: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-weight: 500;
    outline: none;
  }
  .lg-input__field::placeholder {
    font-weight: 400;
    color: var(--ui-muted, #6b7280);
  }
  .lg-input__field:disabled {
    cursor: not-allowed;
  }
  .lg-input__clear {
    display: inline-grid;
    width: 28px;
    height: 28px;
    flex-shrink: 0;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--ui-muted, #667085);
    cursor: pointer;
    outline: none;
    opacity: 0;
    scale: 0.8;
    pointer-events: none;
    transition:
      opacity 140ms ease,
      scale 160ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)),
      background-color 120ms ease,
      color 120ms ease;
  }
  .lg-input__clear[data-shown] {
    opacity: 1;
    scale: 1;
    pointer-events: auto;
  }
  .lg-input__clear:hover {
    background-color: var(--ui-surface-2, #f1f2f4);
    color: var(--ui-text, #171717);
  }
  .lg-input__clear:active {
    scale: 0.9;
  }
  .lg-input__clear:focus-visible {
    outline: 2px solid var(--ui-accent);
    outline-offset: 1px;
  }
  .lg-input__clear svg {
    width: 1rem;
    height: 1rem;
  }
  .lg-input__error {
    margin: 0;
    padding-left: 4px;
    color: var(--ui-danger, #dc2626);
    font-size: 0.8125rem;
    line-height: 1.3;
    animation: input-error-in 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)) both;
  }
  @keyframes input-error-in {
    from {
      opacity: 0;
      transform: translateY(-3px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .lg-input,
    .lg-input__clear {
      transition-duration: 100ms !important;
    }
    .lg-input__clear[data-shown] {
      scale: 1;
    }
    .lg-input__error {
      animation-name: input-error-fade;
    }
    @keyframes input-error-fade {
      from {
        opacity: 0;
      }
    }
  }
</style>
