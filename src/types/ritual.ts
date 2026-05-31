/**
 * A repeating practice.
 *
 * Scheduling rules (see `lib/ritualSchedule.ts`):
 *  - daily   → scheduled every day.
 *  - weekly  → available across the current week until completed once.
 *  - custom  → scheduled only on the weekdays listed in `daysOfWeek`.
 *
 * `daysOfWeek` uses JS weekday numbering:
 *   0 = Sunday, 1 = Monday, 2 = Tuesday, 3 = Wednesday,
 *   4 = Thursday, 5 = Friday, 6 = Saturday.
 *
 * Archived rituals never participate in today's actions, scheduling or
 * progress.
 */
export interface Ritual {
  id: string
  title: string
  description?: string
  frequency: 'daily' | 'weekly' | 'custom'
  /** Required for `custom`; weekdays the ritual is scheduled on. */
  daysOfWeek?: number[]
  archived: boolean
  /** Completion dates in `YYYY-MM-DD` format. */
  completions: string[]
  createdAt: string
  updatedAt: string
}

export type RitualFrequency = Ritual['frequency']
