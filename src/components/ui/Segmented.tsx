interface SegmentedOption<T extends string> {
  value: T
  label: string
}

interface SegmentedProps<T extends string> {
  value: T
  options: SegmentedOption<T>[]
  onChange: (value: T) => void
  label?: string
}

/**
 * A row of mutually-exclusive ghost toggles. Selection is shown by a full
 * Ghost Sand border + full-ink text vs a faint border + muted text — never a
 * filled background or colour.
 */
export default function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: SegmentedProps<T>) {
  return (
    <div className="flex flex-col gap-2">
      {label && <span className="type-label text-[var(--ink-70)]">{label}</span>}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={
                'font-mono uppercase tracking-[0.16em] text-[11px] px-4 min-h-[44px] border transition-colors duration-200 ' +
                (active
                  ? 'border-[var(--color-ghost-sand)] text-[var(--color-ghost-sand)]'
                  : 'border-[var(--ink-30)] text-[var(--ink-50)] hover:text-[var(--color-ghost-sand)] hover:border-[var(--ink-50)]')
              }
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
