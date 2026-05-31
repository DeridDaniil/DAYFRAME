import { useTranslation } from 'react-i18next'
import { GhostButton } from '../ui'

interface QuickActionsProps {
  onAddTask: () => void
  onAddRitual: () => void
}

/** The two primary entry points for building the day. */
export default function QuickActions({
  onAddTask,
  onAddRitual,
}: QuickActionsProps) {
  const { t } = useTranslation()
  return (
    <section className="py-8">
      <div className="flex flex-col sm:flex-row gap-3">
        <GhostButton onClick={onAddTask} block className="sm:w-auto">
          {t('common.addTask')}
        </GhostButton>
        <GhostButton onClick={onAddRitual} block className="sm:w-auto">
          {t('common.addRitual')}
        </GhostButton>
      </div>
    </section>
  )
}
