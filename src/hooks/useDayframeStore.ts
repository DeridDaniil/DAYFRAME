import { useCallback, useState } from 'react'
import type { DayframeStore } from '../types/store'
import type { Task, TaskType } from '../types/task'
import type { Ritual, RitualFrequency } from '../types/ritual'
import type { Settings } from '../types/settings'
import { loadStore, saveStore, resetStore } from '../lib/storage'
import { createEmptyStore } from '../data/mockData'
import { createId } from '../lib/id'
import { getTodayDate } from '../lib/date'

const nowISO = () => new Date().toISOString()

export interface CreateTaskInput {
  title: string
  date?: string
  type?: TaskType
  description?: string
  timeLabel?: string
  timerMinutes?: number
}

export interface CreateRitualInput {
  title: string
  frequency: RitualFrequency
  daysOfWeek?: number[]
  description?: string
}

export interface DayframeStoreApi {
  store: DayframeStore
  setStore: (store: DayframeStore) => void

  resetToDemoData: () => void
  clearLocalData: () => void

  updateSettings: (patch: Partial<Settings>) => void

  createTask: (input: CreateTaskInput) => void
  updateTask: (id: string, patch: Partial<Omit<Task, 'id' | 'createdAt'>>) => void
  deleteTask: (id: string) => void
  toggleTaskCompleted: (id: string) => void

  createRitual: (input: CreateRitualInput) => void
  updateRitual: (
    id: string,
    patch: Partial<Omit<Ritual, 'id' | 'createdAt'>>,
  ) => void
  archiveRitual: (id: string) => void
  toggleRitualCompletionForDate: (id: string, dateKey: string) => void

  setTimerDuration: (minutes: number) => void
  startTimer: (linkedTaskId?: string, durationMinutes?: number) => void
  startFocusTask: (taskId: string) => void
  pauseTimer: () => void
  resetTimer: () => void
  finishTimer: () => void
  tickTimer: () => void
}

/** Focus timer bounds, shared with form validation (1–240 minutes). */
const TIMER_MIN_MINUTES = 1
const TIMER_MAX_MINUTES = 240
const DEFAULT_FOCUS_MINUTES = 25

const clampMinutes = (minutes: number): number => {
  if (!Number.isFinite(minutes)) return DEFAULT_FOCUS_MINUTES
  return Math.min(TIMER_MAX_MINUTES, Math.max(TIMER_MIN_MINUTES, Math.round(minutes)))
}

/**
 * The single source of truth for app data. A thin React wrapper over the
 * localStorage store — every mutation persists immediately. No external state
 * library; `useState` + explicit saves is enough at this scale.
 */
export function useDayframeStore(): DayframeStoreApi {
  const [store, setStoreState] = useState<DayframeStore>(() => loadStore())

  /** Apply an updater against the latest store and persist the result. */
  const apply = useCallback((updater: (prev: DayframeStore) => DayframeStore) => {
    setStoreState((prev) => {
      const next = updater(prev)
      saveStore(next)
      return next
    })
  }, [])

  const setStore = useCallback((next: DayframeStore) => {
    saveStore(next)
    setStoreState(next)
  }, [])

  const resetToDemoData = useCallback(() => {
    setStoreState((prev) => {
      // Demo content in the user's current language; keep their language/theme.
      const fresh = resetStore(prev.settings.language)
      if (fresh.settings.theme === prev.settings.theme) return fresh
      const next: DayframeStore = {
        ...fresh,
        settings: {
          ...fresh.settings,
          theme: prev.settings.theme,
          updatedAt: nowISO(),
        },
      }
      saveStore(next)
      return next
    })
  }, [])

  const clearLocalData = useCallback(() => {
    // Persist an empty-but-valid store so a reload stays empty instead of
    // re-seeding demo data (which only happens when no key exists at all).
    const empty = createEmptyStore()
    saveStore(empty)
    setStoreState(empty)
  }, [])

  const updateSettings = useCallback(
    (patch: Partial<Settings>) =>
      apply((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch, updatedAt: nowISO() },
      })),
    [apply],
  )

  // ---- Tasks ----------------------------------------------------------------
  const createTask = useCallback(
    (input: CreateTaskInput) =>
      apply((prev) => {
        const now = nowISO()
        const task: Task = {
          id: createId(),
          title: input.title,
          description: input.description,
          date: input.date ?? getTodayDate(),
          completed: false,
          type: input.type ?? 'task',
          timeLabel: input.timeLabel,
          timerMinutes: input.timerMinutes,
          createdAt: now,
          updatedAt: now,
        }
        return { ...prev, tasks: [...prev.tasks, task] }
      }),
    [apply],
  )

  const updateTask = useCallback(
    (id: string, patch: Partial<Omit<Task, 'id' | 'createdAt'>>) =>
      apply((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id ? { ...t, ...patch, updatedAt: nowISO() } : t,
        ),
      })),
    [apply],
  )

  const deleteTask = useCallback(
    (id: string) =>
      apply((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      })),
    [apply],
  )

  const toggleTaskCompleted = useCallback(
    (id: string) =>
      apply((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? { ...t, completed: !t.completed, updatedAt: nowISO() }
            : t,
        ),
      })),
    [apply],
  )

  // ---- Rituals --------------------------------------------------------------
  const createRitual = useCallback(
    (input: CreateRitualInput) =>
      apply((prev) => {
        const now = nowISO()
        const ritual: Ritual = {
          id: createId(),
          title: input.title,
          description: input.description,
          frequency: input.frequency,
          daysOfWeek: input.daysOfWeek,
          archived: false,
          completions: [],
          createdAt: now,
          updatedAt: now,
        }
        return { ...prev, rituals: [...prev.rituals, ritual] }
      }),
    [apply],
  )

  const updateRitual = useCallback(
    (id: string, patch: Partial<Omit<Ritual, 'id' | 'createdAt'>>) =>
      apply((prev) => ({
        ...prev,
        rituals: prev.rituals.map((r) =>
          r.id === id ? { ...r, ...patch, updatedAt: nowISO() } : r,
        ),
      })),
    [apply],
  )

  const archiveRitual = useCallback(
    (id: string) =>
      apply((prev) => ({
        ...prev,
        rituals: prev.rituals.map((r) =>
          r.id === id ? { ...r, archived: true, updatedAt: nowISO() } : r,
        ),
      })),
    [apply],
  )

  const toggleRitualCompletionForDate = useCallback(
    (id: string, dateKey: string) =>
      apply((prev) => ({
        ...prev,
        rituals: prev.rituals.map((r) => {
          if (r.id !== id) return r
          const has = r.completions.includes(dateKey)
          return {
            ...r,
            completions: has
              ? r.completions.filter((c) => c !== dateKey)
              : [...r.completions, dateKey].sort(),
            updatedAt: nowISO(),
          }
        }),
      })),
    [apply],
  )

  // ---- Focus timer ----------------------------------------------------------
  // A manual duration change (preset tap or custom picker) detaches any linked
  // focus task — the chosen length is no longer that task's block.
  const setTimerDuration = useCallback(
    (minutes: number) =>
      apply((prev) => {
        const seconds = clampMinutes(minutes) * 60
        return {
          ...prev,
          timer: {
            mode: 'idle',
            durationSeconds: seconds,
            remainingSeconds: seconds,
            linkedTaskId: undefined,
            startedAt: undefined,
          },
        }
      }),
    [apply],
  )

  const startTimer = useCallback(
    (linkedTaskId?: string, durationMinutes?: number) =>
      apply((prev) => {
        const t = prev.timer
        const duration =
          durationMinutes != null ? clampMinutes(durationMinutes) * 60 : t.durationSeconds
        // A fresh duration starts full; otherwise resume what's left (or restart).
        const remaining =
          durationMinutes != null
            ? duration
            : t.remainingSeconds > 0
              ? t.remainingSeconds
              : t.durationSeconds
        return {
          ...prev,
          timer: {
            ...t,
            mode: 'running',
            durationSeconds: duration,
            remainingSeconds: remaining,
            linkedTaskId: linkedTaskId ?? t.linkedTaskId,
            startedAt: nowISO(),
          },
        }
      }),
    [apply],
  )

  // Start a focus block bound to a specific task: use its `timerMinutes` (or the
  // 25-minute default) and run immediately, recording the link.
  const startFocusTask = useCallback(
    (taskId: string) =>
      apply((prev) => {
        const task = prev.tasks.find((tk) => tk.id === taskId)
        const minutes =
          task && Number.isFinite(task.timerMinutes) && (task.timerMinutes ?? 0) > 0
            ? clampMinutes(task.timerMinutes as number)
            : DEFAULT_FOCUS_MINUTES
        const seconds = minutes * 60
        return {
          ...prev,
          timer: {
            mode: 'running',
            durationSeconds: seconds,
            remainingSeconds: seconds,
            linkedTaskId: taskId,
            startedAt: nowISO(),
          },
        }
      }),
    [apply],
  )

  const pauseTimer = useCallback(
    () =>
      apply((prev) =>
        prev.timer.mode === 'running'
          ? { ...prev, timer: { ...prev.timer, mode: 'paused' } }
          : prev,
      ),
    [apply],
  )

  const resetTimer = useCallback(
    () =>
      apply((prev) => ({
        ...prev,
        timer: {
          ...prev.timer,
          mode: 'idle',
          remainingSeconds: prev.timer.durationSeconds,
          startedAt: undefined,
        },
      })),
    [apply],
  )

  const finishTimer = useCallback(
    () =>
      apply((prev) => ({
        ...prev,
        timer: { ...prev.timer, mode: 'finished', remainingSeconds: 0 },
      })),
    [apply],
  )

  const tickTimer = useCallback(
    () =>
      apply((prev) => {
        const t = prev.timer
        if (t.mode !== 'running') return prev
        const next = t.remainingSeconds - 1
        if (next <= 0) {
          return { ...prev, timer: { ...t, remainingSeconds: 0, mode: 'finished' } }
        }
        return { ...prev, timer: { ...t, remainingSeconds: next } }
      }),
    [apply],
  )

  return {
    store,
    setStore,
    resetToDemoData,
    clearLocalData,
    updateSettings,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompleted,
    createRitual,
    updateRitual,
    archiveRitual,
    toggleRitualCompletionForDate,
    setTimerDuration,
    startTimer,
    startFocusTask,
    pauseTimer,
    resetTimer,
    finishTimer,
    tickTimer,
  }
}
