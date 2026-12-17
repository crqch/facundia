// Core
export {
  default as Layer,
  type LayerDroplet,
  type LayerProps,
  type LayerMaterial,
  type LayerOptics,
} from './ui/Layer.svelte'

export { followSurface } from './ui/follow'
export { default as Swap } from './ui/Swap.svelte'
export { default as Reveal, type RevealProps } from './ui/Reveal.svelte'
export { QUICK, getTempo, setTempo, type Tempo } from './ui/engine'

// Gather compatibility (no-ops)
export {
  GATHER,
  canGather,
  gatherPage,
  leanPage,
  warmLean,
  type GatherOptions,
  type PageLean,
} from './ui/gather'

// Primitives & Motion
export { default as Card, type CardProps } from './ui/Card.svelte'
export { default as Button, type ButtonProps, type ButtonSize } from './ui/Button.svelte'
export { default as Badge, type BadgeProps } from './ui/Badge.svelte'
export {
  default as ActionButton,
  type ActionButtonProps,
  type ActionButtonSize,
  type ActionState,
} from './ui/ActionButton.svelte'

export {
  default as ButtonGroup,
  type ButtonGroupProps,
} from './ui/ButtonGroup.svelte'
export {
  type ButtonGroupOrientation,
  type ButtonGroupSize,
} from './ui/button-group-context'
export { default as ButtonGroupItem, type ButtonGroupItemProps } from './ui/ButtonGroupItem.svelte'
export {
  default as ButtonGroupSeparator,
  type ButtonGroupSeparatorProps,
} from './ui/ButtonGroupSeparator.svelte'
export {
  default as ButtonGroupText,
  type ButtonGroupTextProps,
} from './ui/ButtonGroupText.svelte'

export {
  default as SlideToConfirm,
  type SlideSize,
  type SlideState,
  type SlideToConfirmProps,
} from './ui/SlideToConfirm.svelte'

// Controls
export {
  default as Checkbox,
  type CheckboxProps,
  type CheckboxShape,
  type CheckboxSize,
} from './ui/controls/Checkbox.svelte'
export {
  default as Switch,
  type SwitchLabelSide,
  type SwitchProps,
  type SwitchSize,
} from './ui/controls/Switch.svelte'
export {
  default as RangeSlider,
  type RangeSliderProps,
  type RangeSliderSize,
} from './ui/controls/RangeSlider.svelte'
export type { IconName, Theme } from './ui/controls/shared'

// Lens & Tabs
export { default as Lens, type LensProps } from './ui/Lens.svelte'
export {
  default as Tabs,
  type TabOption,
  type TabsProps,
} from './ui/Tabs.svelte'

// Popups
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
} from './ui/popup-context.svelte'
export { default as PopupAnchor, type PopupAnchorProps } from './ui/PopupAnchor.svelte'
export { default as PopupSurface, type PopupSurfaceProps } from './ui/PopupSurface.svelte'
export { default as PopupText, type PopupTextProps } from './ui/PopupText.svelte'
export { default as Popover, type PopoverProps } from './ui/Popover.svelte'
export { default as PopoverClose, type PopoverCloseProps } from './ui/PopoverClose.svelte'
export {
  default as Select,
  type SelectOption,
  type SelectProps,
} from './ui/Select.svelte'
export {
  default as Menu,
  type MenuItem,
  type MenuProps,
} from './ui/Menu.svelte'
export {
  default as DropdownMenu,
  type DropdownMenuEntry,
  type DropdownMenuGroup,
  type DropdownMenuItem,
  type DropdownMenuProps,
} from './ui/DropdownMenu.svelte'

// Overlays & Inputs
export {
  default as Dialog,
  type DialogProps,
  type DialogRole,
} from './ui/Dialog.svelte'
export { default as DialogClose, type DialogCloseProps } from './ui/DialogClose.svelte'
export { default as Toaster, type ToasterProps } from './ui/Toaster.svelte'
export {
  toast,
  toastStore,
  type ToastAction,
  type ToastCancel,
  type ToastFn,
  type ToastItem,
  type ToastOptions,
  type ToastPosition,
  type ToastPromiseMessages,
  type ToastPromiseResult,
  type ToastSwipeDirection,
  type ToastType,
} from './ui/toast-store.svelte'
export {
  default as Input,
  INPUT_ERROR,
  INPUT_SHAKE,
  type InputProps,
  type InputSize,
} from './ui/Input.svelte'
export {
  default as Search,
  SEARCH,
  SEARCH_QUICK,
  type SearchItem,
  type SearchLayer,
  type SearchOption,
  type SearchProps,
} from './ui/Search.svelte'

// Rich Widgets
export {
  default as Accordion,
  type AccordionItem,
  type AccordionProps,
  type AccordionVariant,
} from './ui/Accordion.svelte'
export {
  CAROUSEL,
  default as Carousel,
  type CarouselBend,
  type CarouselFade,
  type CarouselOrientation,
  type CarouselProps,
  type CarouselSlide,
} from './ui/Carousel.svelte'
export { default as Counter, REEL, type CounterProps } from './ui/Counter.svelte'
export {
  DATE_REEL,
  createDateReelController,
  default as DateReel,
  type DateMatcher,
  type DateMatchers,
  type DateReelChangeDetails,
  type DateReelChangeOptions,
  type DateReelController,
  type DateReelControllerTarget,
  type DateReelHourCycle,
  type DateReelMode,
  type DateReelProps,
  type DateReelValueChangeReason,
} from './ui/DateReel.svelte'
