import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  description: string
  /** Optional action, e.g. a GhostButton. */
  action?: ReactNode
  className?: string
}

/**
 * The DAYFRAME empty state: a dashed hairline frame, a mono title and a quiet
 * sentence of guidance. No illustration, no colour — just structure and air.
 */
export default function EmptyState({
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={
        'df-panel border border-dashed border-[var(--ink-30)] px-6 py-12 flex flex-col items-center text-center gap-3 ' +
        className
      }
    >
      <p className="type-label text-[var(--ink-70)]">{title}</p>
      <p className="text-[14px] leading-relaxed text-[var(--ink-50)] max-w-[38ch]">
        {description}
      </p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
