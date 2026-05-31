import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

const items = [
  { to: '/workspace', key: 'nav.today' },
  { to: '/progress', key: 'nav.progress' },
  { to: '/settings', key: 'nav.system' },
] as const

/**
 * Fixed bottom navigation for the app surfaces, shown on mobile/tablet only.
 * Strictly textual — active state is a hairline top rule and full-ink text,
 * never color. Generous 56px+ tap rows.
 */
export default function MobileBottomNav() {
  const { t } = useTranslation()
  return (
    <nav
      className="md:hidden fixed inset-x-0 bottom-0 z-50 bg-[var(--color-midnight-void)]/95 backdrop-blur-md border-t border-[var(--ink-30)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Primary"
    >
      <div className="grid grid-cols-3">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              'relative flex items-center justify-center h-[60px] font-mono uppercase tracking-[0.16em] text-[11px] transition-colors duration-200 ' +
              (isActive
                ? 'text-[var(--color-ghost-sand)]'
                : 'text-[var(--ink-50)] active:text-[var(--color-ghost-sand)]')
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    aria-hidden
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-px bg-[var(--color-ghost-sand)]"
                  />
                )}
                {t(item.key)}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
