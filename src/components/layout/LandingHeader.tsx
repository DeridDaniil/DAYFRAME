import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import HeaderControls from '../common/HeaderControls'

/**
 * Landing chrome.
 *   mobile  → DAYFRAME · RU/DARK · OPEN
 *   desktop → DAYFRAME · SYSTEM · RITUALS · PROGRESS · RU/DARK · OPEN
 * Hairline-ruled, transparent, sits flush above the hero.
 */
export default function LandingHeader() {
  const { t } = useTranslation()

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-40 bg-[var(--color-midnight-void)]/85 backdrop-blur-sm border-b border-[var(--ink-15)]"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="flex h-16 items-center justify-between gap-3 md:h-[72px]">
          <Link
            to="/"
            className="font-mono uppercase tracking-[0.28em] sm:tracking-[0.32em] text-[13px] text-[var(--color-ghost-sand)] shrink-0"
          >
            DAYFRAME
          </Link>

          <div className="flex items-center gap-3 sm:gap-5 md:gap-7">
            {/* Desktop nav rail */}
            <nav className="hidden md:flex items-center gap-7">
              <a href="#system" className="nav-ghost">
                {t('nav.system')}
              </a>
              <a href="#rituals" className="nav-ghost">
                {t('nav.rituals')}
              </a>
              <Link to="/progress" className="nav-ghost">
                {t('nav.progress')}
              </Link>
            </nav>

            <HeaderControls />

            <Link
              to="/workspace"
              className="font-mono uppercase tracking-[0.2em] text-[12px] border border-[var(--color-ghost-sand)] px-4 sm:px-5 py-2.5 min-h-[44px] inline-flex items-center shrink-0 transition-[background-color,letter-spacing] duration-200 hover:bg-[var(--ink-08)] hover:tracking-[0.26em] active:opacity-70"
            >
              {t('common.open')}
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .nav-ghost {
          font-family: var(--font-nb-akademie-mono);
          text-transform: uppercase;
          letter-spacing: 0.18em;
          font-size: 12px;
          color: var(--ink-70);
          transition: color 200ms ease;
        }
        .nav-ghost:hover { color: var(--color-ghost-sand); }
      `}</style>
    </motion.header>
  )
}
