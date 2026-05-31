import { motion, useReducedMotion } from 'framer-motion'
import SquareMark, { type SquareState } from './SquareMark'

interface ProgressSquaresProps {
  /** Sequence of states to render as a rail of square marks. */
  states: SquareState[]
  size?: number
  /** Gap between squares in px. */
  gap?: number
  /** Allow the rail to wrap to multiple lines (e.g. a 14-day grid). */
  wrap?: boolean
  /**
   * Distribute the squares evenly across the full width of the parent panel
   * (responsive grid) instead of a fixed-size left-aligned rail. Squares grow
   * to fill the row and wrap as needed — no horizontal scroll.
   */
  fill?: boolean
  /** Minimum square edge in px when `fill` (drives how many fit per row). */
  minSize?: number
  className?: string
}

/**
 * A rail of {@link SquareMark}s — the visible-progress motif.
 *   ■ ■ □ ■ ■ □ ■
 * Squares fade in with a gentle stagger on mount; state changes afterwards
 * animate via SquareMark's own fill transition. Honours reduced motion.
 */
export default function ProgressSquares({
  states,
  size = 12,
  gap = 6,
  wrap = false,
  fill = false,
  minSize = 22,
  className = '',
}: ProgressSquaresProps) {
  const reduceMotion = useReducedMotion()
  const ariaLabel = `Progress: ${states.filter((s) => s === 'done').length} of ${states.length} complete`

  const item = (state: SquareState, i: number, fluid: boolean) => (
    <motion.span
      key={i}
      className={fluid ? 'flex aspect-square min-w-0' : 'flex'}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.3,
        ease: [0.16, 1, 0.3, 1],
        delay: reduceMotion ? 0 : Math.min(i, 24) * 0.012,
      }}
    >
      <SquareMark state={state} size={size} fluid={fluid} />
    </motion.span>
  )

  // Fill mode: a responsive grid whose columns stretch to consume the panel
  // width. `auto-fit` collapses surplus tracks so the squares always span the
  // full row; squares grow with the container but never trigger overflow.
  if (fill) {
    return (
      <div
        className={`grid w-full ${className}`}
        style={{
          gridTemplateColumns: `repeat(auto-fit, minmax(${minSize}px, 1fr))`,
          gap,
        }}
        role="img"
        aria-label={ariaLabel}
      >
        {states.map((state, i) => item(state, i, true))}
      </div>
    )
  }

  return (
    <div
      className={`flex items-center ${wrap ? 'flex-wrap' : ''} ${className}`}
      style={{ gap }}
      role="img"
      aria-label={ariaLabel}
    >
      {states.map((state, i) => item(state, i, false))}
    </div>
  )
}
