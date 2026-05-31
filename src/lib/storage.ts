import type { DayframeStore } from '../types/store'
import type { Language } from '../types/settings'
import { SCHEMA_VERSION } from '../types/store'
import { createMockStore } from '../data/mockData'
import { isValidStore } from './validation'
import { detectInitialTheme } from './theme'

/**
 * Fill in fields that older stores/backups may lack (language/theme) so data
 * created before those settings existed keeps working. Idempotent.
 */
export function normalizeStore(store: DayframeStore): DayframeStore {
  const s = store.settings
  return {
    ...store,
    settings: {
      ...s,
      language: s.language === 'ru' ? 'ru' : 'en',
      theme: s.theme === 'light' || s.theme === 'dark' ? s.theme : detectInitialTheme(),
    },
  }
}

/**
 * localStorage persistence. The entire store lives under a single key as one
 * JSON object. Every access is defensive: a missing, unavailable or corrupted
 * store must never crash the app — it falls back to fresh demo data.
 */

export const DAYFRAME_STORAGE_KEY = 'dayframe.store'
export const SUPPORTED_SCHEMA_VERSION = SCHEMA_VERSION

let warnedUnavailable = false

/** Probe localStorage without throwing (private mode / disabled storage). */
function getLocalStorage(): Storage | null {
  try {
    const ls = globalThis.localStorage
    if (!ls) return null
    const probe = '__dayframe_probe__'
    ls.setItem(probe, '1')
    ls.removeItem(probe)
    return ls
  } catch {
    if (!warnedUnavailable) {
      console.warn('[DAYFRAME] localStorage unavailable — running in-memory.')
      warnedUnavailable = true
    }
    return null
  }
}

/** Parse raw JSON into a valid store, or null if it is broken/unsupported. */
export function safeParseStore(raw: string): DayframeStore | null {
  try {
    const parsed: unknown = JSON.parse(raw)
    return isValidStore(parsed) ? parsed : null
  } catch {
    return null
  }
}

/** The store used on a first run / clean slate: populated demo data. */
export function createInitialStore(): DayframeStore {
  return createMockStore()
}

/**
 * Load the store. Returns demo data when absent, unavailable, corrupted or on
 * an unsupported schema version. Recovers by persisting the fallback when it
 * can, so subsequent loads are clean.
 */
export function loadStore(): DayframeStore {
  const ls = getLocalStorage()
  if (!ls) return createInitialStore()

  const raw = ls.getItem(DAYFRAME_STORAGE_KEY)
  if (raw === null) {
    const fresh = createInitialStore()
    saveStore(fresh)
    return fresh
  }

  const parsed = safeParseStore(raw)
  if (!parsed) {
    console.warn('[DAYFRAME] Stored data was invalid — restoring demo data.')
    const fallback = createMockStore()
    saveStore(fallback)
    return fallback
  }

  // Migrate older stores (missing language/theme) to current defaults.
  return normalizeStore(parsed)
}

/** Persist the store. Swallows quota/availability errors with a soft warning. */
export function saveStore(store: DayframeStore): void {
  const ls = getLocalStorage()
  if (!ls) return
  try {
    ls.setItem(DAYFRAME_STORAGE_KEY, JSON.stringify(store))
  } catch (err) {
    console.warn('[DAYFRAME] Failed to save store:', err)
  }
}

/** Replace stored data with fresh demo data (in `language`) and return it. */
export function resetStore(language: Language = 'en'): DayframeStore {
  const fresh = createMockStore(language)
  saveStore(fresh)
  return fresh
}

/** Remove all stored data. */
export function clearStore(): void {
  const ls = getLocalStorage()
  if (!ls) return
  try {
    ls.removeItem(DAYFRAME_STORAGE_KEY)
  } catch (err) {
    console.warn('[DAYFRAME] Failed to clear store:', err)
  }
}
