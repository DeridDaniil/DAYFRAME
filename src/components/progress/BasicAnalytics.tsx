import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'
import { calculateAdvancedAnalytics } from '../../lib/progress'
import SurfaceSection from '../common/SurfaceSection'
import { MetricBlock, Divider } from '../ui'

export default function BasicAnalytics() {
  const { t } = useTranslation()
  const { store } = useDayframe()
  const analytics = calculateAdvancedAnalytics(store)

  return (
    <SurfaceSection
      index="06"
      label={t('progress.analyticsTitle')}
      action={
        <span className="type-label text-[var(--ink-50)]">
          {t('progress.analyticsWindow')}
        </span>
      }
    >
      <div className="df-panel border border-[var(--ink-30)] p-7">
        <div className="grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
          <MetricBlock
            size="sm"
            value={analytics.totalActionsClosed}
            pad
            label={t('progress.totalClosed')}
          />
          <MetricBlock
            size="sm"
            value={Math.round(analytics.averageDayCompletion * 100)}
            suffix="%"
            label={t('progress.avgDay')}
          />
          <MetricBlock
            size="sm"
            value={analytics.missedDays}
            pad
            label={t('progress.missedDays')}
          />
          <MetricBlock
            size="sm"
            value={analytics.focusMinutes}
            label={t('progress.focusMinutes')}
          />
        </div>
        <Divider className="my-6" />
        <div className="flex items-center justify-between type-label text-[var(--ink-50)]">
          <span>{t('progress.mostConsistent')}</span>
          <span className="text-[var(--color-ghost-sand)]">
            {analytics.mostConsistentRitualTitle ?? '—'}
          </span>
        </div>
      </div>
    </SurfaceSection>
  )
}
