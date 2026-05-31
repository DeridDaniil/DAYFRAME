import { useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'
import { exportStoreToJson, readBackupFile } from '../../lib/exportImport'
import SurfaceSection from '../common/SurfaceSection'
import SettingRow from './SettingRow'
import { GhostButton } from '../ui'

type Status = 'idle' | 'export-ok' | 'import-ok' | 'import-error'

const statusLine = 'type-label text-[var(--ink-50)]'

function StatusLine({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  if (reduce) return <span className={statusLine}>{children}</span>
  return (
    <motion.span
      className={statusLine}
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.span>
  )
}

export default function DataPortability() {
  const { t } = useTranslation()
  const { store, setStore } = useDayframe()
  const inputRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<Status>('idle')

  function handleExport() {
    exportStoreToJson(store)
    setStatus('export-ok')
  }

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // allow re-selecting the same file later
    if (!file) return

    const result = await readBackupFile(file)
    if (result.ok) {
      // Only now do we touch the live store — invalid files never overwrite it.
      setStore(result.store)
      setStatus('import-ok')
    } else {
      setStatus('import-error')
    }
  }

  return (
    <SurfaceSection index="04" label={t('settings.dataTitle')}>
      <div className="divide-y divide-[var(--ink-15)]">
        <SettingRow
          title={t('settings.exportName')}
          description={t('settings.exportDesc')}
          control={
            <div className="flex flex-col gap-2">
              <GhostButton size="sm" onClick={handleExport}>
                {t('settings.exportBtn')}
              </GhostButton>
              {status === 'export-ok' && (
                <StatusLine>{t('settings.exportComplete')}</StatusLine>
              )}
            </div>
          }
        />
        <SettingRow
          title={t('settings.importName')}
          description={t('settings.importDesc')}
          control={
            <div className="flex flex-col gap-2">
              <GhostButton size="sm" onClick={() => inputRef.current?.click()}>
                {t('settings.importBtn')}
              </GhostButton>
              <input
                ref={inputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFile}
                className="hidden"
              />
              {status === 'import-ok' && (
                <StatusLine>{t('settings.importComplete')}</StatusLine>
              )}
              {status === 'import-error' && (
                <StatusLine>
                  {t('settings.importFailed')} · {t('settings.invalidBackup')}
                </StatusLine>
              )}
            </div>
          }
        />
      </div>
    </SurfaceSection>
  )
}
