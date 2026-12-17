<script module lang="ts">
export const REEL = {
  stepDur: 130,
  stagger: 90,
  ease: [0.35, -0.02, 0.43, 1] as const,
  sideScale: 0.7,
  sideOffset: 0.52,
  sideOpacity: 0.17,
  centerScale: 0.9,
  centerBlur: 0.042,
  anticDur: 100,
  anticScale: 0.94,
  anticLift: 0.125,
  landDur: 740,
  landPeak: 1.03,
} as const
</script>

<script lang="ts">
// Counter — displays a formatted number with tabular figures. Value changes fade and
// settle in over 180 ms; no rolling drums, blur, scale bounces or frame loops.

export type CounterProps = {
  value: number
  follow?: boolean
  locales?: Intl.LocalesArgument
  format?: Intl.NumberFormatOptions
  class?: string
}

let { value, follow, locales, format, class: className = '' }: CounterProps = $props()
void follow
const text = $derived(new Intl.NumberFormat(locales, format).format(value))
</script>

<span class={`lg-counter ${className}`} style="font-variant-numeric:tabular-nums;white-space:nowrap">
  {#key text}
    <span class="lg-counter__value">{text}</span>
  {/key}
</span>

<style>
  .lg-counter {
    display: inline-block;
  }
  .lg-counter__value {
    display: inline-block;
    animation: counter-in 180ms var(--ui-ease, cubic-bezier(0.23, 1, 0.32, 1)) both;
  }
  @keyframes counter-in {
    from {
      opacity: 0;
      transform: translateY(5px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .lg-counter__value {
      animation-name: counter-fade;
      animation-duration: 120ms;
    }
    @keyframes counter-fade {
      from {
        opacity: 0;
      }
    }
  }
</style>
