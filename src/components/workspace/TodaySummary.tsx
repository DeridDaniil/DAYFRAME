import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'
import { getTodayDate } from '../../lib/date'
import { formatDisplayDate } from '../../lib/formatters'
import {
  getTodayActions,
  calculateDayCompletionRate,
} from '../../lib/progress'
import {
  getTodayRitualList,
  isRitualKeptForDate,
} from '../../lib/ritualSchedule'
import { calculateCurrentOverallStreak } from '../../lib/streak'
import { MetricBlock, GhostButton } from '../ui'
import EmptyState from '../common/EmptyState'

interface TodaySummaryProps {
  onAddTask: () => void
}

export default function TodaySummary({ onAddTask }: TodaySummaryProps) {
  const { t } = useTranslation()
  const { store, resetToDemoData } = useDayframe()
  const today = getTodayDate()
  const workspaceName = store.settings.workspaceName
  const language = store.settings.language

  const actions = getTodayActions(store, today)
  const closed = actions.filter((a) => a.completed).length

  // Match RitualList: weekly kept-this-week counts as kept, daily/custom by day.
  const todayRituals = getTodayRitualList(store.rituals, today)
  const ritualsKept = todayRituals.filter((r) =>
    isRitualKeptForDate(r, today),
  ).length

  const dayRate = Math.round(calculateDayCompletionRate(store, today) * 100)
  const overallStreak = calculateCurrentOverallStreak(store.rituals, today)

  const activeRituals = store.rituals.filter((r) => !r.archived)
  const fullyEmpty = store.tasks.length === 0 && activeRituals.length === 0

  return (
    <section className="pt-10 pb-8">
      <p className="type-label text-[var(--ink-50)]">
        {workspaceName.toUpperCase()} · {formatDisplayDate(today, language)}
      </p>
      <h1 className="type-heading mt-4 max-w-[20ch]">
        {actions.length === 0
          ? t('workspace.headingClear')
          : t('workspace.headingFocus')}
      </h1>

      {fullyEmpty ? (
        <EmptyState
          className="mt-8"
          title={t('workspace.emptyAllTitle')}
          description={t('workspace.emptyAllBody')}
          action={
            <div className="flex flex-col sm:flex-row gap-3">
              <GhostButton onClick={resetToDemoData} size="sm">
                {t('common.restoreDemo')}
              </GhostButton>
              <GhostButton onClick={onAddTask} size="sm">
                {t('common.addAction')}
              </GhostButton>
            </div>
          }
        />
      ) : actions.length === 0 ? (
        <EmptyState
          className="mt-8"
          title={t('workspace.emptyActionsTitle')}
          description={t('workspace.emptyActionsBody')}
          action={
            <GhostButton onClick={onAddTask} size="sm">
              {t('common.addAction')}
            </GhostButton>
          }
        />
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-9 sm:gap-x-12 sm:gap-y-10 lg:flex lg:flex-wrap lg:gap-x-16">
          <MetricBlock
            value={closed}
            of={actions.length}
            pad
            label={t('workspace.actionsClosed')}
          />
          <MetricBlock
            value={ritualsKept}
            of={todayRituals.length}
            pad
            label={t('workspace.ritualsKept')}
          />
          <MetricBlock value={dayRate} suffix="%" label={t('workspace.dayComplete')} />
          <MetricBlock
            value={overallStreak}
            pad
            label={t('workspace.currentStreak')}
          />
        </div>
      )}
    </section>
  )
}
