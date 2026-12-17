// The dialog's close controller, for DialogClose inside a Dialog.
import { getContext, setContext } from 'svelte'

export type DialogController = {
  close: () => void
}

const GLASS_DIALOG = Symbol('glass-dialog')

export function setDialog(dialog: DialogController) {
  setContext(GLASS_DIALOG, dialog)
}

export function getDialog(): DialogController | undefined {
  return getContext<DialogController | undefined>(GLASS_DIALOG)
}
