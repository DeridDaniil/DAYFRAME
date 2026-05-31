import type { Ritual } from '../types/ritual'
import { getTodayDate, addDays, getWeekday, getWeekKey } from './date'

/**
 * Streak logic.
 *
 * Daily   → consecutive calendar days completed. If today is not yet marked,
 *           the streak is counted up to yesterday (a one-day grace so the new
 *           morning does not reset it before the user acts).
 * Custom  → only scheduled weekdays count; skipping a non-scheduled day does
 *           not break the streak, missing a scheduled one does. Same grace for
 *           a not-yet-completed scheduled today.
 * Weekly  → consecutive weeks with at least one completion. The current week
 *           not yet completed counts up to last week (grace).
 *
 * Implementations stay deliberately simple and walk day/week cursors rather
 * than modelling full recurrence.
 */

const MAX_LOOKBACK_DAYS = 2000 // generous guard against runaway cursors

function completionsSet(ritual: Ritual): Set<string> {
  return new Set(ritual.completions)
}

function isCustomScheduled(dateKey: string, daysOfWeek: number[]): boolean {
  return daysOfWeek.includes(getWeekday(dateKey))
}

/** Nearest scheduled custom day strictly before `dateKey`. */
function prevScheduledDay(dateKey: string, daysOfWeek: number[]): string {
  let cursor = addDays(dateKey, -1)
  for (let i = 0; i < MAX_LOOKBACK_DAYS; i++) {
    if (isCustomScheduled(cursor, daysOfWeek)) return cursor
    cursor = addDays(cursor, -1)
  }
  return cursor
}

/** Nearest scheduled custom day strictly after `dateKey`. */
function nextScheduledDay(dateKey: string, daysOfWeek: number[]): string {
  let cursor = addDays(dateKey, 1)
  for (let i = 0; i < MAX_LOOKBACK_DAYS; i++) {
    if (isCustomScheduled(cursor, daysOfWeek)) return cursor
    cursor = addDays(cursor, 1)
  }
  return cursor
}

function hasCompletionInWeek(ritual: Ritual, weekKey: string): boolean {
  return ritual.completions.some((c) => getWeekKey(c) === weekKey)
}

// ---- Current streak --------------------------------------------------------

export function calculateCurrentRitualStreak(
  ritual: Ritual,
  todayKey: string = getTodayDate(),
): number {
  if (ritual.archived) return 0
  const done = completionsSet(ritual)

  if (ritual.frequency === 'weekly') {
    let week = getWeekKey(todayKey)
    if (!hasCompletionInWeek(ritual, week)) {
      // grace: current week still open → count up to last week
      week = getWeekKey(addDays(week, -7))
    }
    let streak = 0
    while (hasCompletionInWeek(ritual, week)) {
      streak++
      week = getWeekKey(addDays(week, -7))
    }
    return streak
  }

  if (ritual.frequency === 'custom') {
    const days = ritual.daysOfWeek
    if (!days || days.length === 0) return 0

    // Most recent scheduled day on or before today.
    let cursor = todayKey
    if (!isCustomScheduled(cursor, days)) cursor = prevScheduledDay(cursor, days)

    // Grace: if the latest scheduled day is today and not yet done, step back.
    if (cursor === todayKey && !done.has(cursor)) {
      cursor = prevScheduledDay(cursor, days)
    }

    let streak = 0
    while (done.has(cursor)) {
      streak++
      cursor = prevScheduledDay(cursor, days)
    }
    return streak
  }

  // daily
  let cursor = todayKey
  if (!done.has(cursor)) cursor = addDays(cursor, -1) // grace
  let streak = 0
  while (done.has(cursor)) {
    streak++
    cursor = addDays(cursor, -1)
  }
  return streak
}

// ---- Best streak -----------------------------------------------------------

export function calculateBestRitualStreak(ritual: Ritual): number {
  const dates = [...new Set(ritual.completions)].sort()
  if (dates.length === 0) return 0

  if (ritual.frequency === 'weekly') {
    const weeks = [...new Set(dates.map(getWeekKey))].sort()
    let best = 1
    let run = 1
    for (let i = 1; i < weeks.length; i++) {
      run = addDays(weeks[i - 1], 7) === weeks[i] ? run + 1 : 1
      best = Math.max(best, run)
    }
    return best
  }

  if (ritual.frequency === 'custom') {
    const days = ritual.daysOfWeek
    if (!days || days.length === 0) return 0
    let best = 1
    let run = 1
    for (let i = 1; i < dates.length; i++) {
      const expected = nextScheduledDay(dates[i - 1], days)
      run = expected === dates[i] ? run + 1 : 1
      best = Math.max(best, run)
    }
    return best
  }

  // daily — consecutive calendar days
  let best = 1
  let run = 1
  for (let i = 1; i < dates.length; i++) {
    run = addDays(dates[i - 1], 1) === dates[i] ? run + 1 : 1
    best = Math.max(best, run)
  }
  return best
}

// ---- Overall (across all rituals) ------------------------------------------

export function calculateBestOverallStreak(rituals: Ritual[]): number {
  return rituals
    .filter((r) => !r.archived)
    .reduce((max, r) => Math.max(max, calculateBestRitualStreak(r)), 0)
}

/**
 * Consecutive days (with a one-day grace for today) on which at least one
 * non-archived ritual was completed.
 */
export function calculateCurrentOverallStreak(
  rituals: Ritual[],
  todayKey: string = getTodayDate(),
): number {
  const done = new Set<string>()
  for (const r of rituals) {
    if (r.archived) continue
    for (const c of r.completions) done.add(c)
  }
  if (done.size === 0) return 0

  let cursor = todayKey
  if (!done.has(cursor)) cursor = addDays(cursor, -1) // grace
  let streak = 0
  while (done.has(cursor)) {
    streak++
    cursor = addDays(cursor, -1)
  }
  return streak
}
