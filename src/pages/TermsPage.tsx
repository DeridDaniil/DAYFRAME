import { useTranslation } from 'react-i18next'
import LegalLayout from '../components/legal/LegalLayout'

export default function TermsPage() {
  const { t } = useTranslation()
  const points = t('legal.termsPoints', { returnObjects: true }) as unknown as string[]
  return (
    <LegalLayout
      title={t('legal.termsTitle')}
      intro={t('legal.termsIntro')}
      points={points}
    />
  )
}
