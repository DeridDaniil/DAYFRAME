import { useTranslation } from 'react-i18next'
import { useDayframe } from '../../app/DayframeProvider'

interface HeaderControlsProps {
  className?: string
}

const button =
  'font-mono uppercase tracking-[0.14em] text-[12px] leading-none ' +
  'text-[var(--ink-50)] hover:text-[var(--color-ghost-sand)] transition-colors ' +
  'min-h-[44px] flex items-center px-0.5 ' +
  'focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--color-ghost-sand)] focus-visible:outline-offset-2'

/**
 * Language + theme switchers for the header. Plain text buttons — no dropdown,
 * no select, no toggle switch. Each shows the option you would switch TO (the
 * currently-inactive one). Visible on every breakpoint, including mobile.
 */
export default function HeaderControls({ className = '' }: HeaderControlsProps) {
  const { t } = useTranslation()
  const { store, updateSettings } = useDayframe()
  const { language, theme } = store.settings

  const nextLanguage = language === 'en' ? 'ru' : 'en'
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <div className={`flex items-center gap-1.5 sm:gap-2.5 ${className}`}>
      <button
        type="button"
        onClick={() => updateSettings({ language: nextLanguage })}
        aria-label={
          nextLanguage === 'ru' ? t('controls.switchToRu') : t('controls.switchToEn')
        }
        className={button}
      >
        {nextLanguage.toUpperCase()}
      </button>

      <span aria-hidden className="text-[var(--ink-30)] text-[12px]">
        /
      </span>

      <button
        type="button"
        onClick={() => updateSettings({ theme: nextTheme })}
        aria-label={
          nextTheme === 'light'
            ? t('controls.switchToLight')
            : t('controls.switchToDark')
        }
        className={button}
      >
        {nextTheme === 'light' ? 'LIGHT' : 'DARK'}
      </button>
    </div>
  )
}
