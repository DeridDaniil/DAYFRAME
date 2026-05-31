import type { Task } from '../types/task'
import type { Ritual } from '../types/ritual'
import type { Settings, Language } from '../types/settings'
import type { TimerState } from '../types/timer'
import type { DayframeStore } from '../types/store'
import { SCHEMA_VERSION } from '../types/store'
import { getTodayDate, addDays, getWeekday } from '../lib/date'
import { createId } from '../lib/id'
import { detectInitialTheme } from '../lib/theme'
import { demoCopy } from './demoCopy'

/**
 * Demo content for DAYFRAME. All dates are generated relative to *now* so the
 * demo never goes stale — `createMockStore(language)` returns a fresh, populated
 * store whose sample tasks/rituals are written in the requested language.
 */

function buildMockStore(language: Language): DayframeStore {
  const today = getTodayDate()
  const now = new Date().toISOString()
  /** key for `n` days ago. */
  const ago = (n: number) => addDays(today, -n)
  const c = demoCopy[language]

  const stamp = { createdAt: now, updatedAt: now }

  // ---- Tasks ----------------------------------------------------------------
  const task = (
    title: string,
    date: string,
    completed: boolean,
    extra: Partial<Task> = {},
  ): Task => ({
    id: createId(),
    title,
    date,
    completed,
    type: 'task',
    ...stamp,
    ...extra,
  })

  const tasks: Task[] = [
    // Today — 4 actions, 2 of them focus.
    task(c.closeQuarterlyReview, today, true, { timeLabel: '09:00' }),
    task(c.draftSpec, today, false, {
      type: 'focus',
      timerMinutes: 45,
      timeLabel: '10:30',
      description: c.draftSpecDesc,
    }),
    task(c.deepWork, today, true, { type: 'focus', timerMinutes: 60 }),
    task(c.replyDesignThread, today, false, { timeLabel: '14:00' }),

    // A little history so the grid is not empty.
    task(c.shipLanding, ago(1), true),
    task(c.inboxZero, ago(2), true),
    task(c.sketchGrid, ago(3), false),
  ]

  // ---- Rituals --------------------------------------------------------------
  const ritual = (
    title: string,
    frequency: Ritual['frequency'],
    completions: string[],
    extra: Partial<Ritual> = {},
  ): Ritual => ({
    id: createId(),
    title,
    frequency,
    archived: false,
    completions,
    ...stamp,
    ...extra,
  })

  // Daily rituals with varied histories (drive streaks + day completion).
  const morningPages = ritual(
    c.morningPages,
    'daily',
    [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11].map(ago),
    { description: c.morningPagesDesc },
  )
  const move = ritual(c.move30, 'daily', [0, 1, 2, 4, 5].map(ago))
  const eveningShutdown = ritual(
    c.eveningShutdown,
    'daily',
    // Not yet done today — exercises the streak grace rule.
    [1, 2, 3, 4, 5].map(ago),
  )

  // Weekly ritual completed in each of the last three weeks.
  const weeklyReview = ritual(c.weeklyReview, 'weekly', [
    today, // this week
    addDays(today, -7),
    addDays(today, -14),
  ])

  // Custom ritual — Mon / Wed / Fri.
  const workoutDays = [1, 3, 5]
  const workoutCompletions: string[] = []
  for (let n = 0; n <= 20; n++) {
    const key = ago(n)
    if (workoutDays.includes(getWeekday(key))) workoutCompletions.push(key)
  }
  const workout = ritual(c.workout, 'custom', workoutCompletions, {
    daysOfWeek: workoutDays,
    description: c.workoutDesc,
  })

  const rituals: Ritual[] = [
    morningPages,
    move,
    eveningShutdown,
    weeklyReview,
    workout,
  ]

  // ---- Settings & timer -----------------------------------------------------
  const settings: Settings = {
    workspaceName: 'DAYFRAME',
    density: 'spacious',
    notificationsEnabled: false,
    firstVisitCompleted: false,
    language,
    theme: detectInitialTheme(),
    ...stamp,
  }

  const timer: TimerState = {
    mode: 'idle',
    durationSeconds: 25 * 60,
    remainingSeconds: 25 * 60,
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    tasks,
    rituals,
    settings,
    timer,
  }
}

/**
 * A fresh demo store with up-to-date relative dates. Sample tasks/rituals are
 * written in `language` (default English); `settings.language` matches.
 */
export function createMockStore(language: Language = 'en'): DayframeStore {
  return buildMockStore(language)
}

/**
 * An empty-but-valid store (no tasks/rituals). Useful as a clean slate; the
 * default initial store is the populated demo (see `lib/storage.ts`).
 */
export function createEmptyStore(): DayframeStore {
  const now = new Date().toISOString()
  return {
    schemaVersion: SCHEMA_VERSION,
    tasks: [],
    rituals: [],
    settings: {
      workspaceName: 'DAYFRAME',
      density: 'spacious',
      notificationsEnabled: false,
      firstVisitCompleted: false,
      language: 'en',
      theme: detectInitialTheme(),
      createdAt: now,
      updatedAt: now,
    },
    timer: { mode: 'idle', durationSeconds: 25 * 60, remainingSeconds: 25 * 60 },
  }
}
