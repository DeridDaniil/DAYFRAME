import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'
import SurfaceSection from '../common/SurfaceSection'
import SettingRow from './SettingRow'
import { Segmented } from '../ui'

export default function DensitySettings() {
  const { t } = useTranslation()
  const { store, updateSettings } = useDayframe()
  const density = store.settings.density

  return (
    <SurfaceSection index="03" label={t('settings.densityTitle')}>
      <SettingRow
        title={t('settings.densityName')}
        description={t('settings.densityDesc')}
        control={
          <Segmented
            value={density}
            onChange={(value) => updateSettings({ density: value })}
            options={[
              { value: 'spacious', label: t('settings.spacious') },
              { value: 'compact', label: t('settings.compact') },
            ]}
          />
        }
      />
    </SurfaceSection>
  )
}
