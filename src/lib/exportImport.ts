import type { DayframeStore } from '../types/store'
import { isValidStore } from './validation'
import { normalizeStore } from './storage'

/**
 * Local-only backup. Export serialises the whole store to a pretty JSON file
 * downloaded in the browser; import reads a file, validates it, and only then
 * hands back a store. Nothing ever leaves the device and no code from the file
 * is ever executed.
 */

export function createBackupFilename(): string {
  return 'dayframe-backup.json'
}

/** Trigger a client-side download of the store as pretty-printed JSON. */
export function exportStoreToJson(store: DayframeStore): void {
  const json = JSON.stringify(store, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = createBackupFilename()
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export type ImportResult =
  | { ok: true; store: DayframeStore }
  | { ok: false; error: string }

const INVALID_MESSAGE = 'Invalid DAYFRAME backup file.'

/** Parse + validate raw file text. Never throws; never mutates anything. */
export function parseImportedJson(raw: string): ImportResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ok: false, error: INVALID_MESSAGE }
  }
  if (!isValidStore(parsed)) {
    return { ok: false, error: INVALID_MESSAGE }
  }
  // Migrate older valid backups (missing language/theme) to current defaults.
  return { ok: true, store: normalizeStore(parsed) }
}

/** Read a File as text via FileReader, resolving to an {@link ImportResult}. */
export function readBackupFile(file: File): Promise<ImportResult> {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : ''
      resolve(parseImportedJson(text))
    }
    reader.onerror = () => resolve({ ok: false, error: INVALID_MESSAGE })
    reader.readAsText(file)
  })
}
