// Simple theme store: light/dark switch applied immediately. No sweep, veil, palette or
// page-lean animation.

export type ThemeMode = 'light' | 'dark'

const THEME_KEY = 'lg-theme'
const BAR: Record<ThemeMode, string> = {
  light: '#f3f6fb',
  dark: '#070b14',
}

function readInitialTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'light'
  const attr = document.documentElement.getAttribute('data-theme')
  if (attr === 'dark' || attr === 'light') return attr
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {}
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(next: ThemeMode) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.setAttribute('data-theme', next)
  root.setAttribute('data-glass-tone', next)
  root.style.colorScheme = next
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) {
    m.setAttribute('content', BAR[next])
  }
  try {
    localStorage.setItem(THEME_KEY, next)
  } catch {}
}

export const warmTheme = () => {}

export function turnTheme(next: ThemeMode, _control?: Element) {
  siteTheme.setTheme(next)
}

class SiteThemeStore {
  theme = $state<ThemeMode>(readInitialTheme())

  setTheme(next: ThemeMode) {
    this.theme = next
    applyTheme(next)
  }

  toggleTheme() {
    this.setTheme(this.theme === 'dark' ? 'light' : 'dark')
  }
}

export const siteTheme = new SiteThemeStore()
