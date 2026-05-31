import { useTranslation } from 'react-i18next'
import { PageShell } from '../components/layout'
import { GhostButton, SectionLabel } from '../components/ui'

export default function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <PageShell width="reading">
      <div className="min-h-dvh flex flex-col justify-center py-20">
        <SectionLabel index="404">{t('notFound.eyebrow')}</SectionLabel>
        <h1 className="type-display text-[clamp(3rem,14vw,7rem)] mt-6">404</h1>
        <p className="mt-6 max-w-[40ch] text-[15px] leading-relaxed text-[var(--ink-70)]">
          {t('notFound.body')}
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <GhostButton to="/">{t('notFound.backLanding')}</GhostButton>
          <GhostButton to="/workspace">{t('notFound.openWorkspace')}</GhostButton>
        </div>
      </div>
    </PageShell>
  )
}
