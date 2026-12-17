// The popover's close controller, for PopoverClose inside a Popover.
import { getContext, setContext } from 'svelte'

export type PopoverController = {
  close: () => void
}

const GLASS_POPOVER = Symbol('glass-popover')

export function setPopover(popover: PopoverController) {
  setContext(GLASS_POPOVER, popover)
}

export function getPopover(): PopoverController | undefined {
  return getContext<PopoverController | undefined>(GLASS_POPOVER)
}
