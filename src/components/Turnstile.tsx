import { useEffect, useRef } from 'react'
import { turnstileSiteKey } from '../config'

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string
      reset: (id?: string) => void
      remove: (id: string) => void
    }
  }
}

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

function loadScript() {
  if (window.turnstile) return Promise.resolve()
  return new Promise<void>((resolve, reject) => {
    let s = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`)
    if (!s) {
      s = document.createElement('script')
      s.src = SCRIPT
      s.async = true
      document.head.appendChild(s)
    }
    s.addEventListener('load', () => resolve())
    s.addEventListener('error', () => reject())
  })
}

/** Cloudflare Turnstile spam check. Without a site key it shows the dashed placeholder from Figma. */
export default function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!turnstileSiteKey) {
      onToken('dev-no-turnstile')
      return
    }
    let widgetId: string | undefined
    loadScript()
      .then(() => {
      if (!ref.current || !window.turnstile) return
      widgetId = window.turnstile.render(ref.current, {
        sitekey: turnstileSiteKey,
        callback: onToken,
        'expired-callback': () => onToken(''),
      })
      })
      // If the Cloudflare script is blocked (ad blocker, network), let people register anyway:
      // the server is the real gate, not the browser.
      .catch(() => onToken('turnstile-unavailable'))
    return () => {
      if (widgetId) window.turnstile?.remove(widgetId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The dashed placeholder is for design review only; the live site shows nothing until a key is set.
  if (!turnstileSiteKey && import.meta.env.PROD) return null
  if (!turnstileSiteKey)
    return (
      <div className="turnstile-placeholder">
        <p className="t-label">Spam check loads here</p>
      </div>
    )
  return <div ref={ref} className="turnstile" />
}
