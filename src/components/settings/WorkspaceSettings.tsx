import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'
import SurfaceSection from '../common/SurfaceSection'
import SettingRow from './SettingRow'
import { GhostButton, TextInput } from '../ui'

export default function WorkspaceSettings() {
  const { t } = useTranslation()
  const { store, updateSettings } = useDayframe()
  const current = store.settings.workspaceName
  const [name, setName] = useState(current)

  // Keep the field in sync if the underlying name changes (e.g. after import).
  useEffect(() => setName(current), [current])

  const trimmed = name.trim()
  const canSave = trimmed.length > 0 && trimmed !== current

  function save() {
    if (!canSave) return
    updateSettings({ workspaceName: trimmed })
  }

  return (
    <SurfaceSection index="02" label={t('settings.workspaceTitle')}>
      <SettingRow
        title={t('settings.workspaceName')}
        description={t('settings.workspaceNameDesc')}
        control={
          <div className="flex flex-col sm:flex-row gap-2">
            <TextInput
              aria-label={t('settings.workspaceName')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') save()
              }}
            />
            <GhostButton size="sm" onClick={save} disabled={!canSave}>
              {t('common.save')}
            </GhostButton>
          </div>
        }
      />
    </SurfaceSection>
  )
}
