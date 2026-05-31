import type { Theme } from '../types/settings'

/**
 * Initial theme on a clean first run: follow the OS preference. There is no
 * "system" theme stored — we resolve it once to a concrete dark/light value.
 * Safe when `window`/`matchMedia` is unavailable (defaults to dark).
 */
export function detectInitialTheme(): Theme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'dark'
  }
  return window.matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark'
}
