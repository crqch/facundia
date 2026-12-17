# Changelog

## 0.1.0-beta (2026-12-17)

First public beta of Facundia, a standalone Svelte 5 component kit distributed as a
shadcn-svelte registry.

### Components

- 21 documented components plus a shared core: Button, Action Button, Tabs, Badge, Slide to
  Confirm, Card, Slider, Switch, Checkbox, Select, Button Group, Dropdown Menu, Popover, Menu,
  Search, Input, Dialog, Accordion, Toast, Date Reel, Carousel, and Counter.
- Tonal controls with soft gradient fills, luminous gradient rims, state layers and quick
  CSS-only motion (120–260 ms ease-out).
- Frosted cards, dialogs, popovers, menus, selects and toasts with reduced-transparency and
  lite-mode fallbacks. Cards carry a subtle grain texture; controls stay clean.
- Accessible keyboard and pointer interactions, including drag-to-select, scrubbed tabs,
  focus trapping in dialogs, and reduced-motion support.

### Registry and docs

- shadcn-svelte registry with 24 items (`facundia` core, 22 component items and `facundia-all`),
  installed under `$lib/components/ui/facundia/`.
- Documentation site with live demos, copyable source, props tables, component catalogue and a
  custom mobile docs picker.
- Light and dark themes, self-hosted Geist typography, and a responsive layout from 320 px up.

### Known limitations

- Beta API: props, visuals and behaviour may change between releases.
- Compatibility-only props (`tint`, `pull`, `tempo`, `blur`, `optics`, and similar) are accepted
  but have no visual effect.
