import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Task } from '../types/task'
import type { Ritual } from '../types/ritual'
import {
  AppHeader,
  AppFooter,
  MobileBottomNav,
  PageShell,
} from '../components/layout'
import { Modal, Divider } from '../components/ui'
import { useDayframe } from '../app/DayframeProvider'
import TodaySummary from '../components/workspace/TodaySummary'
import QuickActions from '../components/workspace/QuickActions'
import TaskList from '../components/workspace/TaskList'
import RitualList from '../components/workspace/RitualList'
import FocusTimer from '../components/workspace/FocusTimer'
import MiniProgressMap from '../components/workspace/MiniProgressMap'
import TaskForm, { type TaskFormValues } from '../components/forms/TaskForm'
import RitualForm, { type RitualFormValues } from '../components/forms/RitualForm'
import ConfirmDialog from '../components/forms/ConfirmDialog'

type ModalState =
  | { kind: 'task'; task?: Task }
  | { kind: 'ritual'; ritual?: Ritual }
  | null

type ConfirmState =
  | { kind: 'delete-task'; task: Task }
  | { kind: 'archive-ritual'; ritual: Ritual }
  | { kind: 'replace-timer'; task: Task }
  | null

export default function WorkspacePage() {
  const { t } = useTranslation()
  const {
    store,
    createTask,
    updateTask,
    deleteTask,
    createRitual,
    updateRitual,
    archiveRitual,
    startFocusTask,
  } = useDayframe()

  const [modal, setModal] = useState<ModalState>(null)
  const [confirm, setConfirm] = useState<ConfirmState>(null)
  const closeModal = () => setModal(null)
  const closeConfirm = () => setConfirm(null)

  // The focus timer lives further down the page; after starting a block from a
  // task, bring it into view so the user actually sees it counting (it is
  // otherwise off-screen, especially on mobile). Skips the scroll when it is
  // already fully visible, and honours reduced motion.
  function revealFocusTimer() {
    if (typeof window === 'undefined') return
    window.requestAnimationFrame(() => {
      const el = document.getElementById('focus-timer')
      if (!el) return
      const rect = el.getBoundingClientRect()
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight
      if (rect.top >= 0 && rect.bottom <= viewportHeight) return
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
    })
  }

  function startFocusAndReveal(taskId: string) {
    startFocusTask(taskId)
    revealFocusTimer()
  }

  // Start a focus block from a task. Guard against silently wiping a running
  // session — confirm first, otherwise start immediately.
  function handleStartFocus(task: Task) {
    if (store.timer.mode === 'running') {
      setConfirm({ kind: 'replace-timer', task })
    } else {
      startFocusAndReveal(task.id)
    }
  }

  function handleSaveTask(values: TaskFormValues) {
    if (modal?.kind === 'task' && modal.task) {
      updateTask(modal.task.id, values)
    } else {
      createTask(values)
    }
    closeModal()
  }

  function handleSaveRitual(values: RitualFormValues) {
    if (modal?.kind === 'ritual' && modal.ritual) {
      updateRitual(modal.ritual.id, values)
    } else {
      createRitual(values)
    }
    closeModal()
  }

  return (
    <PageShell withBottomNav width="wide">
      {/* 1 — APP HEADER */}
      <AppHeader current={t('nav.today')} />

      {/* 2 — TODAY SUMMARY */}
      <TodaySummary onAddTask={() => setModal({ kind: 'task' })} />

      <Divider tone="soft" />

      {/* 3 — QUICK ACTIONS */}
      <QuickActions
        onAddTask={() => setModal({ kind: 'task' })}
        onAddRitual={() => setModal({ kind: 'ritual' })}
      />

      <Divider tone="soft" />

      {/* 4 — TODAY ACTIONS · 5 — TODAY RITUALS (mobile order preserved) */}
      <div className="md:grid md:grid-cols-2 md:gap-8 lg:gap-12">
        <TaskList
          onEdit={(task) => setModal({ kind: 'task', task })}
          onRequestDelete={(task) => setConfirm({ kind: 'delete-task', task })}
          onStartFocus={handleStartFocus}
        />
        <RitualList
          onEdit={(ritual) => setModal({ kind: 'ritual', ritual })}
          onRequestArchive={(ritual) =>
            setConfirm({ kind: 'archive-ritual', ritual })
          }
        />
      </div>

      <Divider tone="soft" />

      {/* 6 — FOCUS TIMER · 7 — MINI PROGRESS MAP */}
      <div className="md:grid md:grid-cols-2 md:gap-8 lg:gap-12">
        <FocusTimer />
        <MiniProgressMap />
      </div>

      <AppFooter />

      {/* 8 — BOTTOM NAVIGATION */}
      <MobileBottomNav />

      {/* ---- Overlays ---------------------------------------------- */}
      {modal?.kind === 'task' && (
        <Modal
          title={modal.task ? t('forms.editTask') : t('forms.newTask')}
          onClose={closeModal}
        >
          <TaskForm
            task={modal.task}
            onSave={handleSaveTask}
            onCancel={closeModal}
          />
        </Modal>
      )}

      {modal?.kind === 'ritual' && (
        <Modal
          title={modal.ritual ? t('forms.editRitual') : t('forms.newRitual')}
          onClose={closeModal}
        >
          <RitualForm
            ritual={modal.ritual}
            onSave={handleSaveRitual}
            onCancel={closeModal}
          />
        </Modal>
      )}

      {confirm?.kind === 'delete-task' && (
        <ConfirmDialog
          title={t('forms.deleteTaskTitle')}
          message={t('forms.deleteTaskMsg', { title: confirm.task.title })}
          confirmLabel={t('forms.deleteConfirm')}
          cancelLabel={t('common.cancel')}
          onConfirm={() => {
            deleteTask(confirm.task.id)
            closeConfirm()
          }}
          onCancel={closeConfirm}
        />
      )}

      {confirm?.kind === 'archive-ritual' && (
        <ConfirmDialog
          title={t('forms.archiveRitualTitle')}
          message={t('forms.archiveRitualMsg', { title: confirm.ritual.title })}
          confirmLabel={t('forms.archiveConfirm')}
          cancelLabel={t('common.cancel')}
          onConfirm={() => {
            archiveRitual(confirm.ritual.id)
            closeConfirm()
          }}
          onCancel={closeConfirm}
        />
      )}

      {confirm?.kind === 'replace-timer' && (
        <ConfirmDialog
          title={t('forms.replaceTimerTitle')}
          message={t('forms.replaceTimerMsg')}
          confirmLabel={t('forms.replaceTimerConfirm')}
          cancelLabel={t('common.cancel')}
          onConfirm={() => {
            const { task } = confirm
            closeConfirm()
            startFocusAndReveal(task.id)
          }}
          onCancel={closeConfirm}
        />
      )}
    </PageShell>
  )
}
