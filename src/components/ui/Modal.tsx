import { useEffect, useRef, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
}

/**
 * Mobile-first overlay: a bottom sheet on small screens, a centered panel on
 * desktop. Black surface, single Ghost Sand hairline, zero radius, zero shadow.
 * Closes on backdrop click or Escape; locks body scroll while open.
 */
export default function Modal({ title, onClose, children }: ModalProps) {
  const { t } = useTranslation()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    // Move focus into the dialog — unless a child (e.g. an autofocused input)
    // already holds it — so Esc and tabbing behave from inside the overlay.
    const panel = panelRef.current
    if (panel && !panel.contains(document.activeElement)) {
      panel.focus()
    }

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <motion.div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="df-panel relative w-full sm:max-w-[480px] max-h-[92dvh] overflow-y-auto border-t sm:border border-[var(--color-ghost-sand)] outline-none"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        initial={{ y: 28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="df-panel sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b border-[var(--ink-15)]">
          <span className="type-label text-[var(--ink-70)]">{title}</span>
          <button
            type="button"
            onClick={onClose}
            className="type-label text-[var(--ink-50)] hover:text-[var(--color-ghost-sand)] min-h-[44px] -mr-2 px-2"
          >
            {t('common.close')}
          </button>
        </div>
        <div className="px-5 py-6">{children}</div>
      </motion.div>
    </div>
  )
}
