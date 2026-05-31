import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'
import SurfaceSection from '../common/SurfaceSection'
import SettingRow from './SettingRow'
import ConfirmDialog from '../forms/ConfirmDialog'
import { GhostButton, SquareMark } from '../ui'

type ConfirmKind = 'reset' | 'clear' | null

export default function DangerZone() {
  const { t } = useTranslation()
  const { resetToDemoData, clearLocalData } = useDayframe()
  const [confirm, setConfirm] = useState<ConfirmKind>(null)
  const close = () => setConfirm(null)

  return (
    <>
      <SurfaceSection
        index="06"
        label={t('settings.dangerTitle')}
        action={<SquareMark state="active" size={12} />}
      >
        <div className="df-panel-strong border border-[var(--ink-50)] divide-y divide-[var(--ink-15)] px-6">
          <SettingRow
            title={t('settings.resetName')}
            description={t('settings.resetDesc')}
            control={
              <GhostButton size="sm" onClick={() => setConfirm('reset')}>
                {t('settings.resetBtn')}
              </GhostButton>
            }
          />
          <SettingRow
            title={t('settings.clearName')}
            description={t('settings.clearDesc')}
            control={
              <GhostButton size="sm" onClick={() => setConfirm('clear')}>
                {t('settings.clearBtn')}
              </GhostButton>
            }
          />
        </div>
      </SurfaceSection>

      {confirm === 'reset' && (
        <ConfirmDialog
          title={t('settings.resetConfirmTitle')}
          message={t('settings.resetConfirmMsg')}
          confirmLabel={t('common.reset')}
          onConfirm={() => {
            resetToDemoData()
            close()
          }}
          onCancel={close}
        />
      )}

      {confirm === 'clear' && (
        <ConfirmDialog
          title={t('settings.clearConfirmTitle')}
          message={t('settings.clearConfirmMsg')}
          confirmLabel={t('settings.clearBtn')}
          onConfirm={() => {
            clearLocalData()
            close()
          }}
          onCancel={close}
        />
      )}
    </>
  )
}
