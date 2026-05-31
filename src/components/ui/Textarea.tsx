import type { TextareaHTMLAttributes } from 'react'
import { forwardRef, useId } from 'react'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
  /** Inline validation message. Shown instead of `hint`; no colour. */
  error?: string
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, hint, error, id, rows = 4, className = '', ...rest }, ref) => {
    const autoId = useId()
    const fieldId = id ?? autoId
    const messageId = `${fieldId}-msg`

    const borderClasses = error
      ? 'border-[var(--color-ghost-sand)]'
      : 'border-[var(--ink-30)] hover:border-[var(--ink-50)] focus:border-[var(--color-ghost-sand)]'

    return (
      <div className="flex flex-col gap-2">
        {label && (
          <label htmlFor={fieldId} className="type-label text-[var(--ink-70)]">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={
            'w-full bg-transparent text-[var(--color-ghost-sand)] ' +
            'border rounded-none resize-y ' +
            'px-4 py-3 text-[15px] leading-relaxed ' +
            'placeholder:text-[var(--ink-30)] ' +
            'transition-colors duration-200 ' +
            'focus:outline-none focus-visible:outline-none ' +
            borderClasses +
            ' ' +
            className
          }
          {...rest}
        />
        {(error || hint) && (
          <p
            id={messageId}
            className={
              error
                ? 'type-label text-[var(--ink-70)]'
                : 'type-label text-[var(--ink-50)]'
            }
          >
            {error || hint}
          </p>
        )}
      </div>
    )
  },
)

Textarea.displayName = 'Textarea'

export default Textarea
