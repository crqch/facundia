import './styles.css'

export {
  default as Layer,
  type LayerDroplet,
  type LayerProps,
  type LayerMaterial,
  type LayerOptics,
} from './Layer.svelte'
export { followSurface } from './follow'
export { default as Swap } from './Swap.svelte'
export { default as Reveal, type RevealProps } from './Reveal.svelte'
export { default as Lens, type LensProps } from './Lens.svelte'
export { QUICK, getTempo, setTempo, type Tempo } from './engine'
export {
  GATHER,
  canGather,
  gatherPage,
  leanPage,
  warmLean,
  type GatherOptions,
  type PageLean,
} from './gather'
export {
  OVER_CENTER,
  OVER_EDGE,
  SURFACE_CARD,
  createPopup,
  getPopupContext,
  setPopupContext,
  type CreatePopupOptions,
  type Popup,
  type PopupAlign,
  type PopupFrom,
  type PopupOpening,
  type PopupSide,
} from './popup-context.svelte'
export { default as PopupAnchor, type PopupAnchorProps } from './PopupAnchor.svelte'
export { default as PopupSurface, type PopupSurfaceProps } from './PopupSurface.svelte'
export { default as PopupText, type PopupTextProps } from './PopupText.svelte'
export type { IconName, Theme } from './controls/shared'
