interface DividerProps {
  /** Render as a vertical rule instead of horizontal. */
  vertical?: boolean
  /** Opacity step of the Ghost Sand rule. Defaults to a hairline 0.15. */
  tone?: 'faint' | 'soft' | 'strong'
  className?: string
}

const toneMap = {
  faint: 'var(--ink-15)',
  soft: 'var(--ink-30)',
  strong: 'var(--ink-50)',
} as const

export default function Divider({
  vertical = false,
  tone = 'faint',
  className = '',
}: DividerProps) {
  const color = toneMap[tone]

  if (vertical) {
    return (
      <span
        aria-hidden
        className={`inline-block w-px self-stretch ${className}`}
        style={{ backgroundColor: color }}
      />
    )
  }

  return (
    <hr
      className={`w-full border-0 h-px ${className}`}
      style={{ backgroundColor: color }}
    />
  )
}
