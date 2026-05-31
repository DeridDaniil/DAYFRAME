import { useTranslation } from 'react-i18next'
import {
  AppHeader,
  AppFooter,
  MobileBottomNav,
  PageShell,
} from '../components/layout'
import { Divider } from '../components/ui'
import Reveal from '../components/ui/Reveal'
import InterfaceSettings from '../components/settings/InterfaceSettings'
import WorkspaceSettings from '../components/settings/WorkspaceSettings'
import DensitySettings from '../components/settings/DensitySettings'
import DataPortability from '../components/settings/DataPortability'
import NotificationSettings from '../components/settings/NotificationSettings'
import DangerZone from '../components/settings/DangerZone'

export default function SettingsPage() {
  const { t } = useTranslation()
  return (
    // Shell + header stay the common app width; only the settings content
    // column below is narrowed for readability.
    <PageShell withBottomNav width="wide">
      <AppHeader current={t('nav.system')} />

      <div className="max-w-[920px]">
        <Reveal as="section" className="pt-10 pb-8" inView={false}>
          <p className="type-label text-[var(--ink-50)]">
            {t('settings.eyebrow')}
          </p>
          <h1 className="type-heading mt-4 max-w-[18ch]">
            {t('settings.heading')}
          </h1>
        </Reveal>

        <Divider tone="soft" />
        <InterfaceSettings />

        <Divider tone="soft" />
        <WorkspaceSettings />

        <Divider tone="soft" />
        <DensitySettings />

        <Divider tone="soft" />
        <DataPortability />

        <Divider tone="soft" />
        <NotificationSettings />

        {/* Danger zone — always last */}
        <Divider tone="strong" className="mt-4" />
        <DangerZone />
      </div>

      <AppFooter />
      <MobileBottomNav />
    </PageShell>
  )
}
