import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'
import { getTodayDate } from '../../lib/date'
import {
  calculateCurrentOverallStreak,
  calculateBestOverallStreak,
} from '../../lib/streak'
import SurfaceSection from '../common/SurfaceSection'
import { MetricBlock } from '../ui'

export default function StreakMetrics() {
  const { t } = useTranslation()
  const { store } = useDayframe()
  const today = getTodayDate()

  const current = calculateCurrentOverallStreak(store.rituals, today)
  const best = calculateBestOverallStreak(store.rituals)

  const engaged = new Set<string>()
  store.tasks.forEach((t) => engaged.add(t.date))
  store.rituals.forEach((r) => {
    if (!r.archived) r.completions.forEach((c) => engaged.add(c))
  })

  return (
    <SurfaceSection index="03" label={t('progress.streak')}>
      <div className="flex flex-wrap gap-x-12 gap-y-8 sm:gap-x-20">
        <MetricBlock value={current} pad label={t('progress.currentStreak')} />
        <MetricBlock value={best} pad label={t('progress.bestStreak')} />
        <MetricBlock value={engaged.size} label={t('progress.daysFramed')} />
      </div>
    </SurfaceSection>
  )
}
