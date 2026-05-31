/**
 * Date helpers for DAYFRAME.
 *
 * Canonical key format is `YYYY-MM-DD`, always interpreted in the user's local
 * timezone (no UTC drift). Weeks start on Monday. No external date library.
 */

const pad2 = (n: number): string => (n < 10 ? `0${n}` : String(n))

/** Today as a `YYYY-MM-DD` key in local time. */
export function getTodayDate(): string {
  return formatDateKey(new Date())
}

/** Format a Date as a local `YYYY-MM-DD` key. */
export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

/**
 * Parse a `YYYY-MM-DD` key into a local Date at midnight. Parsing the parts
 * explicitly avoids the UTC interpretation `new Date("2026-05-31")` would use.
 */
export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

/** Return a new key `amount` days from `dateKey` (amount may be negative). */
export function addDays(dateKey: string, amount: number): string {
  const date = parseDateKey(dateKey)
  date.setDate(date.getDate() + amount)
  return formatDateKey(date)
}

/**
 * Last `count` day-keys ending at `endDateKey` (inclusive), oldest first.
 * Defaults to ending today. `getLastNDays(14)` → 14 keys up to and incl. today.
 */
export function getLastNDays(count: number, endDateKey: string = getTodayDate()): string[] {
  const days: string[] = []
  for (let i = count - 1; i >= 0; i--) {
    days.push(addDays(endDateKey, -i))
  }
  return days
}

/** JS weekday for a key: 0 = Sunday … 6 = Saturday. */
export function getWeekday(dateKey: string): number {
  return parseDateKey(dateKey).getDay()
}

/** Monday-based start of the week containing `dateKey`, as a key. */
export function startOfWeek(dateKey: string): string {
  const weekday = getWeekday(dateKey) // 0..6, Sun..Sat
  const daysSinceMonday = (weekday + 6) % 7 // Mon→0, Sun→6
  return addDays(dateKey, -daysSinceMonday)
}

/**
 * Stable identifier for a week — the Monday key of that week. Two dates share a
 * week iff they share a week key.
 */
export function getWeekKey(dateKey: string): string {
  return startOfWeek(dateKey)
}

/** True if both keys fall in the same Monday-based week. */
export function isSameWeek(a: string, b: string): boolean {
  return getWeekKey(a) === getWeekKey(b)
}

/** Sunday key that ends the week containing `dateKey`. */
export function endOfWeek(dateKey: string): string {
  return addDays(startOfWeek(dateKey), 6)
}

/** First day of the calendar month containing `dateKey`. */
export function startOfMonth(dateKey: string): string {
  const [y, m] = dateKey.split('-')
  return `${y}-${m}-01`
}
