import { createContext, useContext, useEffect, type ReactNode } from 'react'
import i18n from '../i18n'
import {
  useDayframeStore,
  type DayframeStoreApi,
} from '../hooks/useDayframeStore'

/**
 * A single shared store instance for the whole app. Without this, every
 * component calling `useDayframeStore()` would own an isolated copy and edits
 * in one place would not be seen elsewhere.
 */
const DayframeContext = createContext<DayframeStoreApi | null>(null)

export function DayframeProvider({ children }: { children: ReactNode }) {
  const api = useDayframeStore()
  const { density, theme, language } = api.store.settings

  // Drive density off a root attribute so spacing tokens cascade everywhere.
  useEffect(() => {
    document.documentElement.setAttribute('data-density', density)
  }, [density])

  // Theme: a root attribute swaps the colour tokens for the whole app.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Language: keep i18next + the <html lang> attribute in sync with the store.
  useEffect(() => {
    if (i18n.language !== language) i18n.changeLanguage(language)
    document.documentElement.setAttribute('lang', language)
  }, [language])

  return (
    <DayframeContext.Provider value={api}>{children}</DayframeContext.Provider>
  )
}

/** Access the shared store. Must be used inside a {@link DayframeProvider}. */
export function useDayframe(): DayframeStoreApi {
  const ctx = useContext(DayframeContext)
  if (!ctx) {
    throw new Error('useDayframe must be used within a DayframeProvider')
  }
  return ctx
}
