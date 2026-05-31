import { Link, NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import HeaderControls from '../common/HeaderControls'

interface AppHeaderProps {
  /** Short label of the current surface, shown on mobile (e.g. "TODAY"). */
  current?: string
}

const navItems = [
  { to: '/workspace', key: 'nav.today' },
  { to: '/progress', key: 'nav.progress' },
  { to: '/settings', key: 'nav.system' },
  { to: '/', key: 'nav.landing' },
] as const

const linkClass = ({ isActive }: { isActive: boolean }) =>
  'font-mono uppercase tracking-[0.18em] text-[12px] pb-1 border-b transition-colors duration-200 ' +
  (isActive
    ? 'text-[var(--color-ghost-sand)] border-[var(--color-ghost-sand)]'
    : 'text-[var(--ink-50)] border-transparent hover:text-[var(--color-ghost-sand)]')

/**
 * App-surface top bar. On desktop it carries the full nav rail; on mobile it
 * shows the wordmark + active surface label. Language/theme controls stay
 * visible on every breakpoint.
 */
export default function AppHeader({ current }: AppHeaderProps) {
  const { t } = useTranslation()

  return (
    <header className="sticky top-0 z-40 -mx-5 sm:-mx-8 lg:-mx-12 bg-[var(--color-midnight-void)]/90 backdrop-blur-sm border-b border-[var(--ink-15)]">
      <div className="px-5 sm:px-8 lg:px-12">
        <div className="flex h-16 items-center justify-between gap-3 md:h-[72px]">
          <div className="flex items-baseline gap-3 min-w-0">
            <Link
              to="/workspace"
              className="font-mono uppercase tracking-[0.28em] sm:tracking-[0.32em] text-[13px] text-[var(--color-ghost-sand)] shrink-0"
            >
              DAYFRAME
            </Link>
            {current && (
              <>
                <span className="text-[var(--ink-30)] md:hidden">/</span>
                <span className="md:hidden type-label text-[var(--ink-50)] truncate">
                  {current}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-4 sm:gap-6 md:gap-7">
            <nav className="hidden md:flex items-center gap-7">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={linkClass}
                >
                  {t(item.key)}
                </NavLink>
              ))}
            </nav>

            <HeaderControls />
          </div>
        </div>
      </div>
    </header>
  )
}
