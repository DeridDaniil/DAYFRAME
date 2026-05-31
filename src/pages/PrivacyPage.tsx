import { useTranslation } from 'react-i18next'
import LegalLayout from '../components/legal/LegalLayout'

export default function PrivacyPage() {
  const { t } = useTranslation()
  const points = t('legal.privacyPoints', { returnObjects: true }) as unknown as string[]
  return (
    <LegalLayout
      title={t('legal.privacyTitle')}
      intro={t('legal.privacyIntro')}
      points={points}
    />
  )
}
