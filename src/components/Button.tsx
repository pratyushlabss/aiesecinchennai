import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { RouterLink } from '../lib/router'
import spinWhite from '../assets/icons/spin-white.svg'
import spinBlue from '../assets/icons/spin-blue.svg'

// Figma "Button": Style = Primary | Secondary | On blue. Hover inverts, pressed goes dark grey.
type Variant = 'primary' | 'secondary' | 'on-blue'
type Common = { variant?: Variant; full?: boolean; children: ReactNode; className?: string }

const cls = (variant: Variant, full?: boolean, className = '') =>
  `btn btn--${variant}${full ? ' btn--full' : ''} ${className}`.trim()

export function Button({
  variant = 'primary',
  full,
  loading,
  children,
  className,
  disabled,
  ...rest
}: Common & { loading?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cls(variant, full, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-loading={loading || undefined}
      {...rest}
    >
      {loading && <img src={variant === 'primary' ? spinWhite : spinBlue} alt="" width={24} height={24} className="spin" />}
      {children}
    </button>
  )
}

/** Same look as Button, for navigation. */
export function ButtonLink({
  variant = 'primary',
  full,
  children,
  className,
  href,
  ...rest
}: Common & { href: string; target?: string; rel?: string; download?: string | boolean; tabIndex?: number }) {
  return (
    <RouterLink href={href} className={cls(variant, full, className)} {...rest}>
      {children}
    </RouterLink>
  )
}
