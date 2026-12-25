import { useEffect, useState } from 'react'
import { navLinks } from '../content'
import { showGallery } from '../config'
import { RouterLink } from '../lib/router'
import { ButtonLink } from './Button'
import menuIcon from '../assets/icons/menu.svg'
import closeIcon from '../assets/icons/close.svg'
import logo from '../assets/aiesec-logo.svg'

// Figma "Top bar". The Register button only shows on Home, so it does not compete with
// the main action on Register, Pay and Status (Read me).
export default function TopBar({ showRegister = false }: { showRegister?: boolean }) {
  const [open, setOpen] = useState(false)
  const links = navLinks.filter((l) => showGallery || l.id !== 'life')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className={`topbar${open ? ' is-open' : ''}`}>
      <div className="topbar__bar container">
        <RouterLink href="/" className="topbar__brand" aria-label="AIESEC in Chennai, home">
          {/* Traced from the team's JPEG in Figma; swap for the official SVG when available. Keep proportions. */}
          <span className="topbar__logo">
            <img src={logo} alt="" width={150} height={22} />
          </span>
          <span className="t-label">AIESEC in Chennai</span>
        </RouterLink>

        <nav className="topbar__nav" aria-label="Main">
          {links.map((l) => (
            <a key={l.id} href={`/#${l.id}`} className="topbar__navlink">
              {l.label}
            </a>
          ))}
          {showRegister && <ButtonLink href="/register">Register now</ButtonLink>}
        </nav>

        <button
          className="topbar__toggle"
          aria-expanded={open}
          aria-controls="phone-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <img src={open ? closeIcon : menuIcon} alt="" width={28} height={28} />
        </button>
      </div>

      <nav id="phone-menu" className="topbar__menu" aria-label="Main" hidden={!open}>
        {links.map((l) => (
          <a key={l.id} href={`/#${l.id}`} className="topbar__menulink" onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        {showRegister && (
          <ButtonLink href="/register" full className="topbar__menubtn">
            Register now
          </ButtonLink>
        )}
      </nav>
    </header>
  )
}
