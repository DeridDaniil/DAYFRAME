import type { ReactNode } from 'react'
import AnimatedNumber from './AnimatedNumber'

interface MetricBlockProps {
  /** Primary figure. A `number` counts up; anything else renders as-is. */
  value: number | ReactNode
  /** Optional denominator after a slash, e.g. 12. A `number` counts up. */
  of?: number | ReactNode
  /** Caption beneath the figure, e.g. "ACTIONS CLOSED". */
  label: ReactNode
  /** Zero-pad numeric values to two digits. */
  pad?: boolean
  /** Suffix appended to a numeric `value`, e.g. "%". */
  suffix?: string
  /** Visual scale of the figure. */
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const valueSize = {
  sm: 'text-[34px] md:text-[40px]',
  md: 'text-[44px] md:text-[56px]',
  lg: 'text-[60px] md:text-[80px]',
} as const

/**
 * Large numeric readout. Typography-only — the figure carries the weight,
 * the mono caption grounds it. Numeric values count up on mount.
 *
 *   07 / 12
 *   ACTIONS CLOSED
 */
export default function MetricBlock({
  value,
  of,
  label,
  pad = false,
  suffix = '',
  size = 'md',
  className = '',
}: MetricBlockProps) {
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div
        className={`flex items-baseline gap-2 leading-none tracking-[-0.04em] text-[var(--color-ghost-sand)] ${valueSize[size]}`}
      >
        <span className="tabular-nums">
          {typeof value === 'number' ? (
            <AnimatedNumber value={value} pad={pad} suffix={suffix} />
          ) : (
            value
          )}
        </span>
        {of !== undefined && (
          <>
            <span className="text-[var(--ink-50)] font-mono text-[0.4em] translate-y-[-0.1em]">
              /
            </span>
            <span className="tabular-nums text-[var(--ink-50)] text-[0.6em]">
              {typeof of === 'number' ? <AnimatedNumber value={of} pad={pad} /> : of}
            </span>
          </>
        )}
      </div>
      <div className="type-label text-[var(--ink-50)]">{label}</div>
    </div>
  )
}
