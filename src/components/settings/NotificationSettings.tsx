import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'
import { useNotifications } from '../../hooks/useNotifications'
import SurfaceSection from '../common/SurfaceSection'
import { GhostButton } from '../ui'

const STATUS_KEY: Record<string, string> = {
  unsupported: 'settings.statusNotSupported',
  default: 'settings.statusOff',
  granted: 'settings.statusGranted',
  denied: 'settings.statusDenied',
}

export default function NotificationSettings() {
  const { t } = useTranslation()
  const { store, updateSettings } = useDayframe()
  const { status, request, notify } = useNotifications()
  const enabled = store.settings.notificationsEnabled

  // If the browser revoked permission, never report ourselves as enabled.
  useEffect(() => {
    if ((status === 'denied' || status === 'unsupported') && enabled) {
      updateSettings({ notificationsEnabled: false })
    }
  }, [status, enabled, updateSettings])

  // The headline state shown in the eyebrow.
  const headline =
    status === 'granted'
      ? enabled
        ? t('settings.statusEnabled')
        : t('settings.statusDisabled')
      : t(STATUS_KEY[status])

  async function handleEnable() {
    if (status === 'granted') {
      updateSettings({ notificationsEnabled: true })
      notify(t('settings.testNotification'))
      return
    }
    if (status === 'default') {
      const result = await request()
      if (result === 'granted') {
        updateSettings({ notificationsEnabled: true })
        notify(t('settings.testNotification'))
      } else if (result === 'denied') {
        updateSettings({ notificationsEnabled: false })
      }
    }
  }

  function handleDisable() {
    updateSettings({ notificationsEnabled: false })
  }

  const showDisable = status === 'granted' && enabled
  const enableDisabled = status === 'denied' || status === 'unsupported'

  const hint =
    status === 'unsupported'
      ? t('settings.hintUnsupported')
      : status === 'denied'
        ? t('settings.hintDenied')
        : null

  return (
    <SurfaceSection
      index="05"
      label={t('settings.notificationsTitle')}
      action={<span className="type-label text-[var(--ink-50)]">{headline}</span>}
    >
      <p className="text-[14px] leading-relaxed text-[var(--ink-50)] max-w-[54ch]">
        {t('settings.notificationsBody')}
      </p>
      <div className="mt-5 flex flex-col gap-3">
        {showDisable ? (
          <GhostButton size="sm" onClick={handleDisable}>
            {t('settings.disableNotifications')}
          </GhostButton>
        ) : (
          <GhostButton size="sm" onClick={handleEnable} disabled={enableDisabled}>
            {t('settings.enableNotifications')}
          </GhostButton>
        )}
        {hint && <span className="type-label text-[var(--ink-50)]">{hint}</span>}
      </div>
    </SurfaceSection>
  )
}
