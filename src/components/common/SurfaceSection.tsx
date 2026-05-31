import type { ReactNode } from 'react'
import SectionLabel from '../ui/SectionLabel'

interface SurfaceSectionProps {
  label: string
  index?: string
  /** Optional trailing element on the header row (e.g. an action button). */
  action?: ReactNode
  children: ReactNode
  className?: string
  /** Optional DOM id, e.g. for scroll targeting. */
  id?: string
  /**
   * Stretch the content area to fill the section's height. Used when two
   * sections share a grid row and a child panel should reach equal height
   * (e.g. Workspace Focus Timer ↔ Mini Progress Map) — kills the dead space.
   */
  fill?: boolean
}

/**
 * Standard titled block for the app surfaces. A mono eyebrow on the left,
 * an optional action on the right, content below — separated by air, not
 * boxes. Used across Workspace / Progress / Settings for a consistent rhythm.
 */
export default function SurfaceSection({
  label,
  index,
  action,
  children,
  className = '',
  id,
  fill = false,
}: SurfaceSectionProps) {
  return (
    <section
      id={id}
      className={`py-[var(--space-section)] ${fill ? 'flex flex-col' : ''} ${className}`}
    >
      <div className="flex items-center justify-between gap-4">
        <SectionLabel index={index}>{label}</SectionLabel>
        {action}
      </div>
      <div className={`mt-6 ${fill ? 'flex-1' : ''}`}>{children}</div>
    </section>
  )
}
