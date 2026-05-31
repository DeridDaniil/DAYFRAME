import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'
import { getTodayDate } from '../../lib/date'
import {
  calculateDayCompletionRate,
  calculateWeekCompletionRate,
} from '../../lib/progress'
import SurfaceSection from '../common/SurfaceSection'
import { MetricBlock } from '../ui'

export default function ProgressMetrics() {
  const { t } = useTranslation()
  const { store } = useDayframe()
  const today = getTodayDate()
  const todayRate = Math.round(calculateDayCompletionRate(store, today) * 100)
  const weekRate = Math.round(calculateWeekCompletionRate(store, today) * 100)

  return (
    <div className="md:grid md:grid-cols-2 md:gap-8 lg:gap-12">
      <SurfaceSection index="01" label={t('progress.todayCompletion')}>
        <MetricBlock
          size="lg"
          value={todayRate}
          suffix="%"
          label={t('progress.ofTodayClosed')}
        />
      </SurfaceSection>
      <SurfaceSection index="02" label={t('progress.weekCompletion')}>
        <MetricBlock
          size="lg"
          value={weekRate}
          suffix="%"
          label={t('progress.ofWeekClosed')}
        />
      </SurfaceSection>
    </div>
  )
}
