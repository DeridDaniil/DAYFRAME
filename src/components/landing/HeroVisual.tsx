import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'

const COLS = 7
const ROWS = 5
const CELLS = COLS * ROWS

// A deterministic "system map" pattern — denser at the top-left, like a day
// filling up. No randomness so SSR/build is stable.
function isFilled(index: number): boolean {
  const row = Math.floor(index / COLS)
  const col = index % COLS
  return (row * 3 + col * 5) % 7 < 3
}

/**
 * Landing hero accent for desktop: a quiet, animated grid of square marks with
 * a metric and system labels — built entirely from the design system (thin
 * lines, square marks, mono labels, theme tokens). Honours reduced motion.
 */
export default function HeroVisual() {
  const { t } = useTranslation()
  const reduce = useReducedMotion()

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
      className="df-panel border border-[var(--ink-30)] p-6 sm:p-7 w-full"
      aria-hidden
    >
      <div className="flex items-center justify-between">
        <span className="type-label text-[var(--ink-50)]">
          {t('landing.visualLabel')}
        </span>
        <span className="type-label text-[var(--ink-50)]">№ 001</span>
      </div>

      <div className="mt-6 flex items-baseline gap-2 leading-none tracking-[-0.04em] text-[var(--color-ghost-sand)]">
        <span className="text-[52px] tabular-nums">07</span>
        <span className="font-mono text-[20px] text-[var(--ink-50)]">/ 12</span>
      </div>

      <div
        className="mt-7 grid gap-2.5"
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: CELLS }, (_, i) => {
          const filled = isFilled(i)
          const row = Math.floor(i / COLS)
          const col = i % COLS
          const restOpacity = filled ? 0.9 : 0.32
          return (
            <motion.span
              key={i}
              className="aspect-square border border-[var(--ink-30)]"
              style={{
                backgroundColor: filled ? 'var(--color-ghost-sand)' : 'transparent',
              }}
              initial={reduce ? false : { opacity: 0 }}
              animate={
                reduce
                  ? { opacity: restOpacity }
                  : {
                      opacity: filled ? [0.55, 1, 0.55] : [0.22, 0.46, 0.22],
                    }
              }
              transition={
                reduce
                  ? undefined
                  : {
                      duration: 3,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: (row + col) * 0.16,
                    }
              }
            />
          )
        })}
      </div>

      <div className="mt-7 flex items-center justify-between type-label text-[var(--ink-50)]">
        <span>{t('landing.railFocus')}</span>
        <span>{t('landing.railRituals')}</span>
        <span>{t('landing.railProgress')}</span>
      </div>
    </motion.div>
  )
}
