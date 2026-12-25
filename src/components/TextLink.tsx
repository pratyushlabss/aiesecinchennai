import type { AnchorHTMLAttributes } from 'react'
import { RouterLink } from '../lib/router'

// Figma "Link": Standalone is 19px bold blue. Small is dark grey with a blue underline (blue at 17px fails AA).
type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { size?: 'standalone' | 'small' }

export default function TextLink({ size = 'standalone', className = '', ...rest }: Props) {
  return <RouterLink className={`link link--${size} ${className}`.trim()} {...rest} />
}

export function LinkButton({ className = '', ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={`link link--standalone link--button ${className}`.trim()} {...rest} />
}
