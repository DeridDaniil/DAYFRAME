import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'
import { getTodayDate } from '../../lib/date'
import { buildProgressGrid, type ProgressGridDay } from '../../lib/progress'
import SurfaceSection from '../common/SurfaceSection'
import EmptyState from '../common/EmptyState'
import { ProgressSquares, SquareMark, Divider, type SquareState } from '../ui'

function squareForDay(day: ProgressGridDay): SquareState {
  if (day.isToday && !day.completed) return 'active'
  if (day.completed) return 'done'
  return 'open'
}

export default function ProgressGrid() {
  const { t } = useTranslation()
  const { store } = useDayframe()
  const today = getTodayDate()
  // 14 days reads cleanly on mobile; desktop gets the fuller 30-day window.
  const grid14 = buildProgressGrid(store, 14, today)
  const grid30 = buildProgressGrid(store, 30, today)
  const hasSignal = grid30.some((d) => d.hasData)

  return (
    <SurfaceSection
      index="04"
      label={t('progress.mapTitle')}
      action={
        <span className="type-label text-[var(--ink-50)]">
          <span className="lg:hidden">{t('progress.days14')}</span>
          <span className="hidden lg:inline">{t('progress.days30')}</span>
        </span>
      }
    >
      {hasSignal ? (
        <div className="df-panel border border-[var(--ink-30)] p-6 sm:p-7">
          <div className="lg:hidden">
            <ProgressSquares states={grid14.map(squareForDay)} gap={10} fill minSize={26} />
          </div>
          <div className="hidden lg:block">
            <ProgressSquares states={grid30.map(squareForDay)} gap={10} fill minSize={28} />
          </div>
          <Divider className="my-6" />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 type-label text-[var(--ink-50)]">
            <span className="flex items-center gap-2">
              <SquareMark state="done" /> {t('progress.closed')}
            </span>
            <span className="flex items-center gap-2">
              <SquareMark state="active" /> {t('progress.today')}
            </span>
            <span className="flex items-center gap-2">
              <SquareMark state="open" /> {t('progress.open')}
            </span>
          </div>
        </div>
      ) : (
        <EmptyState
          title={t('progress.emptySignalTitle')}
          description={t('progress.emptySignalBody')}
        />
      )}
    </SurfaceSection>
  )
}
