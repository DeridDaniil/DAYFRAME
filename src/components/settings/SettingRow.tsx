import type { ReactNode } from 'react'

interface SettingRowProps {
  title: string
  description: string
  control: ReactNode
}

/** Label + description on the left, control on the right. Stacks on mobile. */
export default function SettingRow({
  title,
  description,
  control,
}: SettingRowProps) {
  return (
    <div className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
      <div className="max-w-[44ch]">
        <h3 className="text-[15px] text-[var(--ink-100)]">{title}</h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-50)]">
          {description}
        </p>
      </div>
      <div className="shrink-0 sm:min-w-[240px]">{control}</div>
    </div>
  )
}
