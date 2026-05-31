import type { Language } from '../types/settings'
import { parseDateKey } from './date'

/**
 * Locale-aware display formatting. Dates are still STORED as `YYYY-MM-DD`
 * (see lib/date); this only affects what the user sees. Uses the platform
 * Intl APIs — no data libraries, no internal date keys are translated.
 */

const localeFor = (language: Language): string =>
  language === 'ru' ? 'ru-RU' : 'en-US'

/** Strip the Russian era suffix (" г.") and stray commas for a clean mono label. */
function tidy(value: string): string {
  return value.replace(/\s*г\.?$/i, '').replace(/,/g, '').trim()
}

/** e.g. EN → "MONDAY · 31 MAY 2026", RU → "ПОНЕДЕЛЬНИК · 31 МАЯ 2026". */
export function formatDisplayDate(dateKey: string, language: Language): string {
  const date = parseDateKey(dateKey)
  const locale = localeFor(language)
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(date)
  const rest = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
  return `${weekday} · ${tidy(rest)}`.toUpperCase()
}

/** Just the weekday, uppercased — EN "MONDAY", RU "ПОНЕДЕЛЬНИК". */
export function formatWeekday(dateKey: string, language: Language): string {
  const date = parseDateKey(dateKey)
  return new Intl.DateTimeFormat(localeFor(language), { weekday: 'long' })
    .format(date)
    .toUpperCase()
}

/**
 * Short weekday labels, Monday → Sunday, uppercased.
 * EN → MON…SUN, RU → ПН…ВС. (2024-01-01 is a Monday.)
 */
export function getWeekdayLabels(language: Language): string[] {
  const fmt = new Intl.DateTimeFormat(localeFor(language), { weekday: 'short' })
  const monday = new Date(2024, 0, 1)
  const labels: string[] = []
  for (let i = 0; i < 7; i++) {
    const day = new Date(monday)
    day.setDate(monday.getDate() + i)
    labels.push(fmt.format(day).replace(/\.$/, '').toUpperCase())
  }
  return labels
}
