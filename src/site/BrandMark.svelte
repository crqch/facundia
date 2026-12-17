<script lang="ts">
  const uid = $props.id()
</script>

<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
  <defs>
    <linearGradient id="{uid}-bevel" x1="8" y1="2" x2="56" y2="62" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#535e73" />
      <stop offset="0.32" stop-color="#2c3445" />
      <stop offset="0.72" stop-color="#171d29" />
      <stop offset="1" stop-color="#0d111a" />
    </linearGradient>
    <linearGradient id="{uid}-face" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#2f3747" />
      <stop offset="0.48" stop-color="#1c222f" />
      <stop offset="1" stop-color="#0f141e" />
    </linearGradient>
    <linearGradient id="{uid}-rim" x1="4" y1="3" x2="58" y2="60" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.34" />
      <stop offset="0.45" stop-color="#cdd9ec" stop-opacity="0.1" />
      <stop offset="1" stop-color="#ffffff" stop-opacity="0.06" />
    </linearGradient>
    <radialGradient id="{uid}-halo" cx="46.6" cy="18.3" r="11" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#3bb7ff" stop-opacity="0.52" />
      <stop offset="0.45" stop-color="#0a84ff" stop-opacity="0.22" />
      <stop offset="1" stop-color="#0a84ff" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="{uid}-groove" x1="17" y1="15" x2="40" y2="50" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#05080f" stop-opacity="0.9" />
      <stop offset="0.55" stop-color="#0d121d" stop-opacity="0.45" />
      <stop offset="1" stop-color="#8da2c4" stop-opacity="0.36" />
    </linearGradient>
    <linearGradient id="{uid}-glyph" x1="18" y1="15" x2="39" y2="49" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffffff" />
      <stop offset="0.58" stop-color="#eef3f9" />
      <stop offset="1" stop-color="#d7e1ef" />
    </linearGradient>
    <linearGradient id="{uid}-glyph-edge" x1="18" y1="15" x2="39" y2="49" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.95" />
      <stop offset="0.65" stop-color="#dce7f6" stop-opacity="0.35" />
      <stop offset="1" stop-color="#9fb5d6" stop-opacity="0.65" />
    </linearGradient>
    <linearGradient id="{uid}-socket" x1="42" y1="13.5" x2="51.5" y2="23" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#070b14" />
      <stop offset="1" stop-color="#69a5e8" stop-opacity="0.55" />
    </linearGradient>
    <radialGradient id="{uid}-orb" cx="46.6" cy="18.3" r="4.1" fx="46.3" fy="18" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#d6f8ff" />
      <stop offset="0.28" stop-color="#48c2ff" />
      <stop offset="0.68" stop-color="#0d82f8" />
      <stop offset="1" stop-color="#074bb8" />
    </radialGradient>
    <radialGradient id="{uid}-orb-core" cx="46.6" cy="18.3" r="2.3" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.95" />
      <stop offset="0.55" stop-color="#7ce5ff" stop-opacity="0.45" />
      <stop offset="1" stop-color="#0a84ff" stop-opacity="0" />
    </radialGradient>
    <filter id="{uid}-shadow" x="13" y="11" width="31" height="43" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feDropShadow dx="0" dy="1" stdDeviation="0.85" flood-color="#04070e" flood-opacity="0.72" />
    </filter>
    <path
      id="{uid}-letter"
      d="M19.5 14.8H37.2C38.3 14.8 39.2 15.7 39.2 16.8V19.6C39.2 20.7 38.3 21.6 37.2 21.6H26.2C25.4 21.6 24.8 22.2 24.8 23V27.6C24.8 28.4 25.4 29 26.2 29H35.1C36.2 29 37.1 29.9 37.1 31V33.6C37.1 34.7 36.2 35.6 35.1 35.6H26.2C25.4 35.6 24.8 36.2 24.8 37V47.3C24.8 48.4 23.9 49.3 22.8 49.3H19.5C18.4 49.3 17.5 48.4 17.5 47.3V16.8C17.5 15.7 18.4 14.8 19.5 14.8Z"
    />
  </defs>

  <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="15.5" fill="url(#{uid}-bevel)" />
  <rect x="3" y="3" width="58" height="58" rx="13.25" fill="url(#{uid}-face)" stroke="url(#{uid}-rim)" stroke-width="0.95" />
  <rect x="1.1" y="1.1" width="61.8" height="61.8" rx="15.15" stroke="#ffffff" stroke-opacity="0.16" stroke-width="0.7" />

  <circle cx="46.6" cy="18.3" r="11" fill="url(#{uid}-halo)" />

  <g transform="translate(0.45 0.5)">
    <use href="#{uid}-letter" stroke="url(#{uid}-groove)" stroke-width="2.2" stroke-linejoin="round" />
  </g>
  <use href="#{uid}-letter" stroke="#080c14" stroke-width="2" stroke-linejoin="round" />
  <use href="#{uid}-letter" fill="url(#{uid}-glyph)" stroke="url(#{uid}-glyph-edge)" stroke-width="0.65" filter="url(#{uid}-shadow)" />

  <circle cx="46.6" cy="18.3" r="4.9" fill="#090e18" stroke="url(#{uid}-socket)" stroke-width="0.8" />
  <circle cx="46.6" cy="18.3" r="3.8" fill="url(#{uid}-orb)" />
  <circle cx="46.6" cy="18.3" r="2.3" fill="url(#{uid}-orb-core)" />
  <circle cx="46.6" cy="18.3" r="3.6" stroke="#a6e8ff" stroke-opacity="0.55" stroke-width="0.5" />
  <ellipse cx="45.3" cy="16.9" rx="0.95" ry="0.62" transform="rotate(-32 45.3 16.9)" fill="#ffffff" fill-opacity="0.88" />
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
