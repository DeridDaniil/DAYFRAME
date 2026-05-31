import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'
import { getTodayDate } from '../../lib/date'
import { buildProgressGrid, type ProgressGridDay } from '../../lib/progress'
import { calculateCurrentOverallStreak } from '../../lib/streak'
import SurfaceSection from '../common/SurfaceSection'
import EmptyState from '../common/EmptyState'
import { ProgressSquares, type SquareState } from '../ui'

const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n))

function squareForDay(day: ProgressGridDay): SquareState {
  if (day.isToday && !day.completed) return 'active'
  if (day.completed) return 'done'
  return 'open'
}

export default function MiniProgressMap() {
  const { t } = useTranslation()
  const { store } = useDayframe()
  const today = getTodayDate()
  const grid = buildProgressGrid(store, 14, today)
  const hasSignal = grid.some((d) => d.hasData)
  const streak = calculateCurrentOverallStreak(store.rituals, today)

  return (
    <SurfaceSection
      index="04"
      label={t('workspace.mapTitle')}
      action={
        <span className="type-label text-[var(--ink-50)]">
          {t('workspace.mapDays')}
        </span>
      }
      fill
    >
      {hasSignal ? (
        <div className="df-panel border border-[var(--ink-30)] h-full p-8 flex flex-col justify-between gap-6">
          <ProgressSquares
            states={grid.map(squareForDay)}
            gap={8}
            fill
            minSize={24}
          />
          <div className="flex items-center justify-between">
            <span className="type-label text-[var(--ink-50)]">
              {t('workspace.currentStreak')}
            </span>
            <span className="type-label text-[var(--color-ghost-sand)]">
              {pad2(streak)} {t('workspace.days')}
            </span>
          </div>
        </div>
      ) : (
        <EmptyState
          className="h-full justify-center"
          title={t('workspace.emptyMapTitle')}
          description={t('workspace.emptyMapBody')}
        />
      )}
    </SurfaceSection>
  )
}
