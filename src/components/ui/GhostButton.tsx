import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Size = 'sm' | 'md' | 'lg'

const sizeMap: Record<Size, string> = {
  sm: 'px-4 py-2 text-[11px]',
  md: 'px-6 py-3 text-[12px]',
  lg: 'px-8 py-4 text-[13px]',
}

const base =
  'group inline-flex items-center justify-center gap-3 ' +
  'border border-[var(--color-ghost-sand)] text-[var(--color-ghost-sand)] ' +
  'bg-transparent font-mono uppercase tracking-[0.18em] leading-none ' +
  'select-none transition-[opacity,background-color,letter-spacing] duration-200 ' +
  'hover:bg-[var(--ink-08)] hover:tracking-[0.24em] ' +
  'focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--color-ghost-sand)] focus-visible:outline-offset-2 ' +
  'active:opacity-70 disabled:opacity-30 disabled:pointer-events-none ' +
  'min-h-[44px]' // comfortable mobile tap target

interface CommonProps {
  children: ReactNode
  size?: Size
  block?: boolean
  className?: string
}

type ButtonProps = CommonProps & {
  to?: undefined
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
  autoFocus?: boolean
}

type LinkProps = CommonProps & {
  to: string
}

type GhostButtonProps = ButtonProps | LinkProps

export default function GhostButton(props: GhostButtonProps) {
  const { children, size = 'md', block, className = '' } = props
  const classes = `${base} ${sizeMap[size]} ${block ? 'w-full' : ''} ${className}`

  if ('to' in props && props.to !== undefined) {
    return (
      <Link to={props.to} className={classes}>
        {children}
      </Link>
    )
  }

  const { onClick, type = 'button', disabled, autoFocus } = props as ButtonProps
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      autoFocus={autoFocus}
      className={classes}
    >
      {children}
    </button>
  )
}
