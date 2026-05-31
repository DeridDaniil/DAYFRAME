import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'

interface TimerMinutesProps {
  /** Current minutes value. */
  value: number
  onChange: (minutes: number) => void
  min?: number
  max?: number
}

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n))
const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n))

const DRAG_PX_PER_MIN = 14 // vertical drag distance that moves one minute

/**
 * The minutes half of the focus-timer readout, made directly editable — the
 * display *is* the control, so there is no second source of truth. Drag the
 * number up/down, tap the chevrons, or use the arrow keys (it's a spinbutton).
 * Inherits the big clock's font; renders nothing but the number + two hairline
 * chevrons, so it stays inside the existing `MM : 00` display.
 */
export default function TimerMinutes({
  value,
  onChange,
  min = 1,
  max = 240,
}: TimerMinutesProps) {
  const { t } = useTranslation()
  const drag = useRef<{ startY: number; startVal: number } | null>(null)

  const set = (v: number) => onChange(clamp(v, min, max))

  function onKeyDown(e: KeyboardEvent<HTMLSpanElement>) {
    switch (e.key) {
      case 'ArrowUp':
      case 'ArrowRight':
        e.preventDefault()
        set(value + 1)
        break
      case 'ArrowDown':
      case 'ArrowLeft':
        e.preventDefault()
        set(value - 1)
        break
      case 'PageUp':
        e.preventDefault()
        set(value + 10)
        break
      case 'PageDown':
        e.preventDefault()
        set(value - 10)
        break
      case 'Home':
        e.preventDefault()
        onChange(min)
        break
      case 'End':
        e.preventDefault()
        onChange(max)
        break
    }
  }

  function onPointerDown(e: PointerEvent<HTMLSpanElement>) {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    drag.current = { startY: e.clientY, startVal: value }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  function onPointerMove(e: PointerEvent<HTMLSpanElement>) {
    const d = drag.current
    if (!d) return
    const steps = Math.round((d.startY - e.clientY) / DRAG_PX_PER_MIN)
    set(d.startVal + steps)
  }
  function endDrag() {
    drag.current = null
  }

  const chevron =
    'block w-full text-center text-[0.28em] leading-[1] py-[0.12em] cursor-pointer ' +
    'text-[var(--ink-50)] transition-colors duration-200 hover:text-[var(--color-ghost-sand)]'

  return (
    <span className="relative inline-flex flex-col items-center">
      <button
        type="button"
        aria-hidden
        tabIndex={-1}
        onClick={() => set(value + 1)}
        className={chevron}
      >
        ▲
      </button>
      <span
        role="spinbutton"
        tabIndex={0}
        aria-label={t('workspace.minutesPickerLabel')}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${value} ${t('workspace.timerMinutesLabel')}`}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="block cursor-ns-resize select-none text-[var(--ink-100)] outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--color-ghost-sand)] focus-visible:outline-offset-4"
        style={{ touchAction: 'none' }}
      >
        {pad2(value)}
      </span>
      <button
        type="button"
        aria-hidden
        tabIndex={-1}
        onClick={() => set(value - 1)}
        className={chevron}
      >
        ▼
      </button>
    </span>
  )
}
