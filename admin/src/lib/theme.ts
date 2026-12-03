import { useCallback, useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light'

export const THEME_KEY = 'pideya.theme'
const META_COLORS: Record<Theme, string> = { dark: '#070a12', light: '#f4f6fa' }

const read = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLORS[theme])
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    /* modo privado: el tema dura solo esta visita */
  }
  listeners.forEach((fn) => fn())
}

/** Tema actual (lo fija un script en index.html antes de pintar) y forma de cambiarlo. */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => 'dark' as Theme)
  const toggle = useCallback(() => applyTheme(read() === 'dark' ? 'light' : 'dark'), [])
  return { theme, toggle }
}
