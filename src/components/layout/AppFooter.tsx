import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

/**
 * Minimal app-surface footer. Uses the same full-column breakout + gutters as
 * AppHeader (negative-margin trick) so the shell width stays identical between
 * routes. Strictly © + legal links — no marketing chrome.
 */
export default function AppFooter() {
  const { t } = useTranslation()

  return (
    <footer className="mt-12 md:mt-16 -mx-5 sm:-mx-8 lg:-mx-12 border-t border-[var(--ink-15)]">
      <div className="px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4 py-7">
          <span className="font-mono uppercase tracking-[0.28em] text-[12px] text-[var(--ink-50)]">
            © {new Date().getFullYear()} DAYFRAME
          </span>
          <div className="flex items-center gap-5">
            <Link
              to="/privacy"
              className="type-label text-[var(--ink-50)] hover:text-[var(--color-ghost-sand)] transition-colors"
            >
              {t('legal.privacy')}
            </Link>
            <Link
              to="/terms"
              className="type-label text-[var(--ink-50)] hover:text-[var(--color-ghost-sand)] transition-colors"
            >
              {t('legal.terms')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
