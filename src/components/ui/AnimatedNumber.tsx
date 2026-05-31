import { animate, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

interface AnimatedNumberProps {
  value: number
  /** Zero-pad to two digits (e.g. 7 → "07"). */
  pad?: boolean
  suffix?: string
}

/**
 * Counts up to `value` on mount and animates smoothly between values on change.
 * Honours reduced motion (snaps instantly). Pair with `tabular-nums` on the
 * parent so the width never jumps.
 */
export default function AnimatedNumber({
  value,
  pad = false,
  suffix = '',
}: AnimatedNumberProps) {
  const reduce = useReducedMotion()
  const [display, setDisplay] = useState(reduce ? value : 0)
  const fromRef = useRef(reduce ? value : 0)

  useEffect(() => {
    if (reduce) {
      fromRef.current = value
      setDisplay(value)
      return
    }
    const controls = animate(fromRef.current, value, {
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        fromRef.current = v
        setDisplay(v)
      },
    })
    return () => controls.stop()
  }, [value, reduce])

  const rounded = Math.max(0, Math.round(display))
  const text = pad && rounded < 10 ? `0${rounded}` : String(rounded)
  return (
    <>
      {text}
      {suffix}
    </>
  )
}
