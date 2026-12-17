/**
 * The documentation content. Plain data, no components: the site renders it, and the live
 * demos are the files in `./demos` (the code shown under a preview IS that file).
 *
 * The prose describes the components this kit exports and the registry commands that install them.
 */

import { registryAddCommand } from '../registry'

export type PropRow = { name: string; type: string; default?: string; description: string }

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'note'; text: string }
  | { type: 'warning'; text: string }
  | { type: 'demo'; id: string; title?: string }
  | { type: 'code'; code: string; title?: string }
  | { type: 'install'; title?: string }
  | { type: 'props'; rows: PropRow[] }
  | { type: 'when'; use: string[]; avoid: string[] }
  | { type: 'index' }

export type DocGroup = 'start' | 'components'

export type DocPage = {
  slug: string
  group: DocGroup
  title: string
  /** Components: the export you import (`Button`). */
  name?: string
  description: string
  /** The one verb that names what it does (Press, Merge, Travel, Flow, Drag). */
  verb?: string
  /** One line: the single thing this component does that the others don't. */
  signature?: string
  /** Shown first on the page and used as the card preview. */
  hero?: string
  blocks: Block[]
}

export const GROUPS: { id: DocGroup; title: string }[] = [
  { id: 'start', title: 'Get started' },
  { id: 'components', title: 'Components' },
]

export const VERSION = '0.1.0-beta'

const h = (text: string): Block => ({ type: 'h', text })
const p = (text: string): Block => ({ type: 'p', text })

const EVERY_PAGE: DocPage[] = [
  // ── Get started ────────────────────────────────────────────────────────────
  {
    slug: 'introduction',
    group: 'start',
    title: 'Introduction',
    description: 'Svelte 5 UI components between Material clarity and Apple-style surfaces, distributed as a shadcn-svelte registry. Add them with the shadcn-svelte CLI: the source lands in your project, yours to edit.',
    blocks: [
      p(
        'Facundia is a set of Svelte 5 UI components between Material structure and Apple-style material: tonal controls, restrained frosted surfaces and purposeful motion. Each does one thing the others don\'t. It is a shadcn-svelte registry: `npx shadcn-svelte@latest add <origin>/r/facundia-all.json` copies the components, styles and helpers into `$lib/components/ui/facundia`, so you import and edit them like your own shadcn components, with no separate UI package to install.',
      ),
      { type: 'index' },
      h('How it works'),
      {
        type: 'list',
        items: [
          '**Tonal surfaces.** Controls use soft gradient fills, a luminous gradient rim, a soft shadow and a Material-style hover/press state layer. Cards, dialogs, popovers and toasts add a restrained frosted material where the browser supports it, with solid fallbacks for reduced transparency and low-power devices.',
          '**Purposeful motion.** State changes use short ease-out transitions (120–260 ms) for press feedback, sliding selection pills, origin-aware popups, drawn checks and quiet layout changes. No springs, morphing, page leans or fullscreen ripples.',
          '**Standard tools.** Everything is CSS, SVG and semantic DOM; any modern browser renders it with nothing extra to install.',
          '**Your source.** Components are plain `.svelte` files installed under `$lib/components/ui/facundia`. Style them with CSS variables, class names or your own stylesheet.',
        ],
      },
      h('Browser support'),
      p(
        'Any current desktop or mobile browser works; nothing beyond standard CSS and Svelte 5 is required. With `prefers-reduced-motion` transitions drop their movement and keep opacity and colour feedback. With `prefers-reduced-transparency`, or when lite mode is on (`[data-ui-lite]`), frosted surfaces become solid.',
      ),
      h('Works beside shadcn-svelte'),
      p(
        'Facundia installs into its own `facundia/` folder under your `ui` alias, so it never collides with shadcn-svelte\'s own `button`, `dialog` or `select`. It needs no Tailwind classes, only the project scaffolding shadcn-svelte already creates (`components.json`, aliases and a CSS entry). Dark mode follows the `.dark` class that shadcn-svelte toggles, as well as `data-theme="dark"`.',
      ),
      h('The one rule'),
      p(
        'Components accept `material`, `tint`, `blur` and `optics` where relevant. Effect-only props such as `tint`, `blur` and `optics` are accepted and ignored, while `material` is available on controls and elevated surfaces.',
      ),
    ],
  },
  {
    slug: 'installation',
    group: 'start',
    title: 'Installation',
    description: 'Add the components to a shadcn-svelte project with the CLI, or copy the files by hand, then import them from $lib/components/ui/facundia.',
    blocks: [
      {
        type: 'warning',
        text: 'This library is an experiment. Its API, visuals and behaviour may change between releases.',
      },
      h('What you need'),
      {
        type: 'list',
        items: [
          'A Svelte 5 project with Tailwind CSS v4 and shadcn-svelte initialized. Run `npx shadcn-svelte@latest init` if you have not yet. That creates `components.json`, the `cn` utility and your global stylesheet.',
          'A `ui` alias in `components.json` (the default is `$lib/components/ui`). Facundia installs at `<ui>/facundia/`, with shared helpers and CSS at the root and one subfolder per component.',
          'A `tsconfig.json` (or `jsconfig.json`) so the CLI can resolve your path aliases.',
          'Any modern browser; nothing beyond standard CSS and Svelte 5 is needed.',
        ],
      },
      h('What components.json gives the CLI'),
      p(
        'The shadcn-svelte CLI is configured entirely by `components.json`. If `shadcn-svelte init` made it for you, you do not need to touch it.',
      ),
      {
        type: 'code',
        title: 'components.json',
        code: `{
  "$schema": "https://shadcn-svelte.com/schema.json",
  "tailwind": { "css": "src/routes/layout.css", "baseColor": "neutral" },
  "aliases": {
    "components": "$lib/components",
    "ui": "$lib/components/ui",
    "utils": "$lib/utils",
    "hooks": "$lib/hooks",
    "lib": "$lib"
  },
  "typescript": true,
  "registry": "https://shadcn-svelte.com/registry"
}`,
      },
      { type: 'install', title: 'Add every component' },
      p(
        'The command reads the registry, downloads every component plus the shared `facundia` core and `styles.css`, and writes them into `$lib/components/ui/facundia/`. Do not edit files inside `public/r/`; they are generated from `registry.json` by `bun run registry:build`.',
      ),
      h('Quick example'),
      {
        type: 'code',
        title: 'toolbar.svelte',
        code: `<script lang="ts">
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
<Button style="background: #0ea5e9; color: #fff">
  Save
</Button>`,
      },
      h('Add one component'),
      p(
        'Every component is its own registry item and depends on the shared `facundia` core, so you can add just the pieces you need. Pass the item URL to the CLI:',
      ),
      {
        type: 'code',
        title: 'terminal',
        code: `${registryAddCommand('button')}
${registryAddCommand('select')}`,
      },
      p(
        'Each component index imports `../styles.css`, so the shared tokens and base styles load with the component. You can also import the stylesheet once explicitly in your root layout: `import \'$lib/components/ui/facundia/styles.css\'`.',
      ),
      h('By hand'),
      p(
        'The source lives in `src/lib/ui/` in the repository and the built registry JSON files are in `public/r/`. To copy files without the CLI, copy the item JSON contents (or the source files) into `$lib/components/ui/facundia/`, keeping shared helpers at the root and each component\'s `index.ts` in its own folder (`facundia/button/index.ts`, `facundia/select/index.ts`, and so on).',
      ),
      h('Dark mode and tokens'),
      p(
        'Facundia follows the `.dark` class that shadcn-svelte (mode-watcher) toggles on `<html>`, and also accepts `data-theme="dark"` or `data-theme="light"`. With neither set it follows `prefers-color-scheme`. Override the `--ui-*` variables in your global CSS after importing `styles.css` to match your own theme: `--ui-surface`, `--ui-surface-2`, `--ui-text`, `--ui-muted`, `--ui-border`, `--ui-accent`, `--ui-pill` and the `--ui-material*` tokens. Use the `theme` prop on form controls to force light or dark in a local area.',
      ),
      h('Server-side rendering'),
      p(
        'Client work happens only in `$effect`, which does not run on the server, so importing and rendering the components in SvelteKit is safe. The CSS is complete on first paint.',
      ),
    ],
  },
  {
    slug: 'layout',
    group: 'start',
    title: 'Building a screen',
    description: 'The rules for a tidy screen: where components go, one height per row, icons, gaps, and a list to check before you finish.',
    blocks: [
      p(
        'Each component page shows one component on its own. A real screen holds many at once, and the layout is yours: panels, grid and spacing are your own plain markup. The heights and the 8 px gaps are the kit\'s and always hold.',
      ),
      h('Components on controls, quiet panels'),
      p(
        'Buttons, a toolbar, tabs, a slider and a menu are components. The panels that hold them (a sidebar, an inspector, a timeline) are plain elements with your own background and border. `Card` is a simple content card, never a layout box. Keep `ActionButton` to one per screen, for the action the screen exists for.',
      ),
      h('Keep surfaces quiet'),
      p(
        'Controls use solid white or dark fills with a hairline border; elevated surfaces such as cards, dialogs, popups and toasts add a soft frosted material. Use `style` or `class` with your own `background` and `color` when a control needs a brand colour. Effect-only props like `tint`, `blur` and `optics` are accepted for API compatibility and ignored.',
      ),
      h('One height per row'),
      {
        type: 'list',
        items: [
          'A 40 px row: `Button`, `ActionButton`, `ButtonGroup` and `Tabs` at `md` (their default), `SlideToConfirm` at `sm`.',
          'A 48 px row: the same four at `lg`, `SlideToConfirm` at `md`, and `Select` and `Search`, which are 48 px and take no `size`.',
          'A compact 32 px row: `Button`, `ActionButton` and `ButtonGroup` at `sm`. `Tabs` at `sm` is 36 px.',
          '`Switch` (22, 26, 32 px) and `Checkbox` (18, 22, 28 px) sit centred in the row.',
        ],
      },
      h('Icons for actions, words for choices'),
      p(
        'The kit ships no icons: install an icon set before you build a toolbar. Transport and editing actions (play, skip, undo, redo, split, zoom) are icons, each with an `aria-label`. Choices the user reads (tabs, options, the main call to action) stay words. `Button` takes its icon as a snippet; the component sizes it, so never set its size.',
      ),
      h('Group with space, on one scale'),
      {
        type: 'list',
        items: [
          'Without a scale of your own, start here: 8 px between the controls of a row, 12 px between rows, 16 px of padding inside a panel, 12 px between panels.',
          'Related actions that belong together go into one `ButtonGroup`; otherwise keep 8 px or more between separate buttons.',
          'Every label, value and control of a panel sits on the panel\'s two edges: the label on the leading edge, the value on the trailing one.',
        ],
      },
      h('Before you finish'),
      {
        type: 'list',
        items: [
          'Two values of `size` in one row, or a height set by hand on a control → one `size` for the row: 40 or 48 px.',
          'Two separate buttons under 8 px apart → a `ButtonGroup`, or more space.',
          '`Card` around a sidebar, an inspector or the whole page → a plain panel.',
          'A custom brand colour on a control → pass `style` or a class; no visual-effect props are needed.',
          'A panel shorter than its column → let it fill the column and scroll inside itself.',
        ],
      },
    ],
  },
  {
    slug: 'ai',
    group: 'start',
    title: 'For AI agents',
    description: 'Machine-readable docs, so assistants add the real components from the shadcn-svelte registry instead of re-inventing them.',
    blocks: [
      p(
        'The site publishes `llms.txt` at the root: a compact index of every component, its exports and the registry commands. Point your assistant at it before it writes any UI. The live docs serve the shadcn-svelte registry under `/r/`: `/r/index.json` lists every item and `/r/<name>.json` holds its files.',
      ),
      h('What the site publishes'),
      {
        type: 'list',
        items: [
          '`/llms.txt`: the prerequisites, registry add commands, and one line for every component and utility.',
          'This docs site: every page has the live demo, the usage snippet and the props table an agent needs.',
          '`/r/index.json` and `/r/<name>.json`: shadcn-svelte registry items that the CLI installs into `$lib/components/ui/facundia`.',
          '`src/lib/ui/` in the repository: the exact source the docs describe.',
        ],
      },
      h('A prompt that works'),
      {
        type: 'code',
        title: 'prompt',
        code: `Add a button that shows Deploying… then Deployed ✓.
Use Facundia in this shadcn-svelte project (see /llms.txt):
add the Action Button from the Facundia registry with shadcn-svelte,
import it from $lib/components/ui/facundia/action-button, and change the look
only through props and CSS classes.`,
      },
      p(
        'The kit\'s props are the API. An assistant that needs a different size or colour should pass the prop that already exists, not rewrite the stylesheet.',
      ),
    ],
  },

  // ── Components ─────────────────────────────────────────────────────────────
  {
    slug: 'button',
    group: 'components',
    title: 'Button',
    name: 'Button',
    description: 'A button with a soft gradient fill, luminous gradient rim, state-layer hover and a small press scale. Use style or a class for your own colour.',
    verb: 'Press',
    signature: 'A tonal button with a gradient rim, quick hover, press and focus feedback.',
    hero: 'button-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'One action: a call to action, a toolbar button, a link that looks like a button.',
          'The default action on a screen, or a toolbar button.',
        ],
        avoid: [
          'An async action whose result should show on the button: use ActionButton.',
          'Choosing between options: use Tabs.',
          'Every button of a dense form: keep the styled button for the action that matters.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: 'Return a promise from `onclick` and the button stays pending until it settles: it ignores further presses and says so to screen readers. The pending state is announced in a live region.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'page.svelte',
        code: `<script lang="ts">
  import { Button } from '$lib/components/ui/facundia/button'
</script>

<Button>Get started</Button>
<Button material="tinted" style="background: #0ea5e9; color: #fff">
  Save
</Button>
<Button href="/docs">Read the docs</Button>`,
      },
      h('Examples'),
      {
        type: 'demo',
        id: 'button-props',
        title: 'Every prop, side by side',
      },
      p(
        'One row per prop: `material` (`tinted` keeps your own background), `tint` across five accepted values with no visual effect, the four `size` steps, and `icon` with `iconPosition`. Buttons stay in place: hover and press use a state layer and a subtle 0.97 scale.',
      ),
      p(
        'Any background or border you pass with `style` or a class stays on the host, so brand colours work without extra props.',
      ),
      p(
        '`tint`, `pull` and `tempo` are accepted for API compatibility and have no visual effect.',
      ),
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'children', type: 'Snippet', description: 'The label, and the button\'s accessible name.' },
          { name: 'material', type: "'clear' | 'tinted'", default: "'clear'", description: '`clear` uses the default tonal surface (and its hover/active state layers); `tinted` keeps your own `background` and colour.' },
          { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: 'Height 32, 40, 48 or 64 px.' },
          { name: 'icon', type: 'Snippet', description: 'An icon element. The component sizes it.' },
          { name: 'iconPosition', type: "'start' | 'end'", default: "'end'", description: 'Which side the icon sits on.' },
          { name: 'tint', type: 'number', default: '0.6', description: 'Kept for API compatibility; ignored.' },
          { name: 'pull', type: 'boolean', default: 'true', description: 'Kept for API compatibility; buttons always stay in place.' },
          { name: 'tempo', type: "'default' | 'quick'", default: 'page tempo', description: 'Kept for API compatibility; ignored.' },
          { name: 'href', type: 'string', description: 'Render a link instead of a button.' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the button.' },
          { name: 'onclick', type: '(event: MouseEvent) => unknown', description: 'Return a promise to stay pending until it settles.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A real `<button>` (or a real `<a>` with `href`): focus, Enter and Space work as usual.',
          'The surface layer is `aria-hidden`; only your label is announced.',
          'Icon-only buttons need an `aria-label`.',
        ],
      },
    ],
  },
  {
    slug: 'action-button',
    group: 'components',
    title: 'Action Button',
    name: 'ActionButton',
    description: 'A button for one async action. Idle shows a label and arrow; pending shows a spinner; success shows a label and check.',
    verb: 'Confirm',
    signature: 'One async action with clear idle, pending and success states.',
    hero: 'action-button-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'One async commit whose result belongs on the button: Deploy, Publish, Add to cart, Subscribe.',
          'Actions that stay done: the merged "Deployed ✓" is the new state of the page.',
        ],
        avoid: [
          'Plain links and instant actions: use Button.',
          'Toggling back and forth between two states: use Tabs.',
          'More than one per screen: keep one primary async action per view.',
        ],
      },
      { type: 'install' },
      h('Usage'),
      {
        type: 'code',
        title: 'publish.svelte',
        code: `<script lang="ts">
  import { ActionButton } from '$lib/components/ui/facundia/action-button'

  const deploy = () => new Promise((done) => setTimeout(done, 1400))
</script>

<ActionButton
  material="tinted"
  style="background: #0a6cff; color: #fff"
  pendingLabel="Deploying"
  successLabel="Deployed"
  onAction={deploy}
>
  Deploy to production
</ActionButton>`,
      },
      h('The flow'),
      {
        type: 'list',
        items: [
          '**Idle.** The label and arrow sit in one solid button.',
          '**Press.** The button enters its pending state immediately; the arrow becomes a spinner.',
          '**Pending.** `pendingLabel` replaces the label and a spinner turns until the promise from `onAction` settles.',
          '**Success.** `successLabel` and a check appear. It stays successful unless you set `resetAfter`.',
          '**Error.** If `onAction` throws, the button returns to idle, `errorLabel` takes the label\'s place until the next press, and `onActionError` gets the error.',
          '**Start over.** Change `resetKey` and the button returns to idle from any state.',
        ],
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'children', type: 'Snippet', description: 'The idle label, and the button\'s accessible name.' },
          { name: 'onAction', type: '() => unknown', description: 'Required. Runs on press; return a promise to stay pending until it settles.' },
          { name: 'onActionError', type: '(error) => void', description: 'Called when `onAction` throws; the button returns to idle.' },
          { name: 'pendingLabel', type: 'string | Snippet', default: 'children', description: 'Label while `onAction` runs.' },
          { name: 'successLabel', type: 'string | Snippet', default: 'children', description: 'Label after it succeeds.' },
          { name: 'errorLabel', type: 'string | Snippet', default: 'children', description: 'Replaces the idle label after a failure, until the next press.' },
          { name: 'resetAfter', type: 'number', default: '0', description: 'Milliseconds before splitting off again after a success. `0` stays merged.' },
          { name: 'resetKey', type: 'unknown', description: 'Change it to return to idle; a running action\'s result is dropped.' },
          { name: 'material / size / tint', type: "'clear' | 'tinted' · 'sm' | 'md' | 'lg'", default: "'clear' · 'md'", description: 'As on Button.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A real `<button>`; Enter and Space run the action.',
          'Pending sets `aria-busy`; pending or done sets `aria-disabled` instead of `disabled`, so focus stays on the button.',
          'A `role="status"` region announces the pending and success labels.',
          'Reduced motion removes the label slide and icon scale; labels still crossfade and the check still appears.',
        ],
      },
    ],
  },
  {
    slug: 'tabs',
    group: 'components',
    title: 'Tabs',
    name: 'Tabs',
    description: 'A segmented control with a tonal track and a pill that slides to the selected option in 200 ms.',
    verb: 'Select',
    signature: 'The selected option gets a pill that glides to it.',
    hero: 'tabs-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'Two to five choices the user reads, where the current one should be obvious at a glance.',
          'A filter, a range or a view switch that changes what is on the page.',
        ],
        avoid: [
          'An action: use Button.',
          'A long list of options: use Select or Menu.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: 'Tabs is an ARIA tablist with a roving tab stop: the arrow keys move the selection, Home and End go to the ends. You can also press a tab and drag across the row to scrub the selection: the pill glides along with the pointer and settles on the tab where you release. `bind:value` keeps the selection in your state, or use `onValueChange`. The selected pill slides to the new tab in 200 ms with an ease-out curve; under reduced motion it moves instantly.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'range.svelte',
        code: `<script lang="ts">
  import { Tabs } from '$lib/components/ui/facundia/tabs'
  let range = $state('week')
</script>

<Tabs
  aria-label="Range"
  size="lg"
  bind:value={range}
  options={[
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ]}
/>`,
      },
      h('Examples'),
      {
        type: 'demo',
        id: 'tabs-vertical',
        title: 'Vertical, and with icons',
      },
      p(
        '`orientation="vertical"` stacks the tabs; icons sit beside their labels. A disabled option is skipped by the arrow keys.',
      ),
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'options', type: 'TabOption[]', description: 'Required. `{ value, label, icon?, disabled? }` for each tab.' },
          { name: 'value', type: 'string | null', description: 'The selected value; supports `bind:value`.' },
          { name: 'onValueChange', type: '(value) => void', description: 'Called when the selection changes.' },
          { name: 'aria-label', type: 'string', description: 'The tablist\'s accessible name.' },
          { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Side by side or stacked.' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '28, 32 or 40 px pill; the tablist is a little taller.' },
          { name: 'material', type: "'clear' | 'tinted'", default: "'clear'", description: 'Kept for API compatibility; the pill uses the surface token.' },
          { name: 'tint', type: 'number', description: 'Kept for API compatibility; ignored.' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the whole control.' },
          { name: 'name', type: 'string', description: 'Submits the selected value under this name with the form around it.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'One tab stop for the whole list; arrow keys move between tabs, Home and End jump to the ends.',
          'Each tab is a real `<button role="tab">` with `aria-selected`; the panels get `aria-labelledby`.',
          'The selection highlight is decorative and hidden from assistive technology.',
        ],
      },
    ],
  },
  {
    slug: 'badge',
    group: 'components',
    title: 'Badge',
    name: 'Badge',
    description: 'A small, static pill with a word and a dot. No sheen, marquee or animation.',
    verb: 'Label',
    signature: 'One short word in a quiet tonal pill.',
    hero: 'badge-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'One short word: New, Beta, Sale, Live (about six letters).',
          'A status on a card or an image, where a plain word would disappear.',
        ],
        avoid: [
          'A sentence, a status with a space, or a name: use a plain element of your own.',
          'A button: the badge is not interactive.',
        ],
      },
      { type: 'install' },
      h('Usage'),
      {
        type: 'code',
        title: 'card.svelte',
        code: `<script lang="ts">
  import { Badge } from '$lib/components/ui/facundia/badge'
</script>

<Badge style="background: #ea580c; color: #fff">New</Badge>`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'children', type: 'Snippet', description: 'The word. About six letters.' },
          { name: 'text', type: 'string', description: 'Alternative to children.' },
          { name: 'tint', type: 'number', default: '0.82', description: 'Kept for API compatibility; ignored.' },
          { name: 'dotColor', type: 'string', default: 'currentColor', description: 'Colour of the dot after the word.' },
          { name: 'speed', type: 'number', default: '0.4', description: 'Kept for API compatibility; ignored.' },
        ],
      },
      h('Accessibility'),
      p(
        'The badge is a small decorative pill around one word: keep it out of the tab order and out of buttons. The word is read once by assistive technology.',
      ),
    ],
  },
  {
    slug: 'slide-to-confirm',
    group: 'components',
    title: 'Slide to Confirm',
    name: 'SlideToConfirm',
    description: 'A slide-to-confirm track. Drag its thumb to the end to run one deliberate action; let go early and it glides back in 180 ms. A quiet glint sweeps across the idle label.',
    verb: 'Drag',
    signature: 'One deliberate action, behind a thumb you have to pull.',
    hero: 'slide-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'One action that cannot be undone by accident: pay, send, delete, stop.',
          'A phone-sized confirmation in place of a dialog.',
        ],
        avoid: [
          'Everyday actions: the drag is slower than a press on purpose.',
          'A form: use a button and a confirmation step.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: '`onConfirm` runs once the thumb reaches the end. Return a promise and the thumb stays pending until it settles; if it rejects, the thumb snaps back and `onConfirmError` gets the error. `resetAfter` returns the track to idle after a success. The idle label carries a quiet glint; it is hidden while dragging, pending or under reduced motion.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'delete.svelte',
        code: `<script lang="ts">
  import { SlideToConfirm } from '$lib/components/ui/facundia/slide-to-confirm'
</script>

<SlideToConfirm
  size="xl"
  pendingLabel="Deleting"
  successLabel="Deleted"
  resetAfter={2200}
  onConfirm={() => deleteProject()}
>
  Slide to delete
</SlideToConfirm>`,
      },
      h('Examples'),
      {
        type: 'demo',
        id: 'slide-compact',
        title: 'Compact, and mirrored in the track',
      },
      p(
        '`size="sm"` fits a 40 px row. `fill={false}` leaves the track bare. `mirror`, `hint` and `shimmer` are accepted for compatibility; there are no nudges, shimmer sweeps or mirror rims.',
      ),
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'children / text', type: 'Snippet | string', description: 'The instruction, written in the track and used as the slider\'s name.' },
          { name: 'onConfirm', type: '() => unknown', description: 'Required. Runs once the thumb reaches the end.' },
          { name: 'pendingLabel', type: 'string', description: 'Written beside the spinner while the promise runs.' },
          { name: 'successLabel', type: 'string', description: 'Written beside the check once it succeeds.' },
          { name: 'errorLabel', type: 'string', description: 'Replaces the instruction after a failure, until the next slide.' },
          { name: 'threshold', type: 'number', default: '0.85', description: 'Share of the track the thumb must pass before letting go confirms.' },
          { name: 'resetAfter', type: 'number', default: '0', description: 'Milliseconds after a success before the track opens again.' },
          { name: 'fill', type: 'boolean', default: 'true', description: '`false` leaves the track bare; the thumb pulls no fill behind it.' },
          { name: 'mirror', type: 'boolean', default: 'false', description: 'Kept for API compatibility; ignored.' },
          { name: 'hint / shimmer', type: 'boolean', default: 'true', description: 'Kept for API compatibility; ignored.' },
          { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: '40, 48, 56 or 96 px tall.' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the track.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A real `role="slider"`: the thumb is focusable and the arrow keys move it; End confirms.',
          'The label is the slider\'s accessible name, and pending and success are announced.',
          'Keyboard users never have to drag: End reaches the end in one press.',
        ],
      },
    ],
  },
  {
    slug: 'card',
    group: 'components',
    title: 'Card',
    name: 'Card',
    description: 'A soft frosted card with a hairline border and a gentle shadow. Your content sits on top.',
    verb: 'Hold',
    signature: 'A frosted elevated card that holds content neatly.',
    hero: 'card-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A small piece of content: a weather tile, a dashboard stat, a media card.',
          'A simple content surface over colour or motion.',
        ],
        avoid: [
          'A layout box: sidebars, inspectors and the page itself are plain panels.',
          'A full-screen overlay: use Dialog.',
        ],
      },
      { type: 'install' },
      h('Usage'),
      {
        type: 'code',
        title: 'card.svelte',
        code: `<script lang="ts">
  import { Card } from '$lib/components/ui/facundia/card'
</script>

<Card live tint={0.7} blur={4}>
  <div style="padding: 1.25rem">
    <p style="margin: 0; font-size: 1.5rem; font-weight: 600">16°</p>
    <p style="margin: 0.25rem 0 0; opacity: 0.65">Cloudy · Warsaw</p>
  </div>
</Card>`,
      },
      p(
        'The card is an elevated surface: where the browser supports `backdrop-filter` it renders a restrained frosted material, falling back to a solid fill under `prefers-reduced-transparency`, lite mode or low-power devices. `live`, `tint`, `blur` and `optics` are kept for API compatibility and add no effect.',
      ),
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'children', type: 'Snippet', description: 'The content. The card is the surface; padding and layout are yours.' },
          { name: 'material', type: "'clear' | 'tinted'", default: "'clear'", description: '`clear` uses the frosted material; `tinted` keeps your own background colour.' },
          { name: 'tint', type: 'number', default: '0.85 / 0.62', description: 'Kept for API compatibility; ignored.' },
          { name: 'blur', type: 'number', default: '10', description: 'Kept for API compatibility; ignored.' },
          { name: 'live', type: 'boolean', default: 'false', description: 'Kept for API compatibility; ignored.' },
          { name: 'optics', type: 'LayerOptics', description: 'Kept for API compatibility; ignored.' },
          { name: 'class', type: 'string', description: 'Classes on the host. The card takes its corner radius from the host.' },
        ],
      },
      h('Accessibility'),
      p(
        'The card is a plain `<div>`; it adds no role and no focus. Put the interactive element inside it and keep the card\'s own text in normal document order.',
      ),
    ],
  },
  {
    slug: 'range-slider',
    group: 'components',
    title: 'Slider',
    name: 'RangeSlider',
    description: 'A range slider built on a native input, with a solid filled track and a circular thumb that reacts on press.',
    verb: 'Slide',
    signature: 'A native range input with a solid filled track and a plain thumb.',
    hero: 'range-slider-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A value on a continuous scale: volume, brightness, opacity, zoom.',
          'A setting that is easier to feel than to type.',
        ],
        avoid: [
          'Precise values: use Input with a number type.',
          'Two states: use Switch.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: 'A visible native `<input type="range">` drives pointer, touch and keyboard support. The track fills with a solid accent colour and the thumb is a plain circle that scales slightly on press: no lens, swelling, glass or bounce.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'brightness.svelte',
        code: `<script lang="ts">
  import { RangeSlider } from '$lib/components/ui/facundia/range-slider'
  let brightness = $state(40)
</script>

<RangeSlider
  label="Brightness"
  bind:value={brightness}
  startIcon="moon"
  endIcon="sun"
  showValue
/>`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'value', type: 'number', description: 'The value; supports `bind:value`.' },
          { name: 'onValueChange', type: '(value: number) => void', description: 'Called on every change.' },
          { name: 'min / max / step', type: 'number', default: '0 / 100 / 1', description: 'The range and the step.' },
          { name: 'label', type: 'string', description: 'The label above the track.' },
          { name: 'color', type: 'string', description: 'Colour of the filled track. Defaults to the kit\'s blue.' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'The track and thumb size.' },
          { name: 'startIcon / endIcon', type: 'IconName | "none"', default: "'none'", description: 'Icons at the two ends. The kit draws them itself.' },
          { name: 'showValue', type: 'boolean', default: 'true', description: 'Show the current value beside the label.' },
          { name: 'restFrost', type: 'number', default: '1', description: 'Kept for API compatibility; ignored.' },
          { name: 'lensScale', type: 'number', default: '1', description: 'Kept for API compatibility; ignored.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A real `<input type="range">` (implicit `role="slider"`) with an accessible name and native keyboard and value semantics.',
          'Arrow keys step, Home and End jump to the ends, Page Up and Page Down move by a larger step.',
          'The label names the slider; the value is announced as it changes.',
        ],
      },
    ],
  },
  {
    slug: 'switch',
    group: 'components',
    title: 'Switch',
    name: 'Switch',
    description: 'An on/off toggle with a tonal track and a knob that slides across in 200 ms, stretching slightly while pressed.',
    verb: 'Flip',
    signature: 'A tonal track and a sliding knob that stretches on press.',
    hero: 'switch-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A setting that takes effect at once: notifications, public profile, reduce motion.',
          'A list of independent on/off rows.',
        ],
        avoid: [
          'Committing a choice: use Checkbox inside a form.',
          'Two named options: use Tabs.',
        ],
      },
      { type: 'install' },
      h('Usage'),
      {
        type: 'code',
        title: 'settings.svelte',
        code: `<script lang="ts">
  import { Switch } from '$lib/components/ui/facundia/switch'
  let on = $state(true)
</script>

<Switch
  bind:checked={on}
  label="Notifications"
  description="Banners and sounds"
/>`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'checked', type: 'boolean', description: 'The state; supports `bind:checked`.' },
          { name: 'onCheckedChange', type: '(checked: boolean) => void', description: 'Called when it flips.' },
          { name: 'label / description', type: 'string', description: 'The text beside the track.' },
          { name: 'color', type: 'string', description: 'Colour of the track while on. Defaults to the kit\'s blue.' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '22, 28 or 36 px tall.' },
          { name: 'labelSide', type: "'left' | 'right'", default: "'right'", description: 'Which side the label sits on.' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables it.' },
          { name: 'name', type: 'string', description: 'Submits with the form around it while on.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A real `<button role="switch">` with `aria-checked`; Space or Enter flips it.',
          'The label is wired to the control and reads as its name.',
          'The knob is `aria-hidden`; only the switch state is announced.',
        ],
      },
    ],
  },
  {
    slug: 'checkbox',
    group: 'components',
    title: 'Checkbox',
    name: 'Checkbox',
    description: 'A checkbox with a solid accent fill and a white check mark that draws itself in 160 ms. No glass cap, glints or pop animation.',
    verb: 'Tick',
    signature: 'A solid checkbox whose check draws in.',
    hero: 'checkbox-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A choice inside a form, where the value is read on submit.',
          'Several independent choices in a list.',
        ],
        avoid: [
          'A setting that applies at once: use Switch.',
          'One choice out of many: use a radio group or Select.',
        ],
      },
      { type: 'install' },
      h('Usage'),
      {
        type: 'code',
        title: 'login.svelte',
        code: `<script lang="ts">
  import { Checkbox } from '$lib/components/ui/facundia/checkbox'
  let remember = $state(true)
</script>

<Checkbox
  bind:checked={remember}
  label="Remember this device"
  name="remember"
/>`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'checked', type: 'boolean', description: 'The state; supports `bind:checked`.' },
          { name: 'onCheckedChange', type: '(checked: boolean) => void', description: 'Called when it changes.' },
          { name: 'label / description', type: 'string', description: 'The text beside the box.' },
          { name: 'color', type: 'string', description: 'Colour of the box while checked. Defaults to the kit\'s blue.' },
          { name: 'shape', type: "'rounded' | 'circle'", default: "'rounded'", description: 'The box shape.' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '18, 22 or 28 px box.' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables it.' },
          { name: 'name', type: 'string', description: 'Submits with the form around it while checked.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A real `<button role="checkbox">` with `aria-checked`; Space or Enter toggles it.',
          'The label is wired to the control; the mark is decorative.',
        ],
      },
    ],
  },
  {
    slug: 'select',
    group: 'components',
    title: 'Select',
    name: 'Select',
    description: 'A select with a tonal trigger and a frosted dropdown list that flips to stay on screen.',
    verb: 'Choose',
    signature: 'A tonal trigger and a frosted list that scales in from it.',
    hero: 'select-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A value of a form field, one among several: a blend mode, a role, a delivery speed.',
          'A list that should feel attached to the field it belongs to.',
        ],
        avoid: [
          'A few actions: use DropdownMenu.',
          'A longer action list with shortcuts, icons and separators: use Menu.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: 'Press the trigger and drag down to an option, then release to choose it; a plain click opens the list as usual. The list scales in from its trigger in 170 ms, clamped to the viewport and flipped if it would leave the screen. `bind:value` keeps the chosen value; an option with `disabled: true` stays visible and unreachable.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'delivery.svelte',
        code: `<script lang="ts">
  import { Select } from '$lib/components/ui/facundia/select'

  const options = [
    { value: 'standard', label: 'Standard' },
    { value: 'express', label: 'Express' },
    { value: 'same-day', label: 'Same day' },
    { value: 'pickup', label: 'Pickup (closed today)', disabled: true },
  ]
  let value = $state<string | null>(null)
</script>

<Select
  label="Delivery"
  placeholder="Choose a speed"
  {options}
  bind:value
/>`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'options', type: 'SelectOption[]', description: 'Required. `{ value, label, disabled? }` for each option.' },
          { name: 'value', type: 'string | null', description: 'The selected value; supports `bind:value`.' },
          { name: 'onValueChange', type: '(value: string | null) => void', description: 'Called when the selection changes.' },
          { name: 'label / placeholder', type: 'string', description: 'The field label and the text before a choice.' },
          { name: 'opening', type: "PopupOpening", default: "'stretch'", description: 'Kept for API compatibility; the list always scales in from the trigger, never morphs.' },
          { name: 'side / align', type: 'PopupSide / PopupAlign', default: "'bottom' / 'center'", description: 'Where the list opens.' },
          { name: 'tempo', type: "'default' | 'quick'", default: 'page tempo', description: 'Kept for API compatibility; the open/close timing is fixed at about 170 ms.' },
          { name: 'material', type: "'clear' | 'tinted'", default: "'clear'", description: 'Kept for API compatibility; the popup uses the frosted surface token.' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the control.' },
          { name: 'name', type: 'string', description: 'Submits the value under this name.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A real `role="combobox"` with `aria-expanded`, a `role="listbox"` and `role="option"` items.',
          'Arrow keys move, Enter chooses, Escape closes and returns focus to the trigger.',
          'The selected option is announced; a disabled option is skipped.',
        ],
      },
    ],
  },
  {
    slug: 'button-group',
    group: 'components',
    title: 'Button Group',
    name: 'ButtonGroup',
    description: 'Related actions in one compact segmented toolbar with state-layer hover and a small press scale.',
    verb: 'Group',
    signature: 'Related actions in one quiet segmented toolbar.',
    hero: 'button-group-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'Two to five related actions: a transport bar, a zoom pair, a split button.',
          'Related actions that belong together in one compact toolbar.',
        ],
        avoid: [
          'A single action: use Button or ActionButton.',
          'Choosing between values: use Tabs.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: 'The group is one toolbar with one tab stop and arrow keys between its items. Items can be words, icons (with a `reveal` word shown as a small label under the item in 160 ms on hover or focus; nothing shifts layout) or a mix; `ButtonGroupSeparator` and `ButtonGroupText` are the dividers and the read-only label.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'toolbar.svelte',
        code: `<script lang="ts">
  import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator, ButtonGroupText } from '$lib/components/ui/facundia/button-group'
</script>

<ButtonGroup aria-label="Zoom">
  <ButtonGroupItem aria-label="Zoom out">−</ButtonGroupItem>
  <ButtonGroupText>100%</ButtonGroupText>
  <ButtonGroupItem aria-label="Zoom in">+</ButtonGroupItem>
  <ButtonGroupSeparator />
  <ButtonGroupItem>Fit</ButtonGroupItem>
</ButtonGroup>`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Side by side or stacked.' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '32, 40 or 48 px tall; the items follow.' },
          { name: 'material', type: "'clear' | 'tinted'", default: "'tinted'", description: 'Kept for API compatibility; renders the same tonal surface.' },
          { name: 'tint', type: 'number', description: 'Kept for API compatibility; ignored.' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Stops every item; the group keeps its tab stop.' },
          { name: 'loop', type: 'boolean', default: 'true', description: 'Arrow keys wrap from the last item to the first.' },
          { name: 'item.reveal', type: 'string', description: 'An icon item\'s word: a small label under the item (beside it in a vertical group) on hover or focus, without moving the buttons.' },
          { name: 'item.disabled / item.href', type: 'boolean / string', description: 'Disable one item, or make it a link.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A `role="toolbar"` with a roving tab stop; arrow keys move between items.',
          'Icon items need an accessible name: `reveal` or `aria-label`.',
          'Dividers are `role="separator"`; the read-only text is not focusable.',
        ],
      },
    ],
  },
  {
    slug: 'dropdown-menu',
    group: 'components',
    title: 'Dropdown Menu',
    name: 'DropdownMenu',
    description: 'An action menu with keyboard shortcuts, separators, labels and destructive states, on a frosted popup surface.',
    verb: 'Open',
    signature: 'A frosted action menu that scales in from its trigger.',
    hero: 'dropdown-menu-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A few plain actions out of a button, or out of the three dots of a Button Group.',
          'A menu that should feel attached to the control that opened it.',
        ],
        avoid: [
          'A form value: use Select.',
          'A longer action list with icons, shortcuts and separators: use Menu.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: 'The list opens in 180 ms from the trigger edge and flips to stay in the viewport. `opening`, `tempo` and `material` are accepted for API compatibility; the list always uses a short scale-and-fade and never morphs.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'project.svelte',
        code: `<script lang="ts">
  import { DropdownMenu } from '$lib/components/ui/facundia/dropdown-menu'
  import type { DropdownMenuEntry } from '$lib/components/ui/facundia/dropdown-menu'

  const items: DropdownMenuEntry[] = [
    { id: 'rename', label: 'Rename', shortcut: '⌘R', onSelect: rename },
    { id: 'duplicate', label: 'Duplicate', shortcut: '⌘D', onSelect: duplicate },
    { type: 'separator' },
    { id: 'delete', label: 'Delete', destructive: true, onSelect: remove },
  ]
</script>

<DropdownMenu triggerLabel="Options" {items} />`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'items', type: 'DropdownMenuEntry[]', description: 'Actions, separators, labels or inline groups.' },
          { name: 'triggerLabel', type: 'string', description: 'The trigger\'s label when no custom trigger is given.' },
          { name: 'opening', type: "PopupOpening", default: "'stretch'", description: 'Kept for API compatibility; always scales in from the trigger.' },
          { name: 'side / align', type: 'PopupSide / PopupAlign', default: "'bottom' / 'center'", description: 'Where the menu opens.' },
          { name: 'tempo', type: "'default' | 'quick'", default: 'page tempo', description: 'Kept for API compatibility; ignored.' },
          { name: 'material / tint', type: "'clear' | 'tinted' / number", default: "'clear'", description: 'Kept for API compatibility; the popup uses the frosted surface token.' },
          { name: 'open', type: 'boolean', description: 'Controlled open state; supports `bind:open`.' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the trigger.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A `role="menu"` with `role="menuitem"` items; the trigger reports `aria-expanded`.',
          'Arrow keys move, Enter runs, Escape closes and returns focus to the trigger.',
          'Destructive items are marked `destructive`; they keep the same keyboard behaviour.',
        ],
      },
    ],
  },
  {
    slug: 'popover',
    group: 'components',
    title: 'Popover',
    name: 'Popover',
    description: 'A small frosted surface that opens next to its button, scaling in from the trigger in 180 ms and closing in about 130 ms.',
    verb: 'Open',
    signature: 'A frosted surface anchored to its trigger.',
    hero: 'popover-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A little more about one control, with the page still usable around it.',
          'A small form, a picker or a short list of choices.',
        ],
        avoid: [
          'A task the whole page waits for: use Dialog.',
          'A list of actions: use DropdownMenu.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: 'The popover stays anchored to its trigger, opens on the side you choose, clamps itself to the viewport and returns focus on Escape. The trigger keeps its shape and label in the accessibility tree.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'snooze.svelte',
        code: `<script lang="ts">
  import { Popover, PopoverClose } from '$lib/components/ui/facundia/popover'
  let picked = $state<string | null>(null)
</script>

<Popover
  triggerLabel={picked ?? 'Remind me'}
  title="Remind me"
  description="We will send one notification, then leave you alone."
  opening="morph"
>
  <PopoverClose onclick={() => (picked = 'In an hour')}>
    In an hour
  </PopoverClose>
  <PopoverClose onclick={() => (picked = 'Tomorrow morning')}>
    Tomorrow morning
  </PopoverClose>
</Popover>`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'triggerLabel', type: 'string', description: 'The trigger\'s label when no custom trigger is given.' },
          { name: 'triggerIcon', type: 'Snippet', description: 'An icon before the default trigger\'s label. Ignored with a custom `trigger`.' },
          { name: 'title / description', type: 'string | Snippet', description: 'The heading and the line under it.' },
          { name: 'children', type: 'Snippet<[{ close }]>', description: 'The body; `PopoverClose` closes it, or call `close()` yourself.' },
          { name: 'opening', type: "PopupOpening", default: "'morph'", description: 'Kept for API compatibility; the surface always scales in from the trigger, never morphs.' },
          { name: 'side / align', type: 'PopupSide / PopupAlign', default: "'bottom' / 'center'", description: 'Where the surface opens.' },
          { name: 'tempo', type: "'default' | 'quick'", default: 'page tempo', description: 'Kept for API compatibility; ignored.' },
          { name: 'open', type: 'boolean', description: 'Controlled open state; supports `bind:open`.' },
          { name: 'material / tint', type: "'clear' | 'tinted' / number", default: "'clear'", description: 'Kept for API compatibility; the surface uses the frosted token.' },
        ],
      },
      h('PopoverClose'),
      {
        type: 'props',
        rows: [
          { name: 'variant', type: "'quiet' | 'solid'", default: "'quiet'", description: 'A soft pill in the popover\'s tone, or the main action.' },
          { name: 'onclick', type: '(event: MouseEvent) => void', description: 'Runs on press, then the popover closes.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A `role="dialog"` surface labelled by its title, opened by a real button with `aria-expanded`.',
          'Escape closes it and returns focus to the trigger; focus moves into the panel when it opens.',
        ],
      },
    ],
  },
  {
    slug: 'menu',
    group: 'components',
    title: 'Menu',
    name: 'Menu',
    description: 'An action menu with shortcuts, groups, separators and destructive states, as a popup list or a standalone surface.',
    verb: 'Open',
    signature: 'A frosted action list that scales in from its trigger.',
    hero: 'menu-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A longer list of actions than a dropdown, or a menu that must open on a set side.',
          'Actions with icons, keyboard shortcuts, destructive states and separators.',
        ],
        avoid: [
          'A plain few actions: DropdownMenu is lighter.',
          'A form value: use Select.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: 'Items can be actions with optional icons, shortcuts and destructive styling, or separators; `standalone` renders the list in place when you already have your own trigger. `side`, `align` and `sideOffset` control where it appears. `opening` and `tempo` are accepted for compatibility; the popup always scales in from its trigger in 180 ms.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'actions.svelte',
        code: `<script lang="ts">
  import { Menu } from '$lib/components/ui/facundia/menu'
  import type { MenuItem } from '$lib/components/ui/facundia/menu'

  const items: MenuItem[] = [
    { id: 'duplicate', label: 'Duplicate', shortcut: '⌘D', onSelect: duplicate },
    { id: 'copy', label: 'Copy code', shortcut: '⌘C', onSelect: copy },
    { separator: true },
    { id: 'delete', label: 'Delete', destructive: true, onSelect: remove },
  ]
</script>

<Menu triggerLabel="Actions" {items} />`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'items', type: 'MenuItem[]', description: 'Actions and separators, with `label`, `icon`, `shortcut`, `destructive`, `disabled` and `onSelect`.' },
          { name: 'triggerLabel', type: 'string', description: 'The trigger\'s label when no custom trigger is given.' },
          { name: 'standalone', type: 'boolean', default: 'false', description: 'Render the list without a trigger.' },
          { name: 'opening', type: "PopupOpening", default: "'grow'", description: 'Kept for API compatibility; always scales in from the trigger.' },
          { name: 'side / align', type: 'PopupSide / PopupAlign', default: "'bottom' / 'start'", description: 'Where the menu opens.' },
          { name: 'tempo', type: "'default' | 'quick'", default: 'page tempo', description: 'Kept for API compatibility; ignored.' },
          { name: 'open', type: 'boolean', description: 'Controlled open state.' },
          { name: 'material / tint', type: "'clear' | 'tinted' / number", default: "'clear'", description: 'Kept for API compatibility; the popup uses the frosted surface token.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A `role="menu"` with `role="menuitem"` buttons and `role="separator"` dividers.',
          'Arrow keys move, Enter selects, and Escape closes and returns focus to the trigger.',
        ],
      },
    ],
  },
  {
    slug: 'search',
    group: 'components',
    title: 'Search',
    name: 'Search',
    description: 'A search field with optional layer buttons and a frosted dropdown of results.',
    verb: 'Find',
    signature: 'One field, optional layers, a simple result list.',
    hero: 'search-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'Search over more than one source: components, tokens, commands, people.',
          'A command palette that starts as a field in the page.',
        ],
        avoid: [
          'A simple filter field over a list already on the page: use Input.',
          'Picking one of a few values: use Select.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: 'Layer buttons sit at the end of the field; pick one to search only that layer. Results appear in a frosted dropdown that drops in over 160 ms as you type, and the highlighted row scrolls into view. `layers` takes static items or a `search` function per layer.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'search.svelte',
        code: `<script lang="ts">
  import { Search } from '$lib/components/ui/facundia/search'
  import type { SearchLayer } from '$lib/components/ui/facundia/search'

  const layers: SearchLayer[] = [
    {
      value: 'components',
      label: 'Components',
      items: [
        { value: 'button', label: 'Button', description: 'Press' },
        { value: 'tabs', label: 'Tabs', description: 'Select' },
      ],
    },
    {
      value: 'tokens',
      label: 'Tokens',
      items: [{ value: 'material', label: 'material', description: 'Frosted elevated surface' }],
    },
  ]
</script>

<Search
  label="Search"
  placeholder="Search components and tokens…"
  {layers}
  onSelect={(item) => open(item.value)}
/>`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'value', type: 'string', description: 'The query; supports `bind:value`.' },
          { name: 'layers', type: 'SearchLayer[]', description: 'Named sources with items and/or an async `search(query, signal)`.' },
          { name: 'options / items', type: 'SearchItem[]', description: 'A flat list for single-layer search.' },
          { name: 'onSelect', type: '(item, layer?) => unknown', description: 'Called when a result is chosen.' },
          { name: 'onSearch', type: '(query, signal) => results', description: 'Async search for single-layer usage.' },
          { name: 'label / placeholder', type: 'string', description: 'The accessible name and the placeholder.' },
          { name: 'defaultLayer', type: 'string | null', description: 'The layer the field looks in alone at first.' },
          { name: 'layersAfter', type: 'number', default: '2000', description: 'Kept for API compatibility; ignored.' },
          { name: 'empty / limit / clearable', type: 'string / number / boolean', default: "'No results' / 50 / true", description: 'The empty state, the result cap, and the clear button.' },
          { name: 'tempo', type: "'default' | 'quick'", default: 'page tempo', description: 'Kept for API compatibility; the panel always enters in 160 ms.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A real search input with `role="combobox"`, `aria-expanded` and `aria-controls`.',
          'Arrow keys move through results, Enter chooses, Escape closes; the layer buttons are real buttons with names.',
          'Results are announced as they change; the empty state is a live status.',
        ],
      },
    ],
  },
  {
    slug: 'input',
    group: 'components',
    title: 'Input',
    name: 'Input',
    description: 'A text field with optional leading and trailing slots, a clear button that fades in and an inline error message that slides in.',
    verb: 'Type',
    signature: 'A flat text field with a clear button that fades in with the text.',
    hero: 'input-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A single line of text: a name, an email, a search term, a label.',
          'A form field that should show its error right under the field.',
        ],
        avoid: [
          'Search over several layers: use Search.',
          'A long value: use a plain textarea.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: '`error` takes a string or `true`; a string also shows an inline message that slides in under the field. `leading` and `trailing` snippets put an icon or a prefix inside the field, before or after the text. The clear button fades and scales in when there is text and can be turned off with `clearable={false}`. No shake or droplet animation plays.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'email.svelte',
        code: `<script lang="ts">
  import { Input } from '$lib/components/ui/facundia/input'
  let value = $state('')
  const invalid = $derived(value.length > 0 && !value.includes('.'))
</script>

<Input
  bind:value
  size="lg"
  type="email"
  placeholder="you@example.com"
  error={invalid ? 'Include a domain dot' : false}
/>`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'value', type: 'string', description: 'The text; supports `bind:value`.' },
          { name: 'onValueChange', type: '(value: string) => void', description: 'Called on every change.' },
          { name: 'type', type: 'string', default: "'text'", description: 'The native input type.' },
          { name: 'placeholder', type: 'string', description: 'The placeholder text.' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '32, 40 or 48 px tall.' },
          { name: 'clearable / clearLabel', type: 'boolean / string', default: 'true / "Clear"', description: 'The clear button and its accessible name.' },
          { name: 'leading / trailing', type: 'Snippet', description: 'Content inside the field before or after the text.' },
          { name: 'error', type: 'string | boolean', default: 'false', description: 'The error state; a string also shows the inline message.' },
          { name: 'invalid / shake', type: 'boolean', default: 'false / true', description: 'Set `aria-invalid` when the value fails; `shake` is kept for compatibility and ignored.' },
          { name: 'disabled / readonly', type: 'boolean', default: 'false', description: 'Disable or make the field read-only.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A real `<input>`; the label you put beside it should use `for` and the input\'s `id`.',
          'The error message is tied with `aria-describedby`, and `error` sets `aria-invalid`.',
          'The clear button has an accessible name; it does not take the field\'s focus away.',
        ],
      },
    ],
  },
  {
    slug: 'dialog',
    group: 'components',
    title: 'Dialog',
    name: 'Dialog',
    description: 'A modal panel on a frosted surface over a dimmed page. It scales in from the centre over 220 ms, keeps focus until closed and returns focus when it closes.',
    verb: 'Focus',
    signature: 'A frosted modal panel that scales in from the centre.',
    hero: 'dialog-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A task the whole page waits for: confirm, rename, pay, discard.',
          'A question that must be answered before anything else: use `role="alertdialog"`.',
        ],
        avoid: [
          'A little more about one control: use Popover.',
          'A menu of actions: use Menu.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: '`role="alertdialog"` is narrower and does not dismiss on a backdrop press. `inline` keeps the pane inside the nearest positioned ancestor instead of the viewport. The `footer` snippet receives `close`; the `trigger` snippet receives `open`, `close` and `isOpen`.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'rename.svelte',
        code: `<script lang="ts">
  import { Dialog, DialogClose } from '$lib/components/ui/facundia/dialog'
  let open = $state(false)
</script>

<Dialog bind:open title="Rename board" description="Everyone on the team sees the new name.">
  {#snippet footer()}
    <DialogClose>Cancel</DialogClose>
    <DialogClose type="submit" variant="solid">Save</DialogClose>
  {/snippet}
</Dialog>`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'open', type: 'boolean', description: 'The open state; supports `bind:open`.' },
          { name: 'onOpenChange', type: '(open: boolean) => void', description: 'Called when it opens or closes.' },
          { name: 'role', type: "'dialog' | 'alertdialog'", default: "'dialog'", description: 'An alert dialog does not dismiss on a backdrop press.' },
          { name: 'inline', type: 'boolean', default: 'false', description: 'Keep the dialog inside the nearest positioned ancestor.' },
          { name: 'title / description', type: 'string | Snippet', description: 'The heading and the line under it.' },
          { name: 'footer', type: 'Snippet<[{ close }]>', description: 'The action row; `close()` closes the dialog.' },
          { name: 'children', type: 'Snippet<[{ close }]>', description: 'The body.' },
          { name: 'trigger', type: 'Snippet<[{ open, close, isOpen }]>', description: 'A custom trigger.' },
          { name: 'closeOnBackdrop / closeOnEscape', type: 'boolean', default: 'true', description: 'Dismiss on a backdrop press or Escape.' },
          { name: 'stackFooter', type: 'boolean', default: 'false', description: 'Stack the footer buttons vertically.' },
          { name: 'material / tint / blur / dim', type: "'clear' | 'tinted' · number", default: "'clear' · 0.6 · 10.25 · 0.3", description: '`dim` sets the scrim opacity; `material="clear"` uses the frosted pane, `tinted` keeps your own background. `tint` and `blur` are accepted for compatibility and ignored.' },
        ],
      },
      h('DialogClose'),
      {
        type: 'props',
        rows: [
          { name: 'variant', type: "'quiet' | 'solid' | 'destructive'", default: "'quiet'", description: 'A soft answer, Apple\'s blue main action, or red words on the soft button.' },
          { name: 'onclick', type: '(event: MouseEvent) => void', description: 'Runs on press. A non-submit button then closes the dialog.' },
          { name: 'type', type: "'button' | 'submit' | 'reset'", default: "'button'", description: 'A submit button closes through its form, so an invalid form keeps the dialog open.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A real modal: `role="dialog"` or `role="alertdialog"` with `aria-modal`, labelled by its title.',
          'Focus moves into the pane and is trapped; Escape closes and focus returns to the trigger.',
          'An alertdialog cannot be dismissed by pressing the backdrop.',
        ],
      },
    ],
  },
  {
    slug: 'accordion',
    group: 'components',
    title: 'Accordion',
    name: 'Accordion',
    description: 'A simple list of collapsible sections. Each header toggles its content open with a 200 ms CSS grid transition and a rotating chevron.',
    verb: 'Expand',
    signature: 'Collapsible rows with a short height transition and a rotating chevron.',
    hero: 'accordion-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A short list of sections that each hold a little content: FAQs, settings groups, pillars.',
          'A vertical browser where one card is open at a time.',
        ],
        avoid: [
          'Long content: use a page of its own or a dialog.',
          'Navigation between views: use Tabs.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: '`multiple` keeps several sections open; bind an array to `value`. `collapsible` lets the open section close again. `variant`, `bounce`, `tempo`, `material`, `tint`, `blur` and `optics` are accepted for API compatibility and add no extra motion or glass effects.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'faq.svelte',
        code: `<script lang="ts">
  import { Accordion } from '$lib/components/ui/facundia/accordion'
  import type { AccordionItem } from '$lib/components/ui/facundia/accordion'

  const items: AccordionItem[] = [
    { value: 'one', title: 'Tonal surfaces', content: 'Soft gradient fills, rimmed edges and soft shadows.' },
    { value: 'two', title: 'Purposeful motion', content: 'Short ease-out transitions for state changes.' },
  ]
  let open = $state<string | string[] | null>('one')
</script>

<Accordion {items} bind:value={open} collapsible />`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'items', type: 'AccordionItem[]', description: 'Required. `{ value, title, content, badge?, icon?, disabled? }`.' },
          { name: 'value', type: 'string | string[] | null', description: 'The open item(s); supports `bind:value`.' },
          { name: 'onValueChange', type: '(value) => void', description: 'Called when an item opens or closes.' },
          { name: 'multiple', type: 'boolean', default: 'false', description: 'Keep several items open; bind an array.' },
          { name: 'collapsible', type: 'boolean', default: 'false', description: 'Let the open item close again.' },
          { name: 'variant', type: "'basic' | 'tiles'", default: "'basic'", description: 'Kept for API compatibility; rows render as the same tonal cards.' },
          { name: 'bounce', type: 'boolean', default: 'false', description: 'Kept for API compatibility; ignored.' },
          { name: 'tempo', type: "'default' | 'quick'", default: 'page tempo', description: 'Kept for API compatibility; ignored.' },
          { name: 'material / tint / blur', type: "'clear' | 'tinted' · number", default: "'clear'", description: 'Kept for API compatibility; renders the same flat surface.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'Each header is a real `<button aria-expanded>` with `aria-controls`; the panel is its labelled region.',
          'Headers are reached with Tab and toggle with Enter or Space; a disabled header is skipped.',
        ],
      },
    ],
  },
  {
    slug: 'toast',
    group: 'components',
    title: 'Toast',
    name: 'Toaster',
    description: 'A frosted stack of toast notifications in a corner of the screen. Each toast slides and fades in over 180 ms, flips as others leave, can be dismissed, and supports action and cancel buttons.',
    verb: 'Notify',
    signature: 'A frosted notification stack with quick enter and flip motion.',
    hero: 'toast-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A short-lived confirmation: saved, sent, queued, failed.',
          'News that should not stop the user, with an undo or an open action.',
        ],
        avoid: [
          'A question or a task: use Dialog.',
          'An inline validation message: use Input\'s `error`.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: 'Place `<Toaster />` once, at the root of the app, then call `toast(title, options)` from anywhere. `toast.success`, `.error`, `.promise` and `.dismiss` are the common calls. `maxVisible` caps how many toasts show at once, and `expanded` shows the whole list. A toast leaves by itself after five seconds, or when closed or dismissed. There is no page lean, ripple, haze or swipe physics.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'App.svelte',
        code: `<script lang="ts">
  import { Toaster, toast } from '$lib/components/ui/facundia/toast'
</script>

<Toaster />
<button onclick={() => toast.success('Saved changes', { description: 'Tokens synced.' })}>
  Save
</button>`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'position', type: 'ToastPosition', default: "'bottom-end'", description: 'Where the stack stands on the screen.' },
          { name: 'maxVisible', type: 'number', default: '3', description: 'How many toasts are shown at once.' },
          { name: 'expanded', type: 'boolean', default: 'false', description: 'Show every queued toast instead of capping at `maxVisible`.' },
          { name: 'gather', type: 'boolean', default: 'true', description: 'Kept for API compatibility; no page lean or ripple plays.' },
          { name: 'offset', type: 'number', default: '16', description: 'Distance from the edges of the screen, in px.' },
          { name: 'tint / blur', type: 'number', default: '0.6 / 10.25', description: 'Kept for API compatibility; toasts use the frosted surface token.' },
          { name: 'toast(title, options)', type: 'function', description: '`options`: `description`, `type`, `action`, `cancel`, `duration`, `id`, `icon`, `dismissible`, `onDismiss`.' },
          { name: 'toast.promise(promise, messages)', type: 'function', description: 'Loading, success and error messages for one promise.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A `role="status"` region for polite news and `role="alert"` for errors; each toast is announced once.',
          'The pause-on-hover and pause-on-focus keep a toast from leaving while it is read.',
          'Action, cancel and close buttons are real buttons with accessible names.',
        ],
      },
    ],
  },
  {
    slug: 'date-reel',
    group: 'components',
    title: 'Date Reel',
    name: 'DateReel',
    description: 'A date and time picker of simple scroll wheels. Drag or type to choose a value; keyboard, typing and form submission work as in any date field.',
    verb: 'Pick',
    signature: 'Scroll wheels for date and time values.',
    hero: 'date-reel-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A date, a time or both, chosen by touch: a booking, a reminder, a schedule.',
          'A compact picker that should still be a real form field.',
        ],
        avoid: [
          'A date range: use two reels or a calendar of your own.',
          'A single value from a short list: use Select.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: 'The value is an ISO string: `"2026-12-10T09:00"`, `"2026-12-10"` or `"09:00"`. `mode` picks the wheels, `minuteStep` the minute intervals, and `min`/`max` clamp the years. The keyboard, typing and form submission work as in any date field.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'reminder.svelte',
        code: `<script lang="ts">
  import { DateReel } from '$lib/components/ui/facundia/date-reel'
  let value = $state<string | null>('2026-12-10T09:00')
</script>

<DateReel bind:value minuteStep={5} aria-label="Reminder time" />`,
      },
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'value', type: 'string | null', description: 'The ISO value; supports `bind:value`.' },
          { name: 'defaultValue', type: 'string | null', description: 'The value it starts with when uncontrolled; now by default.' },
          { name: 'onValueChange', type: '(value, details) => void', description: 'Runs once a wheel comes to rest or the keyboard changes the value.' },
          { name: 'mode', type: "'date' | 'time' | 'datetime'", default: "'datetime'", description: 'Which wheels are shown.' },
          { name: 'min / max', type: 'string', description: 'The earliest and latest values, ISO.' },
          { name: 'hourCycle', type: '12 | 24', description: 'The clock; defaults to the locale\'s.' },
          { name: 'locale', type: 'string', description: 'The order, month names and AM/PM language.' },
          { name: 'minuteStep', type: '1 | 5 | 10 | 15 | 30', default: '1', description: 'Minutes between two entries of the minute wheel.' },
          { name: 'unavailable', type: 'DateMatchers', description: 'Dates that cannot be chosen.' },
          { name: 'intro', type: 'boolean', default: 'false', description: 'Turn the wheels in on mount. Off by default; wheels appear settled.' },
          { name: 'controller', type: 'DateReelController', description: 'Set the value from elsewhere; the wheels turn to it.' },
          { name: 'name / disabled / readOnly', type: 'string / boolean', description: 'Form submission and the field state.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A real form control: each wheel is a `role="spinbutton"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext`; the field has a text input for typing.',
          'Arrow keys turn a wheel, Home and End jump, and typing a date parses as in any date field.',
          'Wheels are shown settled by default; `intro` is off unless you opt in.',
        ],
      },
    ],
  },
  {
    slug: 'carousel',
    group: 'components',
    title: 'Carousel',
    name: 'Carousel',
    description: 'A row of slides with the active one centred. Drag, flick, use the arrow keys or press the controls; slides glide with one 260 ms ease-out and the edges fade softly.',
    verb: 'Browse',
    signature: 'A centred row of slides with tonal controls and soft edge fades.',
    hero: 'carousel-hero',
    blocks: [
      {
        type: 'when',
        use: [
          'A short visual sequence: photos, products, a tour.',
          'A set that is browsed with a finger as much as with a button.',
        ],
        avoid: [
          'Long lists: use a grid or a list.',
          'Two to five choices: use Tabs.',
        ],
      },
      { type: 'install' },
      {
        type: 'note',
        text: '`orientation="vertical"` turns the row into a column. `interval` adds a simple play/pause control; `loop` wraps the ends. Neighbours are no longer scaled or dimmed; `bend`, `material` and `tint` are accepted for API compatibility and ignored. `fade` adds the CSS edge fade mask (on by default); pass `fade={false}` to turn it off. Slides can be `slides` + a `slide` snippet, or children directly.',
      },
      h('Usage'),
      {
        type: 'code',
        title: 'gallery.svelte',
        code: `<script lang="ts">
  import { Carousel } from '$lib/components/ui/facundia/carousel'
  import type { CarouselSlide } from '$lib/components/ui/facundia/carousel'

  const slides: CarouselSlide[] = [
    { id: 'one', label: 'One' },
    { id: 'two', label: 'Two' },
    { id: 'three', label: 'Three' },
  ]
  let index = $state(0)
</script>

<Carousel {slides} bind:index loop>
  {#snippet slide(item)}
    <div class="my-slide">{item.label}</div>
  {/snippet}
</Carousel>`,
      },
      h('Examples'),
      { type: 'demo', id: 'carousel-vertical', title: 'Vertical' },
      p(
        'The vertical carousel takes its height from `height` (32rem by default) and its slide height from `slideSize`. The arrows, dots and drag axis all turn with it.',
      ),
      h('API reference'),
      {
        type: 'props',
        rows: [
          { name: 'slides / items', type: 'readonly Item[]', description: 'The slides; pair with the `slide` snippet.' },
          { name: 'slide', type: 'Snippet<[Item, number, state]>', description: 'Renders one slide; `state.active` and `state.inView` are given.' },
          { name: 'index', type: 'number', description: 'The active index; supports `bind:index`.' },
          { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'The axis.' },
          { name: 'loop', type: 'boolean', default: 'false', description: 'Wrap the ends.' },
          { name: 'showControls / showDots', type: 'boolean', default: 'true', description: 'Circular arrow buttons and a dot pill; dots also respond to arrow keys, Home and End.' },
          { name: 'interval / playing', type: 'number / boolean', description: 'Auto-advance interval in ms. Setting it shows a simple play/pause button.' },
          { name: 'slideSize / height', type: 'string', description: 'Slide width (or height) and the vertical carousel\'s height.' },
          { name: 'fade / bend', type: 'boolean | options', default: 'true / false', description: '`fade` toggles the soft CSS edge mask; `bend` is accepted for compatibility and ignored.' },
          { name: 'material / tint', type: "'clear' | 'tinted' / number", default: "'clear'", description: 'Kept for API compatibility; renders the same tonal controls.' },
        ],
      },
      h('Accessibility'),
      {
        type: 'list',
        items: [
          'A `role="region"` with `aria-roledescription="carousel"`; each slide is a labelled group and the current one is marked.',
          'Arrow keys step, Home and End jump; the arrow buttons and dot tabs are real buttons with names, and the dots also respond to arrow keys, Home and End.',
          'Auto-advance pauses on hover and focus, and does not run under reduced motion.',
        ],
      },
    ],
  },

]

/** Components whose page is ready to show, in docs-menu order. */
export const PAGES: DocPage[] = EVERY_PAGE

export const START_PAGES = PAGES.filter((page) => page.group === 'start')
export const COMPONENT_PAGES = PAGES.filter((page) => page.group === 'components')
export const CATALOG = COMPONENT_PAGES

export function pageBySlug(slug: string): DocPage | undefined {
  return PAGES.find((page) => page.slug === slug)
}

/** The component pages, with the neighbour links the article footer needs. */
export function neighbours(slug: string): { prev?: DocPage; next?: DocPage } {
  const i = PAGES.findIndex((page) => page.slug === slug)
  if (i < 0) return {}
  return { prev: PAGES[i - 1], next: PAGES[i + 1] }
}

/** Headings on a page, for the "On this page" rail. */
export function tocOf(page: DocPage): { id: string; label: string }[] {
  const items: { id: string; label: string }[] = []
  for (const block of page.blocks) {
    if (block.type === 'h') items.push({ id: anchor(block.text), label: block.text })
    if (block.type === 'install') items.push({ id: 'installation', label: block.title ?? 'Installation' })
  }
  return items
}

export const anchor = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
