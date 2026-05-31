import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Task, TaskType } from '../../types/task'
import { GhostButton, TextInput, Textarea, Segmented } from '../ui'
import {
  validateTaskForm,
  hasNoErrors,
  sanitizeMinutesInput,
  parseTimerMinutes,
  clampTimerMinutes,
  DEFAULT_FOCUS_MINUTES,
} from '../../lib/formValidation'

export interface TaskFormValues {
  title: string
  type: TaskType
  timeLabel?: string
  timerMinutes?: number
  description?: string
}

interface TaskFormProps {
  /** Existing task when editing; omit to create. */
  task?: Task
  onSave: (values: TaskFormValues) => void
  onCancel: () => void
}

export default function TaskForm({ task, onSave, onCancel }: TaskFormProps) {
  const { t } = useTranslation()
  const [title, setTitle] = useState(task?.title ?? '')
  const [type, setType] = useState<TaskType>(task?.type ?? 'task')
  const [timeLabel, setTimeLabel] = useState(task?.timeLabel ?? '')
  const [timerMinutes, setTimerMinutes] = useState(
    task?.timerMinutes != null ? String(task.timerMinutes) : '',
  )
  const [description, setDescription] = useState(task?.description ?? '')
  const [advancedOpen, setAdvancedOpen] = useState(
    Boolean(task && (task.type === 'focus' || task.timeLabel || task.description)),
  )
  const [attempted, setAttempted] = useState(false)

  const errors = validateTaskForm({ title, type, timeLabel, timerMinutes, description })
  const canSave = hasNoErrors(errors)

  // Surface a message once it exists — but hold the "title required" nudge until
  // the user actually tries to save (don't shout at an untouched empty field).
  function messageFor(key: keyof typeof errors): string | undefined {
    const code = errors[key]
    if (!code) return undefined
    if (code === 'validation.titleRequired' && !attempted) return undefined
    return t(code)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setAttempted(true)
    if (!canSave) return

    const isFocus = type === 'focus'
    const parsed = parseTimerMinutes(timerMinutes)
    const minutes = isFocus
      ? parsed == null
        ? DEFAULT_FOCUS_MINUTES // empty → sensible default
        : clampTimerMinutes(parsed)
      : undefined

    onSave({
      title: title.trim(),
      type,
      timeLabel: timeLabel.trim() || undefined,
      timerMinutes: minutes,
      description: description.trim() || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <TextInput
        label={t('forms.title')}
        placeholder={t('forms.taskTitlePlaceholder')}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={messageFor('title')}
        autoFocus
      />

      <button
        type="button"
        onClick={() => setAdvancedOpen((v) => !v)}
        className="self-start type-label text-[var(--ink-50)] hover:text-[var(--color-ghost-sand)] min-h-[44px]"
      >
        {advancedOpen ? '– ' : '+ '}
        {t('common.advancedOptions')}
      </button>

      {advancedOpen && (
        <div className="flex flex-col gap-6 border-l border-[var(--ink-15)] pl-5">
          <Segmented
            label={t('forms.type')}
            value={type}
            onChange={setType}
            options={[
              { value: 'task', label: t('forms.typeTask') },
              { value: 'focus', label: t('forms.typeFocus') },
            ]}
          />
          {/* Native time field — browser validation, mobile time keyboard and
              built-in accessibility; no custom sanitising needed. */}
          <TextInput
            label={t('forms.time')}
            type="time"
            value={timeLabel}
            onChange={(e) => setTimeLabel(e.target.value)}
          />
          {type === 'focus' && (
            <TextInput
              label={t('forms.focusMinutes')}
              placeholder={t('forms.focusMinutesPlaceholder')}
              inputMode="numeric"
              value={timerMinutes}
              onChange={(e) => setTimerMinutes(sanitizeMinutesInput(e.target.value))}
              error={messageFor('timerMinutes')}
            />
          )}
          <Textarea
            label={t('forms.description')}
            placeholder={t('forms.descriptionPlaceholder')}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={messageFor('description')}
          />
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
        <GhostButton onClick={onCancel} block className="sm:w-auto">
          {t('common.cancel')}
        </GhostButton>
        <GhostButton type="submit" block className="sm:w-auto">
          {task ? t('forms.saveTask') : t('forms.addTask')}
        </GhostButton>
      </div>
    </form>
  )
}
