/**
 * A single actionable item for a given day.
 *
 * A "focus" task is simply a task with `type: "focus"` — there is no separate
 * FocusBlock entity and no dedicated route. Focus tasks may carry a
 * `timerMinutes` hint for the (future) focus timer.
 */
export interface Task {
  id: string
  title: string
  description?: string
  /** Day this task belongs to, in `YYYY-MM-DD` format. */
  date: string
  completed: boolean
  type: 'task' | 'focus'
  /** Optional human time label, e.g. "09:00". */
  timeLabel?: string
  /** Optional focus duration in minutes, e.g. 25, 45, 60. */
  timerMinutes?: number
  createdAt: string
  updatedAt: string
}

export type TaskType = Task['type']
