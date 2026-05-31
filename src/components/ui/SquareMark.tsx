export type SquareState = 'open' | 'done' | 'active'

interface SquareMarkProps {
  state?: SquareState
  /** Edge length in px. Defaults to 12. Ignored when `fluid`. */
  size?: number
  /** Fill the parent box (parent controls size, e.g. an aspect-square grid cell). */
  fluid?: boolean
  className?: string
  title?: string
}

/**
 * The atomic status glyph of DAYFRAME.
 *   open   → □  hollow hairline square
 *   done   → ■  filled Ghost Sand square
 *   active → ◳  hollow square with an inset frame (no color)
 * State is conveyed purely through form, never color.
 */
export default function SquareMark({
  state = 'open',
  size = 12,
  fluid = false,
  className = '',
  title,
}: SquareMarkProps) {
  const dimension = fluid ? undefined : { width: size, height: size }

  const label =
    title ?? (state === 'done' ? 'done' : state === 'active' ? 'active' : 'open')

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={`relative shrink-0 ${fluid ? 'block w-full h-full' : 'inline-block'} ${className}`}
      style={{
        ...dimension,
        border: '1px solid var(--color-ghost-sand)',
        backgroundColor: state === 'done' ? 'var(--color-ghost-sand)' : 'transparent',
        // Smooth □ → ■ fill; disabled under prefers-reduced-motion (globals.css).
        transition: 'background-color 220ms ease, border-color 220ms ease',
      }}
    >
      {state === 'active' && (
        <span
          aria-hidden
          className="absolute"
          style={{
            inset: 2,
            border: '1px solid var(--color-ghost-sand)',
          }}
        />
      )}
    </span>
  )
}
