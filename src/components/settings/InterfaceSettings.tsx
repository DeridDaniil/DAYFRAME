import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'
import SurfaceSection from '../common/SurfaceSection'
import SettingRow from './SettingRow'
import { Segmented } from '../ui'

/**
 * Language + theme controls inside Settings. These mirror the header switchers
 * (same store actions) — the header is the primary place; this is convenience.
 */
export default function InterfaceSettings() {
  const { t } = useTranslation()
  const { store, updateSettings } = useDayframe()
  const { language, theme } = store.settings

  return (
    <SurfaceSection index="01" label={t('settings.interfaceTitle')}>
      <div className="divide-y divide-[var(--ink-15)]">
        <SettingRow
          title={t('settings.language')}
          description={t('settings.languageDesc')}
          control={
            <Segmented
              value={language}
              onChange={(value) => updateSettings({ language: value })}
              options={[
                { value: 'en', label: t('settings.langEn') },
                { value: 'ru', label: t('settings.langRu') },
              ]}
            />
          }
        />
        <SettingRow
          title={t('settings.theme')}
          description={t('settings.themeDesc')}
          control={
            <Segmented
              value={theme}
              onChange={(value) => updateSettings({ theme: value })}
              options={[
                { value: 'dark', label: t('settings.themeDark') },
                { value: 'light', label: t('settings.themeLight') },
              ]}
            />
          }
        />
      </div>
    </SurfaceSection>
  )
}
