/**
 * Ephemeral focus-timer state. Persisted with the store so a refresh does not
 * silently drop a running block, but no timer *history* is kept in this
 * iteration.
 */
export interface TimerState {
  mode: 'idle' | 'running' | 'paused' | 'finished'
  durationSeconds: number
  remainingSeconds: number
  /** Optional id of the focus task this block is attached to. */
  linkedTaskId?: string
  /** ISO timestamp of when the current run started. */
  startedAt?: string
}

export type TimerMode = TimerState['mode']
