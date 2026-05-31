/** Workspace-level preferences. Stored locally, never synced. */
export interface Settings {
  workspaceName: string
  density: 'compact' | 'spacious'
  notificationsEnabled: boolean
  /** True once the first-run experience has been completed/dismissed. */
  firstVisitCompleted: boolean
  /** UI language. Defaults to English. */
  language: 'en' | 'ru'
  /** UI theme. Defaults to the system preference on first run. */
  theme: 'dark' | 'light'
  createdAt: string
  updatedAt: string
}

export type Density = Settings['density']
export type Language = Settings['language']
export type Theme = Settings['theme']
