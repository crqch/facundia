import { getContext, setContext } from 'svelte'

export type ButtonGroupSize = 'sm' | 'md' | 'lg'
export type ButtonGroupOrientation = 'horizontal' | 'vertical'

export type GroupContextValue = {
  readonly size: ButtonGroupSize
  readonly vertical: boolean
  readonly disabled: boolean
  registerNestedGroup: () => () => void
}

export type ToolbarItemEntry = {
  el: HTMLElement
  isDisabled: () => boolean
}

export type ToolbarContextValue = {
  readonly orientation: ButtonGroupOrientation
  readonly loop: boolean
  registerItem: (el: HTMLElement, isDisabled: () => boolean) => () => void
  getTabIndex: (el: HTMLElement | undefined) => 0 | -1
  setActive: (el: HTMLElement) => void
  handleKeyDown: (event: KeyboardEvent) => void
}

const GROUP_KEY = Symbol('lg-button-group')
const TOOLBAR_KEY = Symbol('lg-button-toolbar')

export function setGroupContext(value: GroupContextValue): void {
  setContext(GROUP_KEY, value)
}

export function getGroupContext(): GroupContextValue | undefined {
  return getContext<GroupContextValue | undefined>(GROUP_KEY)
}

export function setToolbarContext(value: ToolbarContextValue): void {
  setContext(TOOLBAR_KEY, value)
}

export function getToolbarContext(): ToolbarContextValue | undefined {
  return getContext<ToolbarContextValue | undefined>(TOOLBAR_KEY)
}
