import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'
import { getTodayDate, getLastNDays } from '../../lib/date'
import { isRitualCompletedOnDate } from '../../lib/ritualSchedule'
import { calculateCurrentRitualStreak } from '../../lib/streak'
import SurfaceSection from '../common/SurfaceSection'
import EmptyState from '../common/EmptyState'
import { ProgressSquares, type SquareState } from '../ui'

const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n))

const FREQUENCY_KEY: Record<string, string> = {
  daily: 'forms.daily',
  weekly: 'forms.weekly',
  custom: 'forms.custom',
}

export default function RitualProgressList() {
  const { t } = useTranslation()
  const { store } = useDayframe()
  const today = getTodayDate()
  const last7 = getLastNDays(7, today)
  const rituals = store.rituals.filter((r) => !r.archived)

  return (
    <SurfaceSection
      index="05"
      label={t('progress.ritualTitle')}
      action={
        <span className="type-label text-[var(--ink-50)]">
          {t('progress.days7')}
        </span>
      }
    >
      {rituals.length === 0 ? (
        <EmptyState
          title={t('progress.emptyRitualsTitle')}
          description={t('progress.emptyRitualsBody')}
        />
      ) : (
        <ul className="divide-y divide-[var(--ink-15)] border-y border-[var(--ink-15)]">
          {rituals.map((ritual) => {
            const states: SquareState[] = last7.map((day) => {
              if (isRitualCompletedOnDate(ritual, day)) return 'done'
              if (day === today) return 'active'
              return 'open'
            })
            const streak = calculateCurrentRitualStreak(ritual, today)
            return (
              <li
                key={ritual.id}
                className="flex items-center justify-between gap-6 py-5"
              >
                <div className="min-w-0">
                  <p className="text-[15px] text-[var(--ink-100)] truncate">
                    {ritual.title}
                  </p>
                  <p className="type-label text-[var(--ink-50)] mt-1">
                    {t(FREQUENCY_KEY[ritual.frequency])} · {pad2(streak)}{' '}
                    {t('progress.days')}
                  </p>
                </div>
                <ProgressSquares states={states} size={14} gap={6} />
              </li>
            )
          })}
        </ul>
      )}
    </SurfaceSection>
  )
}
