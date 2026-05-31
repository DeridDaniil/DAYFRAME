import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import type { Task } from '../../types/task'
import { useDayframe } from '../../app/DayframeProvider'
import { getTodayTasks } from '../../lib/progress'
import SurfaceSection from '../common/SurfaceSection'
import EmptyState from '../common/EmptyState'
import { SquareMark } from '../ui'

interface TaskListProps {
  onEdit: (task: Task) => void
  onRequestDelete: (task: Task) => void
  onStartFocus: (task: Task) => void
}

const rowAction =
  'font-mono uppercase tracking-[0.16em] text-[11px] text-[var(--ink-50)] ' +
  'hover:text-[var(--color-ghost-sand)] min-h-[44px] inline-flex items-center px-2 transition-colors'

// `df-row-actions` (globals.css): quiet-until-hover on pointer devices, always
// visible on touch. The `-mr-2` pulls the padded tap targets flush to the edge.
const rowActions = 'df-row-actions flex items-center gap-2 -mr-2'

export default function TaskList({
  onEdit,
  onRequestDelete,
  onStartFocus,
}: TaskListProps) {
  const { t } = useTranslation()
  const { store, toggleTaskCompleted } = useDayframe()
  const reduceMotion = useReducedMotion()
  const tasks = getTodayTasks(store.tasks)
  const openCount = tasks.filter((task) => !task.completed).length

  // "FOCUS" or "FOCUS · 45 MIN" — the focus duration, surfaced in the row.
  function typeLabel(task: Task): string {
    if (task.type !== 'focus') return t('workspace.typeTask')
    const base = t('workspace.typeFocus')
    return task.timerMinutes
      ? `${base} · ${task.timerMinutes} ${t('workspace.timerMin')}`
      : base
  }

  return (
    <SurfaceSection
      index="01"
      label={t('workspace.actionsTitle')}
      action={
        tasks.length > 0 ? (
          <span className="type-label text-[var(--ink-50)]">
            {openCount} {t('workspace.open')}
          </span>
        ) : undefined
      }
    >
      {tasks.length === 0 ? (
        <EmptyState
          title={t('workspace.emptyTasksTitle')}
          description={t('workspace.emptyTasksBody')}
        />
      ) : (
        <ul className="divide-y divide-[var(--ink-15)] border-y border-[var(--ink-15)]">
          <AnimatePresence initial={false}>
          {tasks.map((task) => (
            <motion.li
              key={task.id}
              layout={!reduceMotion}
              initial={reduceMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="group flex items-start gap-3 py-[var(--space-row)]"
            >
              <motion.button
                type="button"
                aria-pressed={task.completed}
                aria-label={task.title}
                onClick={() => toggleTaskCompleted(task.id)}
                whileTap={reduceMotion ? undefined : { scale: 0.82 }}
                className="-m-2 p-2 min-h-[44px] flex items-center"
              >
                <SquareMark state={task.completed ? 'done' : 'open'} size={15} />
              </motion.button>

              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  {task.timeLabel && (
                    <span className="font-mono text-[11px] text-[var(--ink-50)] shrink-0">
                      {task.timeLabel}
                    </span>
                  )}
                  <span
                    className={
                      'text-[15px] transition-colors duration-200 ' +
                      (task.completed
                        ? 'text-[var(--ink-50)] line-through'
                        : 'text-[var(--ink-100)]')
                    }
                  >
                    {task.title}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-3">
                  <span className="type-label text-[var(--ink-50)]">
                    {typeLabel(task)}
                  </span>
                  <span className="flex-1" />
                  {/* START stays visible for focus tasks — the primary new
                      action; edit/delete remain in the quiet hover group. */}
                  {task.type === 'focus' && !task.completed && (
                    <button
                      type="button"
                      onClick={() => onStartFocus(task)}
                      className={rowAction}
                    >
                      {t('workspace.startFocusShort')}
                    </button>
                  )}
                  <div className={rowActions}>
                    <button
                      type="button"
                      onClick={() => onEdit(task)}
                      className={rowAction}
                    >
                      {t('common.edit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDelete(task)}
                      className={rowAction}
                    >
                      {t('common.delete')}
                    </button>
                  </div>
                </div>
              </div>
            </motion.li>
          ))}
          </AnimatePresence>
        </ul>
      )}
    </SurfaceSection>
  )
}
