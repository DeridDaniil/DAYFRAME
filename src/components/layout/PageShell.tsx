import type { ReactNode } from 'react'

interface PageShellProps {
  children: ReactNode
  /**
   * Reserve space at the bottom for the fixed MobileBottomNav so the last
   * section never hides behind it. Only affects mobile.
   */
  withBottomNav?: boolean
  /**
   * Width discipline for the inner content column. The shell itself is always
   * full-bleed black; this only constrains the readable column.
   *   reading → narrow, text-led app surfaces
   *   wide    → expansive landing / dashboard surfaces
   */
  width?: 'reading' | 'wide'
  className?: string
  contentClassName?: string
}

const widthMap = {
  reading: 'max-w-[760px]',
  wide: 'max-w-[1320px]',
} as const

/**
 * The black canvas every surface sits on. Provides Midnight Void background,
 * Ghost Sand ink, safe-area aware gutters, and a centered — but never
 * cramped — content column. Mobile keeps generous edge breathing room without
 * gluing content to the screen edges.
 */
export default function PageShell({
  children,
  withBottomNav = false,
  width = 'wide',
  className = '',
  contentClassName = '',
}: PageShellProps) {
  return (
    <div
      className={`min-h-dvh w-full bg-[var(--color-midnight-void)] text-[var(--color-ghost-sand)] ${className}`}
    >
      <div
        className={
          `mx-auto w-full ${widthMap[width]} ` +
          'px-5 sm:px-8 lg:px-12 ' +
          (withBottomNav ? 'pb-[calc(96px+env(safe-area-inset-bottom))] md:pb-16 ' : '') +
          contentClassName
        }
      >
        {children}
      </div>
    </div>
  )
}
