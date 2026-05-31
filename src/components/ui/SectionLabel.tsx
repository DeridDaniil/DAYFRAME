import type { ReactNode } from 'react'

interface SectionLabelProps {
  children: ReactNode
  /** Optional index/counter shown before the label, e.g. "01". */
  index?: string
  className?: string
}

/**
 * Small mono eyebrow used to title sections. Pairs an optional monospaced
 * index with a tracked-out uppercase label.
 */
export default function SectionLabel({
  children,
  index,
  className = '',
}: SectionLabelProps) {
  return (
    <div
      className={`flex items-center gap-3 type-label text-[var(--ink-50)] ${className}`}
    >
      {index && <span className="text-[var(--ink-50)]">{index}</span>}
      <span>{children}</span>
    </div>
  )
}
