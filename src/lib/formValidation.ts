/**
 * Shared, framework-agnostic validation for the task / ritual forms. The
 * validators return an **i18n key** (or `null` when valid) so the same rule set
 * powers both create and edit, and every message stays localised (EN/RU).
 *
 * Pure functions only — no React, no i18next, no store. The forms decide when to
 * surface a message; this module decides what is and isn't valid.
 */

export const TITLE_MAX = 80
export const DESCRIPTION_MAX = 280
export const TIMER_MIN = 1
export const TIMER_MAX = 240
export const DEFAULT_FOCUS_MINUTES = 25

/** Collapse leading/trailing whitespace for storage and length checks. */
export function trimTitle(value: string): string {
  return value.trim()
}

/** Title: required, trimmed, max {@link TITLE_MAX}. Returns an i18n key or null. */
export function validateTitle(value: string): string | null {
  const trimmed = value.trim()
  if (trimmed.length === 0) return 'validation.titleRequired'
  if (trimmed.length > TITLE_MAX) return 'validation.titleMax'
  return null
}

/** Description: optional, trimmed, max {@link DESCRIPTION_MAX}. */
export function validateDescription(value: string): string | null {
  if (value.trim().length > DESCRIPTION_MAX) return 'validation.descriptionMax'
  return null
}

/** Keep only digits, capped at 3 chars (240 is the largest allowed value). */
export function sanitizeMinutesInput(value: string): string {
  return value.replace(/[^0-9]/g, '').slice(0, 3)
}

/** Clamp any number into the valid focus range as an integer. */
export function clampTimerMinutes(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_FOCUS_MINUTES
  return Math.min(TIMER_MAX, Math.max(TIMER_MIN, Math.round(value)))
}

/**
 * Parse a minutes string. Empty → null (caller applies the default). A
 * non-numeric or out-of-range value → NaN (treated as invalid by the caller).
 */
export function parseTimerMinutes(value: string): number | null {
  const trimmed = value.trim()
  if (trimmed === '') return null
  if (!/^\d+$/.test(trimmed)) return Number.NaN
  return Number.parseInt(trimmed, 10)
}

/**
 * Validate the focus-minutes field. Empty is allowed (the default is applied on
 * save); anything present must be an integer within {@link TIMER_MIN}–{@link TIMER_MAX}.
 */
export function validateTimerMinutes(value: string): string | null {
  const trimmed = value.trim()
  if (trimmed === '') return null
  if (!/^\d+$/.test(trimmed)) return 'validation.timerRange'
  const n = Number.parseInt(trimmed, 10)
  if (!Number.isFinite(n) || n < TIMER_MIN || n > TIMER_MAX) {
    return 'validation.timerRange'
  }
  return null
}

/** Keep only the characters of a clock value and auto-insert the colon: `HH:mm`. */
export function sanitizeTimeInput(value: string): string {
  const digits = value.replace(/[^0-9]/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}:${digits.slice(2)}`
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

/** A time label is valid when empty (optional) or a real `HH:mm` time. */
export function isValidTimeLabel(value: string): boolean {
  const trimmed = value.trim()
  if (trimmed === '') return true
  return TIME_RE.test(trimmed)
}

/** Time field: empty is fine; otherwise must be a valid `HH:mm`. */
export function validateTimeLabel(value: string): string | null {
  return isValidTimeLabel(value) ? null : 'validation.timeInvalid'
}

// ---- Aggregate form validators -------------------------------------------

export interface TaskFormErrors {
  title?: string
  timeLabel?: string
  timerMinutes?: string
  description?: string
}

export function validateTaskForm(input: {
  title: string
  type: 'task' | 'focus'
  timeLabel: string
  timerMinutes: string
  description: string
}): TaskFormErrors {
  const errors: TaskFormErrors = {}
  const title = validateTitle(input.title)
  if (title) errors.title = title
  const time = validateTimeLabel(input.timeLabel)
  if (time) errors.timeLabel = time
  if (input.type === 'focus') {
    const minutes = validateTimerMinutes(input.timerMinutes)
    if (minutes) errors.timerMinutes = minutes
  }
  const description = validateDescription(input.description)
  if (description) errors.description = description
  return errors
}

export interface RitualFormErrors {
  title?: string
  days?: string
  description?: string
}

export function validateRitualForm(input: {
  title: string
  frequency: 'daily' | 'weekly' | 'custom'
  days: number[]
  description: string
}): RitualFormErrors {
  const errors: RitualFormErrors = {}
  const title = validateTitle(input.title)
  if (title) errors.title = title
  if (input.frequency === 'custom' && input.days.length === 0) {
    errors.days = 'validation.selectWeekday'
  }
  const description = validateDescription(input.description)
  if (description) errors.description = description
  return errors
}

/** True when an errors object holds no defined entries. */
export function hasNoErrors(errors: object): boolean {
  return Object.values(errors).every((v) => v === undefined)
}
