import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

type Tag = 'div' | 'section' | 'article' | 'li' | 'span'

const TAGS = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  li: motion.li,
  span: motion.span,
} as const

interface RevealProps {
  children: ReactNode
  as?: Tag
  className?: string
  id?: string
  delay?: number
  y?: number
  /** Reveal when scrolled into view (default) vs immediately on mount. */
  inView?: boolean
}

/**
 * Quiet entrance: a small opacity + upward drift. Honours reduced motion
 * (renders plain). Strictly opacity/translate — no scale bounce, no colour.
 */
export default function Reveal({
  children,
  as = 'div',
  className,
  id,
  delay = 0,
  y = 16,
  inView = true,
}: RevealProps) {
  const reduce = useReducedMotion()
  const Comp = TAGS[as] as typeof motion.div

  if (reduce) {
    return (
      <Comp id={id} className={className}>
        {children}
      </Comp>
    )
  }

  const transition = { duration: 0.5, ease: [0.16, 1, 0.3, 1], delay }

  if (inView) {
    return (
      <Comp
        id={id}
        className={className}
        initial={{ opacity: 0, y }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-12% 0px' }}
        transition={transition}
      >
        {children}
      </Comp>
    )
  }

  return (
    <Comp
      id={id}
      className={className}
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={transition}
    >
      {children}
    </Comp>
  )
}
