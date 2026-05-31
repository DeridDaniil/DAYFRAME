import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Ritual, RitualFrequency } from '../../types/ritual'
import { getWeekdayLabels } from '../../lib/formatters'
import { GhostButton, TextInput, Textarea, Segmented } from '../ui'
import { validateRitualForm, hasNoErrors } from '../../lib/formValidation'

export interface RitualFormValues {
  title: string
  frequency: RitualFrequency
  daysOfWeek?: number[]
  description?: string
}

interface RitualFormProps {
  ritual?: Ritual
  onSave: (values: RitualFormValues) => void
  onCancel: () => void
}

// Display order Monday → Sunday, mapped to JS weekday numbers.
const WEEKDAY_VALUES = [1, 2, 3, 4, 5, 6, 0]

export default function RitualForm({ ritual, onSave, onCancel }: RitualFormProps) {
  const { t, i18n } = useTranslation()
  const language = i18n.language === 'ru' ? 'ru' : 'en'
  const weekdayLabels = getWeekdayLabels(language)
  const [title, setTitle] = useState(ritual?.title ?? '')
  const [frequency, setFrequency] = useState<RitualFrequency>(
    ritual?.frequency ?? 'daily',
  )
  const [days, setDays] = useState<number[]>(ritual?.daysOfWeek ?? [])
  const [description, setDescription] = useState(ritual?.description ?? '')
  const [advancedOpen, setAdvancedOpen] = useState(Boolean(ritual?.description))
  const [attempted, setAttempted] = useState(false)

  const errors = validateRitualForm({ title, frequency, days, description })
  const canSave = hasNoErrors(errors)

  function messageFor(key: keyof typeof errors): string | undefined {
    const code = errors[key]
    if (!code) return undefined
    if (code === 'validation.titleRequired' && !attempted) return undefined
    return t(code)
  }

  function toggleDay(value: number) {
    setDays((prev) =>
      prev.includes(value)
        ? prev.filter((d) => d !== value)
        : [...prev, value].sort(),
    )
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setAttempted(true)
    if (!canSave) return
    onSave({
      title: title.trim(),
      frequency,
      daysOfWeek: frequency === 'custom' ? days : undefined,
      description: description.trim() || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <TextInput
        label={t('forms.title')}
        placeholder={t('forms.ritualTitlePlaceholder')}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={messageFor('title')}
        autoFocus
      />

      <Segmented
        label={t('forms.frequency')}
        value={frequency}
        onChange={setFrequency}
        options={[
          { value: 'daily', label: t('forms.daily') },
          { value: 'weekly', label: t('forms.weekly') },
          { value: 'custom', label: t('forms.custom') },
        ]}
      />

      {frequency === 'custom' && (
        <div className="flex flex-col gap-2">
          <span className="type-label text-[var(--ink-70)]">
            {t('forms.scheduledDays')}
          </span>
          <div className="flex flex-wrap gap-2">
            {WEEKDAY_VALUES.map((value, i) => {
              const active = days.includes(value)
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleDay(value)}
                  className={
                    'font-mono uppercase tracking-[0.12em] text-[11px] min-w-12 px-2 min-h-[44px] border transition-colors duration-200 ' +
                    (active
                      ? 'border-[var(--color-ghost-sand)] text-[var(--color-ghost-sand)]'
                      : 'border-[var(--ink-30)] text-[var(--ink-50)] hover:text-[var(--color-ghost-sand)]')
                  }
                >
                  {weekdayLabels[i]}
                </button>
              )
            })}
          </div>
          {messageFor('days') && (
            <p className="type-label text-[var(--ink-70)]">{messageFor('days')}</p>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setAdvancedOpen((v) => !v)}
        className="self-start type-label text-[var(--ink-50)] hover:text-[var(--color-ghost-sand)] min-h-[44px]"
      >
        {advancedOpen ? '– ' : '+ '}
        {t('common.advancedOptions')}
      </button>

      {advancedOpen && (
        <div className="border-l border-[var(--ink-15)] pl-5">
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
          {ritual ? t('forms.saveRitual') : t('forms.addRitual')}
        </GhostButton>
      </div>
    </form>
  )
}
