import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LandingHeader, PageShell } from '../layout'
import { GhostButton, SectionLabel, SquareMark } from '../ui'
import Reveal from '../ui/Reveal'

interface LegalLayoutProps {
  title: string
  intro: string
  points: string[]
}

/** Shared chrome for the Privacy / Terms pages. Theme- and language-aware. */
export default function LegalLayout({ title, intro, points }: LegalLayoutProps) {
  const { t } = useTranslation()

  return (
    // Shell + header stay the common wide width (matching the landing); only
    // the legal text column is narrowed for readability.
    <PageShell width="wide">
      <LandingHeader />

      <Reveal as="article" className="py-14 md:py-20 max-w-[760px]">
        <SectionLabel index="§">{t('legal.label')}</SectionLabel>
        <h1 className="type-heading mt-6 max-w-[16ch]">{title}</h1>
        <p className="type-label text-[var(--ink-50)] mt-4">{t('legal.updated')}</p>

        <p className="mt-8 max-w-[60ch] text-[16px] leading-relaxed text-[var(--ink-70)]">
          {intro}
        </p>

        <ul className="mt-8 max-w-[64ch] divide-y divide-[var(--ink-15)] border-y border-[var(--ink-15)]">
          {points.map((point, i) => (
            <li key={i} className="flex gap-4 py-4">
              <SquareMark state="open" size={11} className="mt-[5px]" />
              <span className="text-[15px] leading-relaxed text-[var(--ink-70)]">
                {point}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-col sm:flex-row gap-3">
          <GhostButton to="/">{t('legal.backToLanding')}</GhostButton>
          <GhostButton to="/workspace">{t('common.open')}</GhostButton>
        </div>
      </Reveal>

      <footer className="py-10 border-t border-[var(--ink-15)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="font-mono uppercase tracking-[0.32em] text-[12px] text-[var(--color-ghost-sand)]"
          >
            DAYFRAME
          </Link>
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
      </footer>
    </PageShell>
  )
}
