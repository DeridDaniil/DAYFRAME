/**
 * Lightweight, dependency-free manual test harness for the DAYFRAME data layer.
 *
 * Not wired to a test runner. Run it from a browser console (or a scratch
 * import) to sanity-check the pure logic:
 *
 *   import { runManualTests } from './lib/__manualTests'
 *   runManualTests()
 *
 * Fixtures are hand-built and dates are passed explicitly where possible so the
 * results do not depend on the real calendar.
 */

import type { DayframeStore } from '../types/store'
import type { Task } from '../types/task'
import type { Ritual } from '../types/ritual'
import { SCHEMA_VERSION } from '../types/store'
import {
  getTodayDate,
  addDays,
  getWeekday,
  isSameWeek,
} from './date'
import {
  isRitualScheduledOnDate,
  isRitualScheduledToday,
  isWeeklyRitualCompletedThisWeek,
  isRitualKeptForDate,
  getTodayRitualList,
} from './ritualSchedule'
import { parseImportedJson } from './exportImport'
import {
  getTodayActions,
  calculateDayCompletionRate,
  isDayCompleted,
  buildProgressGrid,
  calculateAdvancedAnalytics,
} from './progress'
import {
  calculateCurrentRitualStreak,
  calculateBestRitualStreak,
} from './streak'
import { isValidStore, isValidTask, isValidSettings } from './validation'
import { safeParseStore, normalizeStore } from './storage'
import { formatDisplayDate, getWeekdayLabels } from './formatters'
import { createMockStore } from '../data/mockData'

interface Result {
  name: string
  pass: boolean
  detail?: string
}

const results: Result[] = []
function check(name: string, pass: boolean, detail?: string): void {
  results.push({ name, pass, detail })
}

// ---- fixtures --------------------------------------------------------------

const now = '2026-01-01T00:00:00.000Z'

function makeRitual(partial: Partial<Ritual> & Pick<Ritual, 'frequency'>): Ritual {
  return {
    id: 'r-' + Math.random().toString(36).slice(2),
    title: 'Test ritual',
    archived: false,
    completions: [],
    createdAt: now,
    updatedAt: now,
    ...partial,
  }
}

function makeTask(partial: Partial<Task> & Pick<Task, 'date'>): Task {
  return {
    id: 't-' + Math.random().toString(36).slice(2),
    title: 'Test task',
    completed: false,
    type: 'task',
    createdAt: now,
    updatedAt: now,
    ...partial,
  }
}

function makeStore(tasks: Task[], rituals: Ritual[]): DayframeStore {
  return {
    schemaVersion: SCHEMA_VERSION,
    tasks,
    rituals,
    settings: {
      workspaceName: 'Test',
      density: 'spacious',
      notificationsEnabled: false,
      firstVisitCompleted: true,
      language: 'en',
      theme: 'dark',
      createdAt: now,
      updatedAt: now,
    },
    timer: { mode: 'idle', durationSeconds: 1500, remainingSeconds: 1500 },
  }
}

/** N most-recent custom-scheduled keys up to and including `todayKey`. */
function scheduledBack(
  todayKey: string,
  daysOfWeek: number[],
  count: number,
): string[] {
  const out: string[] = []
  let cursor = todayKey
  let guard = 0
  while (out.length < count && guard < 400) {
    if (daysOfWeek.includes(getWeekday(cursor))) out.push(cursor)
    cursor = addDays(cursor, -1)
    guard++
  }
  return out
}

// ---- tests -----------------------------------------------------------------

export function runManualTests(): boolean {
  results.length = 0
  const today = getTodayDate()

  // 1 — daily ritual scheduled today
  const daily = makeRitual({ frequency: 'daily' })
  check('daily ritual scheduled today', isRitualScheduledToday(daily))

  // 2 — custom ritual scheduled only on selected weekdays
  const wd = getWeekday(today)
  const otherDay = addDays(today, 1)
  const custom = makeRitual({ frequency: 'custom', daysOfWeek: [wd] })
  check(
    'custom scheduled on its weekday',
    isRitualScheduledOnDate(custom, today),
  )
  check(
    'custom NOT scheduled on a different weekday',
    getWeekday(otherDay) === wd ||
      !isRitualScheduledOnDate(custom, otherDay),
  )
  const emptyCustom = makeRitual({ frequency: 'custom', daysOfWeek: [] })
  check(
    'custom with empty daysOfWeek never scheduled',
    !isRitualScheduledOnDate(emptyCustom, today),
  )

  // 3 — weekly ritual completed this week
  const weekly = makeRitual({ frequency: 'weekly', completions: [today] })
  check(
    'weekly completed this week detected',
    isWeeklyRitualCompletedThisWeek(weekly, today),
  )
  const sameWeekOther = isSameWeek(today, addDays(today, 1))
    ? addDays(today, 1)
    : addDays(today, -1)
  check(
    'weekly occupies single slot (not open on other days of week)',
    sameWeekOther === today ||
      !isRitualScheduledOnDate(weekly, sameWeekOther),
  )

  // 4 — archived ritual never scheduled
  const archived = makeRitual({ frequency: 'daily', archived: true })
  check('archived ritual not scheduled', !isRitualScheduledOnDate(archived, today))

  // 5 — totalActions === 0 ⇒ no data, not missed
  const emptyStore = makeStore([], [])
  const emptyGrid = buildProgressGrid(emptyStore, 3, today)
  const lastEmpty = emptyGrid[emptyGrid.length - 1]
  check('no-data day hasData=false', lastEmpty.hasData === false)
  check('no-data day completed=false', lastEmpty.completed === false)
  check(
    'no-data day not counted as missed',
    calculateAdvancedAnalytics(emptyStore).missedDays === 0,
  )

  // 6 — completionRate >= 0.7 makes a day completed
  const tasks10 = Array.from({ length: 10 }, (_, i) =>
    makeTask({ date: today, completed: i < 7 }),
  )
  const store70 = makeStore(tasks10, [])
  check(
    'completion rate is 0.7',
    Math.abs(calculateDayCompletionRate(store70, today) - 0.7) < 1e-9,
  )
  check('day with 0.7 is completed', isDayCompleted(store70, today))
  const tasks10x6 = Array.from({ length: 10 }, (_, i) =>
    makeTask({ date: today, completed: i < 6 }),
  )
  check(
    'day with 0.6 is not completed',
    !isDayCompleted(makeStore(tasks10x6, []), today),
  )
  check(
    'today actions = tasks + scheduled rituals',
    getTodayActions(makeStore([makeTask({ date: today })], [daily]), today)
      .length === 2,
  )

  // 7 — daily streak (+ grace)
  const dailyStreak = makeRitual({
    frequency: 'daily',
    completions: [0, 1, 2, 3, 4].map((n) => addDays(today, -n)),
  })
  check(
    'daily current streak = 5',
    calculateCurrentRitualStreak(dailyStreak, today) === 5,
  )
  const dailyGrace = makeRitual({
    frequency: 'daily',
    completions: [1, 2, 3].map((n) => addDays(today, -n)), // not today
  })
  check(
    'daily streak grace counts to yesterday = 3',
    calculateCurrentRitualStreak(dailyGrace, today) === 3,
  )
  check('daily best streak = 5', calculateBestRitualStreak(dailyStreak) === 5)

  // 8 — custom streak by scheduled days
  const mwf = [1, 3, 5]
  const scheduled3 = scheduledBack(today, mwf, 3)
  const customStreak = makeRitual({
    frequency: 'custom',
    daysOfWeek: mwf,
    completions: scheduled3,
  })
  // Three consecutive scheduled days completed ⇒ streak 3, whether or not
  // today itself is a scheduled day (non-scheduled gaps don't count).
  check(
    'custom current streak counts scheduled days only',
    calculateCurrentRitualStreak(customStreak, today) === 3,
  )
  // A missed scheduled day in the middle breaks the streak.
  const brokenCustom = makeRitual({
    frequency: 'custom',
    daysOfWeek: mwf,
    completions: [scheduled3[0], scheduled3[2]], // skip the middle scheduled day
  })
  check(
    'custom streak breaks on a missed scheduled day',
    calculateCurrentRitualStreak(brokenCustom, today) <= 1,
  )

  // 9 — weekly streak by weeks (+ grace)
  const weeklyStreak = makeRitual({
    frequency: 'weekly',
    completions: [today, addDays(today, -7), addDays(today, -14)],
  })
  check(
    'weekly current streak = 3',
    calculateCurrentRitualStreak(weeklyStreak, today) === 3,
  )
  const weeklyGrace = makeRitual({
    frequency: 'weekly',
    completions: [addDays(today, -7), addDays(today, -14)], // none this week
  })
  check(
    'weekly grace counts to last week = 2',
    calculateCurrentRitualStreak(weeklyGrace, today) === 2,
  )
  check('weekly best streak = 3', calculateBestRitualStreak(weeklyStreak) === 3)

  // 10 — corrupted localStorage / validation fallback
  check('safeParseStore returns null on broken JSON', safeParseStore('{ nope') === null)
  check(
    'safeParseStore returns null on wrong shape',
    safeParseStore(JSON.stringify({ hello: 'world' })) === null,
  )
  check('isValidStore rejects garbage', !isValidStore({ schemaVersion: 99 }))
  check('isValidTask rejects garbage', !isValidTask({}))
  check('mock store is valid', isValidStore(createMockStore()))
  check(
    'safeParseStore round-trips a valid store',
    safeParseStore(JSON.stringify(createMockStore())) !== null,
  )

  // 11 — weekly counts as kept this week (TodaySummary / RitualList parity)
  const weeklyKeptEarlier = makeRitual({
    frequency: 'weekly',
    // Completed earlier in this week (its Monday), not today.
    completions: [addDays(today, isSameWeek(today, addDays(today, -1)) ? -1 : 0)],
  })
  check(
    'weekly completed this week counts as kept',
    isRitualKeptForDate(weeklyKeptEarlier, today),
  )
  check(
    'today ritual list includes a weekly kept this week',
    getTodayRitualList([weeklyKeptEarlier], today).length === 1,
  )

  // 12 — strengthened validation
  const goodTask = makeTask({ date: today })
  check('valid task passes', isValidTask(goodTask))
  check(
    'task with bad date format rejected',
    !isValidTask({ ...goodTask, date: '2026/01/01' }),
  )
  check(
    'task missing createdAt rejected',
    !isValidTask({ ...goodTask, createdAt: undefined }),
  )
  const customNoDays = {
    ...makeRitual({ frequency: 'custom' }),
    daysOfWeek: [] as number[],
  }
  check('custom ritual without weekdays rejected', !isValidStore(makeStore([], [customNoDays])))
  const customBadDay = {
    ...makeRitual({ frequency: 'custom' }),
    daysOfWeek: [9],
  }
  check('custom ritual with invalid weekday rejected', !isValidStore(makeStore([], [customBadDay])))

  // 13 — import parsing
  const exported = JSON.stringify(createMockStore())
  const importOk = parseImportedJson(exported)
  check('parseImportedJson accepts a valid backup', importOk.ok === true)
  check('parseImportedJson rejects broken JSON', parseImportedJson('{bad').ok === false)
  check(
    'parseImportedJson rejects wrong shape',
    parseImportedJson(JSON.stringify({ nope: 1 })).ok === false,
  )

  // 14 — language/theme migration & validation (back-compat)
  const legacyStore = makeStore([], [])
  // Simulate an older store/backup with no language/theme.
  const legacySettings = { ...legacyStore.settings } as Record<string, unknown>
  delete legacySettings.language
  delete legacySettings.theme
  check(
    'settings without language/theme still validates (back-compat)',
    isValidSettings(legacySettings),
  )
  check(
    'settings with invalid language is rejected',
    !isValidSettings({ ...legacyStore.settings, language: 'de' }),
  )
  const migrated = normalizeStore({
    ...legacyStore,
    settings: legacySettings as never,
  })
  check(
    'normalizeStore fills missing language with en',
    migrated.settings.language === 'en',
  )
  check(
    'normalizeStore fills missing theme with a concrete value',
    migrated.settings.theme === 'dark' || migrated.settings.theme === 'light',
  )
  const importedLegacy = parseImportedJson(
    JSON.stringify({ ...legacyStore, settings: legacySettings }),
  )
  check(
    'import migrates a legacy backup (no language/theme)',
    importedLegacy.ok === true &&
      importedLegacy.store.settings.language === 'en',
  )

  // 15 — localized date / weekday formatting
  const enDate = formatDisplayDate('2026-05-31', 'en')
  const ruDate = formatDisplayDate('2026-05-31', 'ru')
  check('EN date keeps Latin month (MAY)', enDate.includes('MAY'))
  check('RU date has no Latin letters', !/[A-Za-z]/.test(ruDate))
  const enDays = getWeekdayLabels('en')
  const ruDays = getWeekdayLabels('ru')
  check('weekday labels count = 7', enDays.length === 7 && ruDays.length === 7)
  check('weekday labels are localized (MON ≠ ПН)', enDays[0] !== ruDays[0])
  check('EN first weekday is MON', enDays[0] === 'MON')

  // 16 — language-aware demo data
  const enDemo = createMockStore('en')
  const ruDemo = createMockStore('ru')
  const hasCyrillic = (s: string) => /[А-Яа-яЁё]/.test(s)
  check('EN demo titles have no Cyrillic', !enDemo.tasks.some((t) => hasCyrillic(t.title)))
  check('RU demo titles are Cyrillic', ruDemo.tasks.every((t) => hasCyrillic(t.title)))
  check('RU demo rituals are Cyrillic', ruDemo.rituals.every((r) => hasCyrillic(r.title)))
  check('demo settings.language matches requested', ruDemo.settings.language === 'ru')
  check('default demo language is en', createMockStore().settings.language === 'en')
  check('RU demo store is still valid', isValidStore(ruDemo))

  // ---- report --------------------------------------------------------------
  const failed = results.filter((r) => !r.pass)
  for (const r of results) {
    // eslint-disable-next-line no-console
    console.log(`${r.pass ? '✓' : '✗'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`)
  }
  // eslint-disable-next-line no-console
  console.log(
    `\nDAYFRAME manual tests: ${results.length - failed.length}/${results.length} passed`,
  )
  return failed.length === 0
}
