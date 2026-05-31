import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import type { Ritual } from '../../types/ritual'
import { useDayframe } from '../../app/DayframeProvider'
import { getTodayDate, isSameWeek } from '../../lib/date'
import {
  isWeeklyRitualCompletedThisWeek,
  isRitualKeptForDate,
  getTodayRitualList,
} from '../../lib/ritualSchedule'
import { calculateCurrentRitualStreak } from '../../lib/streak'
import SurfaceSection from '../common/SurfaceSection'
import EmptyState from '../common/EmptyState'
import { SquareMark } from '../ui'

interface RitualListProps {
  onEdit: (ritual: Ritual) => void
  onRequestArchive: (ritual: Ritual) => void
}

const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n))

const rowAction =
  'font-mono uppercase tracking-[0.16em] text-[11px] text-[var(--ink-50)] ' +
  'hover:text-[var(--color-ghost-sand)] min-h-[44px] inline-flex items-center px-2 transition-colors'

// `df-row-actions` (globals.css): quiet-until-hover on pointer devices, always
// visible on touch. The `-mr-2` pulls the padded tap targets flush to the edge.
const rowActions = 'df-row-actions flex items-center gap-2 -mr-2'

function statusLabel(ritual: Ritual, done: boolean, t: TFunction): string {
  if (ritual.frequency === 'weekly') {
    return done ? t('workspace.doneThisWeek') : t('workspace.openThisWeek')
  }
  return done ? t('workspace.doneToday') : t('workspace.openToday')
}

const FREQUENCY_KEY: Record<Ritual['frequency'], string> = {
  daily: 'forms.daily',
  weekly: 'forms.weekly',
  custom: 'forms.custom',
}

export default function RitualList({ onEdit, onRequestArchive }: RitualListProps) {
  const { t } = useTranslation()
  const { store, toggleRitualCompletionForDate, updateRitual } = useDayframe()
  const reduceMotion = useReducedMotion()
  const today = getTodayDate()

  const todayRituals = getTodayRitualList(store.rituals, today)
  const keptCount = todayRituals.filter((r) => isRitualKeptForDate(r, today)).length

  function handleToggle(ritual: Ritual) {
    if (
      ritual.frequency === 'weekly' &&
      isWeeklyRitualCompletedThisWeek(ritual, today)
    ) {
      // Un-keeping a weekly clears its completion(s) for the current week.
      updateRitual(ritual.id, {
        completions: ritual.completions.filter((c) => !isSameWeek(c, today)),
      })
      return
    }
    toggleRitualCompletionForDate(ritual.id, today)
  }

  return (
    <SurfaceSection
      index="02"
      label={t('workspace.ritualsTitle')}
      action={
        todayRituals.length > 0 ? (
          <span className="type-label text-[var(--ink-50)]">
            {keptCount} / {todayRituals.length}
          </span>
        ) : undefined
      }
    >
      {todayRituals.length === 0 ? (
        <EmptyState
          title={t('workspace.emptyRitualsTitle')}
          description={t('workspace.emptyRitualsBody')}
        />
      ) : (
        <ul className="divide-y divide-[var(--ink-15)] border-y border-[var(--ink-15)]">
          <AnimatePresence initial={false}>
          {todayRituals.map((ritual) => {
            const done = isRitualKeptForDate(ritual, today)
            const streak = calculateCurrentRitualStreak(ritual, today)
            return (
              <motion.li
                key={ritual.id}
                layout={!reduceMotion}
                initial={reduceMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="group flex items-start gap-3 py-[var(--space-row)]"
              >
                <motion.button
                  type="button"
                  aria-pressed={done}
                  aria-label={ritual.title}
                  onClick={() => handleToggle(ritual)}
                  whileTap={reduceMotion ? undefined : { scale: 0.82 }}
                  className="-m-2 p-2 min-h-[44px] flex items-center"
                >
                  <SquareMark state={done ? 'done' : 'open'} size={15} />
                </motion.button>

                <div className="flex-1 min-w-0">
                  <span
                    className={
                      'text-[15px] transition-colors duration-200 ' +
                      (done ? 'text-[var(--ink-50)]' : 'text-[var(--ink-100)]')
                    }
                  >
                    {ritual.title}
                  </span>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="type-label text-[var(--ink-50)]">
                      {t(FREQUENCY_KEY[ritual.frequency])} ·{' '}
                      {statusLabel(ritual, done, t)}
                    </span>
                    <span className="type-label text-[var(--ink-50)]">
                      {pad2(streak)} {t('workspace.days')}
                    </span>
                    <span className="flex-1" />
                    <div className={rowActions}>
                      <button
                        type="button"
                        onClick={() => onEdit(ritual)}
                        className={rowAction}
                      >
                        {t('common.edit')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestArchive(ritual)}
                        className={rowAction}
                      >
                        {t('common.archive')}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.li>
            )
          })}
          </AnimatePresence>
        </ul>
      )}
    </SurfaceSection>
  )
}
