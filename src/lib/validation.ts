import type { Task } from '../types/task'
import type { Ritual } from '../types/ritual'
import type { Settings } from '../types/settings'
import type { TimerState } from '../types/timer'
import type { DayframeStore } from '../types/store'
import { SCHEMA_VERSION } from '../types/store'

/**
 * Runtime validation strong enough to gate untrusted imports. We verify
 * required fields, their core types, the `YYYY-MM-DD` date shape, and the
 * cross-field rule that a custom ritual must list at least one valid weekday.
 * Optional fields, when present, must still be the right type.
 */

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const isString = (v: unknown): v is string => typeof v === 'string'
const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean'
const isNumber = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v)

const isOptionalString = (v: unknown): boolean => v === undefined || isString(v)
const isOptionalNumber = (v: unknown): boolean => v === undefined || isNumber(v)

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/
const isDateKey = (v: unknown): v is string => isString(v) && DATE_KEY.test(v)

const WEEKDAYS = new Set([0, 1, 2, 3, 4, 5, 6])
const isWeekday = (v: unknown): boolean => isNumber(v) && WEEKDAYS.has(v)

export function isValidTask(value: unknown): value is Task {
  if (!isObject(value)) return false
  return (
    isString(value.id) &&
    isString(value.title) &&
    isDateKey(value.date) &&
    isBoolean(value.completed) &&
    (value.type === 'task' || value.type === 'focus') &&
    isString(value.createdAt) &&
    isString(value.updatedAt) &&
    isOptionalString(value.description) &&
    isOptionalString(value.timeLabel) &&
    isOptionalNumber(value.timerMinutes)
  )
}

export function isValidRitual(value: unknown): value is Ritual {
  if (!isObject(value)) return false

  const baseValid =
    isString(value.id) &&
    isString(value.title) &&
    (value.frequency === 'daily' ||
      value.frequency === 'weekly' ||
      value.frequency === 'custom') &&
    isBoolean(value.archived) &&
    Array.isArray(value.completions) &&
    value.completions.every(isDateKey) &&
    isString(value.createdAt) &&
    isString(value.updatedAt) &&
    isOptionalString(value.description)

  if (!baseValid) return false

  // daysOfWeek, when present, must be an array of valid weekdays.
  if (value.daysOfWeek !== undefined) {
    if (!Array.isArray(value.daysOfWeek)) return false
    if (!value.daysOfWeek.every(isWeekday)) return false
  }

  // A custom ritual must schedule at least one valid weekday.
  if (value.frequency === 'custom') {
    if (!Array.isArray(value.daysOfWeek) || value.daysOfWeek.length === 0) {
      return false
    }
  }

  return true
}

export function isValidSettings(value: unknown): value is Settings {
  if (!isObject(value)) return false
  const baseOk =
    isString(value.workspaceName) &&
    (value.density === 'compact' || value.density === 'spacious') &&
    isBoolean(value.notificationsEnabled) &&
    isBoolean(value.firstVisitCompleted) &&
    isString(value.createdAt) &&
    isString(value.updatedAt)
  if (!baseOk) return false

  // language/theme are tolerated as missing (older backups are migrated to
  // defaults on load/import), but present-and-wrong values are rejected.
  if (
    value.language !== undefined &&
    value.language !== 'en' &&
    value.language !== 'ru'
  ) {
    return false
  }
  if (
    value.theme !== undefined &&
    value.theme !== 'dark' &&
    value.theme !== 'light'
  ) {
    return false
  }
  return true
}

export function isValidTimerState(value: unknown): value is TimerState {
  if (!isObject(value)) return false
  return (
    (value.mode === 'idle' ||
      value.mode === 'running' ||
      value.mode === 'paused' ||
      value.mode === 'finished') &&
    isNumber(value.durationSeconds) &&
    isNumber(value.remainingSeconds) &&
    isOptionalString(value.linkedTaskId) &&
    isOptionalString(value.startedAt)
  )
}

export function isValidStore(value: unknown): value is DayframeStore {
  if (!isObject(value)) return false
  return (
    value.schemaVersion === SCHEMA_VERSION &&
    Array.isArray(value.tasks) &&
    value.tasks.every(isValidTask) &&
    Array.isArray(value.rituals) &&
    value.rituals.every(isValidRitual) &&
    isValidSettings(value.settings) &&
    isValidTimerState(value.timer)
  )
}
