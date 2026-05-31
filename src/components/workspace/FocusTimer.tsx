import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useFocusTimer } from '../../hooks/useFocusTimer'
import { useDayframe } from '../../app/DayframeProvider'
import SurfaceSection from '../common/SurfaceSection'
import { GhostButton } from '../ui'
import TimerMinutes from './TimerMinutes'

const PRESETS = [25, 45, 60]
const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n))

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds)
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${pad2(minutes)}:${pad2(seconds)}`
}

const STATUS_KEY: Record<string, string> = {
  idle: 'workspace.timerReady',
  running: 'workspace.timerRunning',
  paused: 'workspace.timerPaused',
  finished: 'workspace.timerComplete',
}

const CLOCK_CLASS =
  'flex items-center justify-center font-mono text-[clamp(3rem,16vw,5rem)] leading-none tracking-[-0.04em] tabular-nums'

export default function FocusTimer() {
  const { t } = useTranslation()
  const reduce = useReducedMotion()
  const { store } = useDayframe()
  const { timer, setDuration, start, pause, reset } = useFocusTimer()
  const { mode, durationSeconds, remainingSeconds, linkedTaskId } = timer

  const durationMinutes = Math.max(1, Math.round(durationSeconds / 60))
  // Duration is editable only when nothing is counting — the same display then
  // shows the live countdown. One value (durationSeconds) drives both.
  const canEdit = mode === 'idle' || mode === 'finished'

  const linkedTask = linkedTaskId
    ? store.tasks.find((task) => task.id === linkedTaskId)
    : undefined

  return (
    <SurfaceSection
      id="focus-timer"
      index="03"
      label={t('workspace.timerTitle')}
      action={<span className="type-label text-[var(--ink-50)]">{mode}</span>}
      fill
    >
      <div className="df-panel border border-[var(--ink-30)] h-full p-8 flex flex-col items-center justify-center gap-7">
        {/* Duration presets — active only when the duration matches exactly. */}
        <div className="flex gap-2">
          {PRESETS.map((minutes) => {
            const active = durationMinutes === minutes
            return (
              <button
                key={minutes}
                type="button"
                disabled={!canEdit}
                aria-pressed={active}
                onClick={() => setDuration(minutes)}
                className={
                  'font-mono uppercase tracking-[0.14em] text-[11px] px-4 min-h-[44px] border transition-colors duration-200 ' +
                  'disabled:opacity-30 disabled:pointer-events-none ' +
                  (active
                    ? 'border-[var(--color-ghost-sand)] text-[var(--color-ghost-sand)]'
                    : 'border-[var(--ink-30)] text-[var(--ink-50)] hover:text-[var(--color-ghost-sand)]')
                }
              >
                {minutes} {t('workspace.timerMin')}
              </button>
            )
          })}
        </div>

        {/* Readout — editable minutes when idle/finished, live countdown when
            running/paused. Gentle pulse when a block completes. */}
        <motion.div
          key={mode}
          initial={
            reduce
              ? false
              : mode === 'finished'
                ? { scale: 1.06, opacity: 0.6 }
                : { opacity: 0.4 }
          }
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className={CLOCK_CLASS}
        >
          {canEdit ? (
            <>
              <TimerMinutes value={durationMinutes} onChange={setDuration} />
              <span className="px-1 text-[var(--ink-50)]">:</span>
              <span className="text-[var(--ink-100)]">00</span>
            </>
          ) : (
            <span className="text-[var(--ink-100)]">
              {formatClock(remainingSeconds)}
            </span>
          )}
        </motion.div>
        <span className="type-label text-[var(--ink-50)]">{t(STATUS_KEY[mode])}</span>

        {/* Linked focus task — shown only when a task started this block. */}
        {linkedTask && (
          <p className="type-label text-[var(--ink-50)] w-full text-center truncate px-2">
            {t('workspace.timerLinked')} ·{' '}
            <span className="text-[var(--color-ghost-sand)]">{linkedTask.title}</span>
          </p>
        )}

        {/* Controls */}
        <div className="flex flex-wrap justify-center gap-3">
          {mode === 'idle' && (
            <GhostButton size="sm" onClick={() => start()}>
              {t('workspace.timerStart')}
            </GhostButton>
          )}
          {mode === 'running' && (
            <>
              <GhostButton size="sm" onClick={pause}>
                {t('workspace.timerPause')}
              </GhostButton>
              <GhostButton size="sm" onClick={reset}>
                {t('workspace.timerReset')}
              </GhostButton>
            </>
          )}
          {mode === 'paused' && (
            <>
              <GhostButton size="sm" onClick={() => start()}>
                {t('workspace.timerResume')}
              </GhostButton>
              <GhostButton size="sm" onClick={reset}>
                {t('workspace.timerReset')}
              </GhostButton>
            </>
          )}
          {mode === 'finished' && (
            <>
              <GhostButton size="sm" onClick={() => start()}>
                {t('workspace.timerStartAgain')}
              </GhostButton>
              <GhostButton size="sm" onClick={reset}>
                {t('workspace.timerReset')}
              </GhostButton>
            </>
          )}
        </div>
      </div>
    </SurfaceSection>
  )
}
