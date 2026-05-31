import { useTranslation } from 'react-i18next'
import { Modal, GhostButton } from '../ui'

interface ConfirmDialogProps {
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  onConfirm: () => void
  onCancel: () => void
}

// The destructive confirm is deliberately the lighter control: a muted hairline
// box (mirrors the inactive Segmented state) so Cancel — the full Ghost Sand
// button — reads as the safe, default choice. Gravity from weight, never colour.
const destructiveAction =
  'inline-flex items-center justify-center w-full sm:w-auto min-h-[44px] px-6 py-3 ' +
  'font-mono uppercase tracking-[0.18em] text-[12px] leading-none select-none ' +
  'border border-[var(--ink-30)] text-[var(--ink-50)] ' +
  'transition-colors duration-200 ' +
  'hover:text-[var(--color-ghost-sand)] hover:border-[var(--ink-50)] ' +
  'focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--color-ghost-sand)] focus-visible:outline-offset-2'

/**
 * A minimal confirmation gate for irreversible actions (delete, archive). No
 * red — the gravity comes from the explicit two-step plus the visual weight:
 * Cancel is the prominent, auto-focused Ghost button; the destructive action is
 * a quieter hairline control so it's clearly visible but harder to fire blindly.
 */
export default function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useTranslation()
  return (
    <Modal title={title} onClose={onCancel}>
      <div className="flex flex-col gap-8">
        <p className="text-[15px] leading-relaxed text-[var(--ink-70)]">
          {message}
        </p>
        {/* DOM order [Cancel, Confirm]: on mobile `flex-col-reverse` drops the
            prominent, auto-focused Cancel to the bottom (thumb zone) and lifts
            the quieter destructive action up; on desktop they sit inline. */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <GhostButton onClick={onCancel} block autoFocus className="sm:w-auto">
            {cancelLabel ?? t('common.cancel')}
          </GhostButton>
          <button type="button" onClick={onConfirm} className={destructiveAction}>
            {confirmLabel ?? t('common.confirm')}
          </button>
        </div>
      </div>
    </Modal>
  )
}
