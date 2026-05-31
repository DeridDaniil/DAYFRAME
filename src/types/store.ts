import type { Task } from './task'
import type { Ritual } from './ritual'
import type { Settings } from './settings'
import type { TimerState } from './timer'

/** Current persisted schema version. Bump when the shape changes. */
export const SCHEMA_VERSION = 1 as const

/** The single root object persisted to localStorage under one key. */
export interface DayframeStore {
  schemaVersion: 1
  tasks: Task[]
  rituals: Ritual[]
  settings: Settings
  timer: TimerState
}
