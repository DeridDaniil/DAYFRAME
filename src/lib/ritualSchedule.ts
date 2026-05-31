import type { Ritual } from '../types/ritual'
import {
  getTodayDate,
  getWeekday,
  getWeekKey,
  endOfWeek,
} from './date'

/**
 * Ritual scheduling.
 *
 * daily   → scheduled every day.
 * custom  → scheduled only when the weekday is listed in `daysOfWeek`
 *           (empty / missing ⇒ never scheduled).
 * weekly  → occupies exactly ONE slot per week so it never penalises every day:
 *             • completed that week → the slot is the completion date.
 *             • not completed, current week → the slot is today (it is "due").
 *             • not completed, a past week → the slot is that week's Sunday
 *               (the obligation was missed by week-end).
 *
 * Archived rituals are never scheduled.
 */

/** Did the ritual record a completion in the same week as `dateKey`? */
export function isWeeklyRitualCompletedThisWeek(
  ritual: Ritual,
  dateKey: string = getTodayDate(),
): boolean {
  const weekKey = getWeekKey(dateKey)
  return ritual.completions.some((c) => getWeekKey(c) === weekKey)
}

/** The single date a weekly ritual occupies within the week of `dateKey`. */
function weeklySlotForWeekOf(ritual: Ritual, dateKey: string): string {
  const weekKey = getWeekKey(dateKey)
  const completion = ritual.completions.find((c) => getWeekKey(c) === weekKey)
  if (completion) return completion

  const today = getTodayDate()
  // Current week → due today; a fully past week → its Sunday.
  return weekKey === getWeekKey(today) ? today : endOfWeek(dateKey)
}

export function isRitualScheduledOnDate(ritual: Ritual, dateKey: string): boolean {
  if (ritual.archived) return false

  switch (ritual.frequency) {
    case 'daily':
      return true

    case 'custom': {
      const days = ritual.daysOfWeek
      if (!days || days.length === 0) return false
      return days.includes(getWeekday(dateKey))
    }

    case 'weekly':
      return dateKey === weeklySlotForWeekOf(ritual, dateKey)

    default:
      return false
  }
}

export function isRitualScheduledToday(ritual: Ritual): boolean {
  return isRitualScheduledOnDate(ritual, getTodayDate())
}

/** A completion is recorded for this exact date. */
export function isRitualCompletedOnDate(ritual: Ritual, dateKey: string): boolean {
  return ritual.completions.includes(dateKey)
}

/** Non-archived rituals scheduled on `dateKey`. */
export function getScheduledRitualsForDate(
  rituals: Ritual[],
  dateKey: string,
): Ritual[] {
  return rituals.filter((r) => isRitualScheduledOnDate(r, dateKey))
}

/** Non-archived rituals scheduled today. */
export function getTodayRituals(rituals: Ritual[]): Ritual[] {
  return getScheduledRitualsForDate(rituals, getTodayDate())
}

/**
 * Whether a ritual counts as "kept" for a date. Weekly rituals are kept for the
 * whole week once completed; daily/custom are kept only on the date itself.
 */
export function isRitualKeptForDate(ritual: Ritual, dateKey: string): boolean {
  return ritual.frequency === 'weekly'
    ? isWeeklyRitualCompletedThisWeek(ritual, dateKey)
    : isRitualCompletedOnDate(ritual, dateKey)
}

/**
 * The rituals shown for a day in the workspace: those scheduled on the date,
 * plus weekly rituals already kept this week (so they read as DONE THIS WEEK
 * rather than vanishing). Archived rituals are excluded.
 */
export function getTodayRitualList(rituals: Ritual[], dateKey: string): Ritual[] {
  return rituals.filter((r) => {
    if (r.archived) return false
    if (r.frequency === 'weekly') {
      return (
        isRitualScheduledOnDate(r, dateKey) ||
        isWeeklyRitualCompletedThisWeek(r, dateKey)
      )
    }
    return isRitualScheduledOnDate(r, dateKey)
  })
}
