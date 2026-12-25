import { event } from '../config'
import { ButtonLink } from './Button'

// Figma "Register bar": phone Home page only. Stays at the bottom and hides while the footer is on screen.
export default function RegisterBar({ hidden }: { hidden: boolean }) {
  return (
    <div className={`register-bar${hidden ? ' is-hidden' : ''}`} aria-hidden={hidden || undefined}>
      <div>
        <p className="t-h3">₹{event.price}</p>
        <p className="t-label">One ticket</p>
      </div>
      <ButtonLink href="/register" tabIndex={hidden ? -1 : undefined}>
        Register now
      </ButtonLink>
    </div>
  )
}
