import type { Task } from '../types/task'
import type { DayframeStore } from '../types/store'
import {
  getTodayDate,
  getLastNDays,
  startOfWeek,
  startOfMonth,
  addDays,
} from './date'
import {
  getScheduledRitualsForDate,
  isRitualCompletedOnDate,
} from './ritualSchedule'

/** A day is "completed" once at least this share of its actions are closed. */
export const DAY_COMPLETION_THRESHOLD = 0.7

/** A unified open/closed item for a day — a task or a scheduled ritual. */
export interface TodayAction {
  id: string
  kind: 'task' | 'ritual'
  title: string
  completed: boolean
  /** Underlying Task.id or Ritual.id. */
  sourceId: string
}

/** One cell of the progress grid. */
export interface ProgressGridDay {
  date: string
  completionRate: number
  completed: boolean
  hasData: boolean
  isToday: boolean
}

export interface AdvancedAnalytics {
  totalActionsClosed: number
  averageDayCompletion: number
  missedDays: number
  focusMinutes: number
  mostConsistentRitualTitle?: string
}

// ---- Task selectors --------------------------------------------------------

export function getTasksForDate(tasks: Task[], dateKey: string): Task[] {
  return tasks.filter((t) => t.date === dateKey)
}

export function getCompletedTasksForDate(tasks: Task[], dateKey: string): Task[] {
  return tasks.filter((t) => t.date === dateKey && t.completed)
}

export function getTodayTasks(tasks: Task[]): Task[] {
  return getTasksForDate(tasks, getTodayDate())
}

export function getCompletedTodayTasks(tasks: Task[]): Task[] {
  return getCompletedTasksForDate(tasks, getTodayDate())
}

// ---- Actions (tasks + scheduled rituals) -----------------------------------

/**
 * Every action that defines a given day: its tasks plus the rituals scheduled
 * that day. Ritual completion is resolved against the exact date.
 */
export function getTodayActions(
  store: DayframeStore,
  dateKey: string = getTodayDate(),
): TodayAction[] {
  const taskActions: TodayAction[] = getTasksForDate(store.tasks, dateKey).map(
    (t) => ({
      id: `task:${t.id}`,
      kind: 'task',
      title: t.title,
      completed: t.completed,
      sourceId: t.id,
    }),
  )

  const ritualActions: TodayAction[] = getScheduledRitualsForDate(
    store.rituals,
    dateKey,
  ).map((r) => ({
    id: `ritual:${r.id}`,
    kind: 'ritual',
    title: r.title,
    completed: isRitualCompletedOnDate(r, dateKey),
    sourceId: r.id,
  }))

  return [...taskActions, ...ritualActions]
}

// ---- Completion rates ------------------------------------------------------

/** Share of a day's actions that are closed. 0 when there are no actions. */
export function calculateDayCompletionRate(
  store: DayframeStore,
  dateKey: string = getTodayDate(),
): number {
  const actions = getTodayActions(store, dateKey)
  if (actions.length === 0) return 0
  const done = actions.filter((a) => a.completed).length
  return done / actions.length
}

/** A day with actions whose completion rate clears the threshold. */
export function isDayCompleted(store: DayframeStore, dateKey: string): boolean {
  const actions = getTodayActions(store, dateKey)
  if (actions.length === 0) return false // no data ≠ completed
  const done = actions.filter((a) => a.completed).length
  return done / actions.length >= DAY_COMPLETION_THRESHOLD
}

/** Aggregate completion across a key range (sum done / sum total). */
function aggregateRate(store: DayframeStore, dateKeys: string[]): number {
  let total = 0
  let done = 0
  for (const key of dateKeys) {
    const actions = getTodayActions(store, key)
    total += actions.length
    done += actions.filter((a) => a.completed).length
  }
  return total === 0 ? 0 : done / total
}

/** Range of keys from `from` to `to` inclusive. */
function dateRange(from: string, to: string): string[] {
  const keys: string[] = []
  let cursor = from
  while (cursor <= to) {
    keys.push(cursor)
    cursor = addDays(cursor, 1)
  }
  return keys
}

/** Completion across the current week, Monday → `dateKey` (no future days). */
export function calculateWeekCompletionRate(
  store: DayframeStore,
  dateKey: string = getTodayDate(),
): number {
  return aggregateRate(store, dateRange(startOfWeek(dateKey), dateKey))
}

/** Completion across the calendar month, 1st → `dateKey` (no future days). */
export function calculateMonthCompletionRate(
  store: DayframeStore,
  dateKey: string = getTodayDate(),
): number {
  return aggregateRate(store, dateRange(startOfMonth(dateKey), dateKey))
}

// ---- Progress grid ---------------------------------------------------------

/**
 * The last `days` days as grid cells, oldest first. Distinguishes completed,
 * incomplete, no-data and today.
 */
export function buildProgressGrid(
  store: DayframeStore,
  days: number = 14,
  endDateKey: string = getTodayDate(),
): ProgressGridDay[] {
  const today = getTodayDate()
  return getLastNDays(days, endDateKey).map((date) => {
    const actions = getTodayActions(store, date)
    const total = actions.length
    const done = actions.filter((a) => a.completed).length
    const completionRate = total === 0 ? 0 : done / total
    return {
      date,
      completionRate,
      completed: total > 0 && completionRate >= DAY_COMPLETION_THRESHOLD,
      hasData: total > 0,
      isToday: date === today,
    }
  })
}

// ---- Advanced analytics ----------------------------------------------------

export function calculateAdvancedAnalytics(
  store: DayframeStore,
): AdvancedAnalytics {
  const activeRituals = store.rituals.filter((r) => !r.archived)

  const completedTasks = store.tasks.filter((t) => t.completed).length
  const ritualCompletions = activeRituals.reduce(
    (sum, r) => sum + r.completions.length,
    0,
  )
  const totalActionsClosed = completedTasks + ritualCompletions

  const focusMinutes = store.tasks
    .filter((t) => t.type === 'focus' && t.completed)
    .reduce((sum, t) => sum + (t.timerMinutes ?? 0), 0)

  // Average day completion + missed days over the trailing 14 days with data.
  const grid = buildProgressGrid(store, 14)
  const withData = grid.filter((d) => d.hasData)
  const averageDayCompletion =
    withData.length === 0
      ? 0
      : withData.reduce((sum, d) => sum + d.completionRate, 0) / withData.length
  const missedDays = withData.filter((d) => !d.completed).length

  let mostConsistentRitualTitle: string | undefined
  let best = -1
  for (const r of activeRituals) {
    if (r.completions.length > best) {
      best = r.completions.length
      mostConsistentRitualTitle = r.title
    }
  }

  return {
    totalActionsClosed,
    averageDayCompletion,
    missedDays,
    focusMinutes,
    mostConsistentRitualTitle,
  }
}
