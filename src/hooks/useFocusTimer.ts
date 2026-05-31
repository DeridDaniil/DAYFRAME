import { useEffect } from 'react'
import { useDayframe } from '../app/DayframeProvider'
import type { TimerState } from '../types/timer'

export interface FocusTimerApi {
  timer: TimerState
  setDuration: (minutes: number) => void
  start: (linkedTaskId?: string, durationMinutes?: number) => void
  startFocusTask: (taskId: string) => void
  pause: () => void
  reset: () => void
}

/**
 * Drives the store-backed focus timer. While the timer is running it ticks once
 * a second; because each tick persists, a reload resumes from roughly where it
 * left off. Wall-clock elapsed during a closed tab is intentionally not
 * reconstructed — the timer simply continues from the last saved second.
 */
export function useFocusTimer(): FocusTimerApi {
  const {
    store,
    setTimerDuration,
    startTimer,
    startFocusTask,
    pauseTimer,
    resetTimer,
    tickTimer,
  } = useDayframe()
  const timer = store.timer

  useEffect(() => {
    if (timer.mode !== 'running') return
    const id = window.setInterval(() => tickTimer(), 1000)
    return () => window.clearInterval(id)
  }, [timer.mode, tickTimer])

  return {
    timer,
    setDuration: setTimerDuration,
    start: startTimer,
    startFocusTask,
    pause: pauseTimer,
    reset: resetTimer,
  }
}
