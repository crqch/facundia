# Facundia

<a href="https://facundia.crqch.dev/"><img src="assets/demo.gif" alt="Facundia components in action" /></a>

Demo website: [facundia.crqch.dev](https://facundia.crqch.dev/) · Source: [github.com/crqch/facundia](https://github.com/crqch/facundia) · Current release: **0.1.0-beta**

A fast, tidy Svelte 5 UI kit between **Material structure** and **Apple-style material**,
distributed as a **shadcn-svelte registry** instead of a separate npm package. Add the
components with the `shadcn-svelte` CLI and they land in your project as editable source under
`$lib/components/ui/facundia`.

Motion is quick and purposeful: short CSS transitions, no fullscreen ripples or page leans,
no spring-driven control motion and no morphing (DateReel's wheel physics is a quiet,
critically damped snap).

> **Beta.** This is an early, standalone kit; its API, visuals and behaviour may change
> between releases. Effect-only props such as `tint`, `blur` and `optics` are accepted and
> ignored.

## What shadcn-svelte requires

Facundia is a **component registry**, not a package. To add it, your project needs what any
shadcn-svelte project has:

- **Svelte 5** (runes) and **Tailwind CSS v4**.
- A shadcn-svelte project initialized with `npx shadcn-svelte@latest init`. That creates:
  - **`components.json`** at the project root with `tailwind.css`, `tailwind.baseColor`,
    `typescript` and `aliases` (`components`, `ui`, `utils`, `hooks`, `lib`). Facundia installs
    under your `ui` alias (`$lib/components/ui/facundia/` by default), so it never collides with
    shadcn-svelte's own `button`, `dialog` or `select` folders.
  - **`cn()`** in your utils alias and a Tailwind v4 CSS entry.
  - **Path aliases** (`$lib`) in `tsconfig.json`/`jsconfig.json` and `svelte.config.js` — the
    CLI uses them to resolve `aliases` and place files.
- The **shadcn-svelte CLI** (`npx shadcn-svelte@latest add <item-url>`). It fetches JSON that
  conforms to the [registry-item schema](https://shadcn-svelte.com/docs/registry/registry-item-json).
- No extra runtime dependencies: the components are plain Svelte 5 + CSS. Tailwind classes are
  optional (pass them through `class`), and `shadcn-svelte` itself is only a dev tool here.

The registry is generated from [`registry.json`](./registry.json) by
`bun run registry:build` (the `shadcn-svelte registry build` command) into
[`public/r/`](./public/r): `index.json` plus one `<item>.json` per component, with the docs
site serving it at `/r/`. Each item declares its files, targets and `registryDependencies`
(component items depend on `local:facundia`, the shared core).

## Install

Anywhere the docs site is running (locally `http://localhost:5173`, or your deployed origin),
the registry is served at `/r/`:

```bash
# every component + shared core + styles.css
npx shadcn-svelte@latest add <docs-origin>/r/facundia-all.json

# or one component (the shared core installs automatically)
npx shadcn-svelte@latest add <docs-origin>/r/button.json
npx shadcn-svelte@latest add <docs-origin>/r/select.json
```

Locally: `bun run dev`, then use `http://localhost:5173/r/facundia-all.json`.

What gets installed under `$lib/components/ui/facundia/`:

```
facundia/
  styles.css                   shared tokens, surfaces and base component CSS
  Layer.svelte, engine.ts, …  shared helpers (the `facundia` core item)
  index.ts                    core exports (also imports ./styles.css)
  button/
    index.ts                  exports Button and its prop types (imports ../styles.css)
  tabs/index.ts
  select/index.ts
  …                           one folder per component
  Button.svelte, Tabs.svelte, …   component source files
```

Use them from your own code like any shadcn-svelte component:

```svelte
<script lang="ts">
  import { Tabs } from '$lib/components/ui/facundia/tabs'
  import { Button } from '$lib/components/ui/facundia/button'

  let view = $state('week')
</script>

<Tabs
  aria-label="View"
  bind:value={view}
  options={[
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ]}
/>
<Button style="background: #0ea5e9; color: #fff">Save</Button>
```

Each component index exports its generic component name (`Button`, `Card`, `Select`, …) and
imports `../styles.css` so styles load with the component.
You can also import the stylesheet explicitly with
`import '$lib/components/ui/facundia/styles.css'`.

## What is inside

- **Core item (`facundia`):** `Layer`, `Swap`, `Reveal`, `Lens`, popup
  primitives (`PopupAnchor`, `PopupSurface`, `PopupText`, `createPopup`),
  `followSurface`, `setTempo`, `QUICK`, gather compatibility no-ops and the shared CSS.
- **Component items:** `button`, `action-button`, `tabs`, `badge`, `slide-to-confirm`, `card`,
  `range-slider`, `switch`, `checkbox`, `select`, `button-group`, `dropdown-menu`, `popover`,
  `menu`, `search`, `input`, `dialog`, `accordion`, `toast`, `date-reel`, `carousel`, `counter`
  — plus `facundia-all` for everything in one add.
- **No Sweep:** the old Sweep helper and page are removed; Gather helpers remain no-ops for
  compatibility.

## Materials, dark mode and tokens

- **Controls are tonal.** Buttons, tabs, selects, inputs and groups use soft gradient fills, a
  luminous gradient rim, a hairline border and hover/active state layers.
- **Elevated surfaces frost.** Cards, dialogs, popovers, menus, selects, dropdowns, search panels
  and toasts use `backdrop-filter` behind an `@supports` guard.
- **Fallbacks are automatic.** `prefers-reduced-transparency` and lite mode (`html[data-ui-lite]`,
  set for `saveData`, ≤ 2 CPU cores or ≤ 2 GB memory) switch frosted surfaces back to solid fills.
- **Dark mode follows shadcn-svelte.** The `.dark` class on `<html>` switches the `--ui-*` tokens
  and tone; `data-theme="dark"` / `data-theme="light"` also work, and with neither set it follows
  `prefers-color-scheme`.
- **Tune with CSS variables.** Override `--ui-surface`, `--ui-surface-2`, `--ui-text`,
  `--ui-muted`, `--ui-border`, `--ui-accent`, `--ui-pill`, `--ui-material*` and
  `--ui-elevation-*` in your global CSS after `styles.css` to match your theme.

## Motion rules

- Hover / press / focus: state layers, colour and a subtle `scale(0.97)` press; 100–160 ms.
- Tabs: the selection pill glides to the new tab in 200 ms ease-out; press-and-drag across tabs
  scrubs the selection. Switch knob: 200 ms.
- Popovers, menus, selects and dropdowns: 170–180 ms scale + fade from the trigger edge
  (`transform-origin` set from the placed side and alignment); 120–130 ms exit. Select also
  supports press-and-drag to an option.
- Dialog: 220 ms scale-up from the centre over a 200 ms backdrop; 160 ms exit.
- Toasts: 180 ms slide/fade in, smooth flip as neighbours leave; default position `bottom-end`.
- Carousel: one 260 ms ease-out slide translation with soft CSS edge fades; autoplay pauses
  under reduced motion.
- Slide-to-confirm: 180 ms thumb/fill transitions, drawn check, and a quiet glint sweeping the
  idle label (paused while dragging or with reduced motion).
- Counter: 180 ms fade/settle when the value changes.
- Button group: icon `reveal` words appear as a 160 ms tooltip under (or beside) the item
  without shifting layout.
- `prefers-reduced-motion` removes movement and keeps opacity/colour feedback.

## Development

```bash
bun install
bun run dev             # docs site + registry at http://localhost:5173/r
bun run check           # svelte-check
bun run registry:build  # rebuild public/r from registry.json + registry/wrappers
bun run build           # registry build + production site build into dist/
bun run preview         # preview the build
```

- Source components: `src/lib/ui/` (the docs demos import them through `src/lib/index.ts`).
- Registry definitions: `registry.json`, wrapper index files in `registry/wrappers/`.
- Registry output: `public/r/` (committed so the site serves it).
- Docs site: `src/site/`; when deployed, point `shadcn-svelte add` at `<site-origin>/r/<item>.json`.

## License

MIT. See [LICENSE](./LICENSE).
