// toast-store.svelte.ts — reactive toast queue for Toaster.
// Svelte 5 rune-based store ported from bilalgursen/liquid-glass (MIT)
// and @ui-sdk/react/toast semantics.

import type { Snippet } from 'svelte'

export type ToastType = 'default' | 'success' | 'error' | 'info' | 'warning' | 'loading' | 'custom'

export type ToastPosition =
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end'

export type ToastSwipeDirection = 'left' | 'right' | 'up' | 'down'

export type ToastAction = {
  label: string
  onAction?: () => void | Promise<unknown>
  href?: string
}

export type ToastCancel = {
  label: string
  onCancel?: () => void | Promise<unknown>
}

export type ToastOptions = {
  id?: string
  description?: string
  type?: ToastType
  /** Auto-dismiss duration in ms. Defaults to 5000 (`Infinity` for `'loading'`). */
  duration?: number
  action?: ToastAction
  cancel?: ToastCancel
  /** Custom icon snippet, or `null` to hide the type icon. */
  icon?: Snippet | null
  /** Custom toast body snippet for `toast.custom(...)`. */
  component?: Snippet<[ToastItem]>
  data?: unknown
  dismissible?: boolean
  onDismiss?: (id: string) => void
}

export type ToastItem = {
  id: string
  title: string
  description?: string
  type: ToastType
  duration: number
  action?: ToastAction
  cancel?: ToastCancel
  icon?: Snippet | null
  component?: Snippet<[ToastItem]>
  data?: unknown
  dismissible: boolean
  onDismiss?: (id: string) => void
  createdAt: number
  leaving: boolean
  swipeDirection?: ToastSwipeDirection
}

export type ToastPromiseResult = string | { title: string; description?: string }

export type ToastPromiseMessages<T> = {
  loading: string | { title: string; description?: string }
  success: ToastPromiseResult | ((value: T) => ToastPromiseResult)
  error: ToastPromiseResult | ((reason: unknown) => ToastPromiseResult)
}

const DEFAULT_DURATION = 5000
const LEAVE_CLEANUP_MS = 180

type TimerEntry = {
  timerId: number
  startedAt: number
  remaining: number
}

let nextId = 1
function genId(): string {
  return `lg-toast-${nextId++}`
}

function normalizeMessage(
  msg: ToastPromiseResult,
): { title: string; description?: string } {
  return typeof msg === 'string' ? { title: msg } : msg
}

class ToastStore {
  items = $state<ToastItem[]>([])
  private timers = new Map<string, TimerEntry>()
  private paused = false

  private scheduleTimer(id: string, ms: number) {
    this.clearTimer(id)
    if (!Number.isFinite(ms) || ms <= 0) return
    if (this.paused) {
      this.timers.set(id, { timerId: 0, startedAt: 0, remaining: ms })
      return
    }
    const startedAt = Date.now()
    const timerId =
      typeof window !== 'undefined'
        ? window.setTimeout(() => {
            this.timers.delete(id)
            this.dismiss(id)
          }, ms)
        : 0
    this.timers.set(id, { timerId, startedAt, remaining: ms })
  }

  private clearTimer(id: string) {
    const entry = this.timers.get(id)
    if (entry && entry.timerId && typeof window !== 'undefined') {
      window.clearTimeout(entry.timerId)
    }
    this.timers.delete(id)
  }

  pause() {
    if (this.paused) return
    this.paused = true
    const now = Date.now()
    for (const [id, entry] of this.timers) {
      if (entry.timerId && typeof window !== 'undefined') {
        window.clearTimeout(entry.timerId)
      }
      const elapsed = entry.startedAt ? now - entry.startedAt : 0
      this.timers.set(id, {
        timerId: 0,
        startedAt: 0,
        remaining: Math.max(0, entry.remaining - elapsed),
      })
    }
  }

  resume() {
    if (!this.paused) return
    this.paused = false
    for (const [id, entry] of [...this.timers]) {
      const item = this.items.find((t) => t.id === id)
      if (!item || item.leaving) {
        this.timers.delete(id)
        continue
      }
      if (entry.remaining <= 0) {
        this.timers.delete(id)
        this.dismiss(id)
      } else {
        this.scheduleTimer(id, entry.remaining)
      }
    }
  }

  add(title: string, options: ToastOptions = {}): string {
    const type: ToastType = options.type ?? 'default'
    const duration =
      options.duration ?? (type === 'loading' ? Number.POSITIVE_INFINITY : DEFAULT_DURATION)
    const id = options.id ?? genId()

    const existingIdx = this.items.findIndex((t) => t.id === id && !t.leaving)
    if (existingIdx !== -1) {
      const prev = this.items[existingIdx]
      this.items[existingIdx] = {
        ...prev,
        title,
        description: options.description,
        type,
        duration,
        action: options.action,
        cancel: options.cancel,
        icon: options.icon !== undefined ? options.icon : prev.icon,
        component: options.component ?? prev.component,
        data: options.data !== undefined ? options.data : prev.data,
        dismissible: options.dismissible ?? prev.dismissible,
        onDismiss: options.onDismiss ?? prev.onDismiss,
      }
      if (Number.isFinite(duration) && duration > 0) {
        this.scheduleTimer(id, duration)
      } else {
        this.clearTimer(id)
      }
      return id
    }

    const item: ToastItem = {
      id,
      title,
      description: options.description,
      type,
      duration,
      action: options.action,
      cancel: options.cancel,
      icon: options.icon,
      component: options.component,
      data: options.data,
      dismissible: options.dismissible ?? true,
      onDismiss: options.onDismiss,
      createdAt: Date.now(),
      leaving: false,
    }

    // Newest toast stands at index 0 (the front of the stack).
    this.items = [item, ...this.items]

    if (Number.isFinite(duration) && duration > 0) {
      this.scheduleTimer(id, duration)
    }

    return id
  }

  dismiss(id?: string, swipeDirection?: ToastSwipeDirection) {
    if (id === undefined) {
      this.dismissAll()
      return
    }
    const target = this.items.find((t) => t.id === id)
    if (!target || target.leaving) return

    this.clearTimer(id)
    target.leaving = true
    target.swipeDirection = swipeDirection
    target.onDismiss?.(id)

    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        this.items = this.items.filter((t) => t.id !== id)
      }, LEAVE_CLEANUP_MS)
    } else {
      this.items = this.items.filter((t) => t.id !== id)
    }
  }

  dismissAll() {
    for (const item of this.items) {
      if (!item.leaving) {
        this.clearTimer(item.id)
        item.leaving = true
        item.onDismiss?.(item.id)
      }
    }
    if (typeof window !== 'undefined') {
      const ids = new Set(this.items.map((t) => t.id))
      window.setTimeout(() => {
        this.items = this.items.filter((t) => !ids.has(t.id))
      }, LEAVE_CLEANUP_MS)
    } else {
      this.items = []
    }
  }
}

export const toastStore = new ToastStore()

export interface ToastFn {
  (title: string, options?: ToastOptions): string
  success: (title: string, options?: Omit<ToastOptions, 'type'>) => string
  error: (title: string, options?: Omit<ToastOptions, 'type'>) => string
  info: (title: string, options?: Omit<ToastOptions, 'type'>) => string
  warning: (title: string, options?: Omit<ToastOptions, 'type'>) => string
  loading: (title: string, options?: Omit<ToastOptions, 'type'>) => string
  custom: (
    component: Snippet<[ToastItem]>,
    options?: Omit<ToastOptions, 'type' | 'component'>,
  ) => string
  promise: <T>(
    promise: Promise<T>,
    messages: ToastPromiseMessages<T>,
    options?: Omit<ToastOptions, 'type'>,
  ) => Promise<T>
  dismiss: (id?: string, swipeDirection?: ToastSwipeDirection) => void
  dismissAll: () => void
}

function createToast(): ToastFn {
  const fn = ((title: string, options?: ToastOptions) =>
    toastStore.add(title, options)) as ToastFn

  fn.success = (title, options) => toastStore.add(title, { ...options, type: 'success' })
  fn.error = (title, options) => toastStore.add(title, { ...options, type: 'error' })
  fn.info = (title, options) => toastStore.add(title, { ...options, type: 'info' })
  fn.warning = (title, options) => toastStore.add(title, { ...options, type: 'warning' })
  fn.loading = (title, options) => toastStore.add(title, { ...options, type: 'loading' })
  fn.custom = (component, options) =>
    toastStore.add('', { ...options, type: 'custom', component })

  fn.promise = <T>(
    promise: Promise<T>,
    messages: ToastPromiseMessages<T>,
    options?: Omit<ToastOptions, 'type'>,
  ): Promise<T> => {
    const load = normalizeMessage(messages.loading)
    const id = toastStore.add(load.title, {
      ...options,
      description: load.description ?? options?.description,
      type: 'loading',
      duration: Number.POSITIVE_INFINITY,
    })

    promise.then(
      (value) => {
        const raw =
          typeof messages.success === 'function' ? messages.success(value) : messages.success
        const msg = normalizeMessage(raw)
        toastStore.add(msg.title, {
          ...options,
          id,
          description: msg.description,
          type: 'success',
          duration: options?.duration ?? DEFAULT_DURATION,
        })
      },
      (reason) => {
        const raw =
          typeof messages.error === 'function' ? messages.error(reason) : messages.error
        const msg = normalizeMessage(raw)
        toastStore.add(msg.title, {
          ...options,
          id,
          description: msg.description,
          type: 'error',
          duration: options?.duration ?? DEFAULT_DURATION,
        })
      },
    )

    return promise
  }

  fn.dismiss = (id, swipeDirection) => toastStore.dismiss(id, swipeDirection)
  fn.dismissAll = () => toastStore.dismissAll()

  return fn
}

export const toast: ToastFn = createToast()
