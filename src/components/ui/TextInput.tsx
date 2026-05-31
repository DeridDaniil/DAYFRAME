import type { InputHTMLAttributes } from 'react'
import { forwardRef, useId } from 'react'

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  /** Inline validation message. Shown instead of `hint`; no colour — the
   *  stronger resting border + mono message signal the error within the system. */
  error?: string
}

const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({ label, hint, error, id, className = '', ...rest }, ref) => {
    const autoId = useId()
    const inputId = id ?? autoId
    const messageId = `${inputId}-msg`

    const borderClasses = error
      ? 'border-[var(--color-ghost-sand)]'
      : 'border-[var(--ink-30)] hover:border-[var(--ink-50)] focus:border-[var(--color-ghost-sand)]'

    return (
      <div className="flex flex-col gap-2">
        {label && (
          <label htmlFor={inputId} className="type-label text-[var(--ink-70)]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={
            'w-full bg-transparent text-[var(--color-ghost-sand)] ' +
            'border rounded-none ' +
            'px-4 py-3 min-h-[44px] text-[15px] leading-none ' +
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

TextInput.displayName = 'TextInput'

export default TextInput
