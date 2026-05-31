import { useTranslation } from 'react-i18next'
import {
  AppHeader,
  AppFooter,
  MobileBottomNav,
  PageShell,
} from '../components/layout'
import { Divider } from '../components/ui'
import Reveal from '../components/ui/Reveal'
import ProgressMetrics from '../components/progress/ProgressMetrics'
import StreakMetrics from '../components/progress/StreakMetrics'
import ProgressGrid from '../components/progress/ProgressGrid'
import RitualProgressList from '../components/progress/RitualProgressList'
import BasicAnalytics from '../components/progress/BasicAnalytics'

export default function ProgressPage() {
  const { t } = useTranslation()
  return (
    <PageShell withBottomNav width="wide">
      {/* 1 — APP HEADER */}
      <AppHeader current={t('nav.progress')} />

      <Reveal as="section" className="pt-10 pb-8" inView={false}>
        <p className="type-label text-[var(--ink-50)]">{t('progress.eyebrow')}</p>
        <h1 className="type-heading mt-4 max-w-[18ch]">{t('progress.heading')}</h1>
      </Reveal>

      <Divider tone="soft" />

      {/* 2 — TODAY · 3 — WEEK COMPLETION */}
      <ProgressMetrics />

      <Divider tone="soft" />

      {/* 4 — CURRENT / BEST STREAK */}
      <StreakMetrics />

      <Divider tone="soft" />

      {/* 5 — 14-DAY GRID */}
      <ProgressGrid />

      <Divider tone="soft" />

      {/* 6 — RITUAL PROGRESS */}
      <RitualProgressList />

      <Divider tone="soft" />

      {/* 7 — BASIC ANALYTICS */}
      <BasicAnalytics />

      <AppFooter />

      {/* 8 — BOTTOM NAVIGATION */}
      <MobileBottomNav />
    </PageShell>
  )
}
