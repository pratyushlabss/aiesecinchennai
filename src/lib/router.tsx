import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react'

// A tiny history-API router: four pages do not need a routing library.

const listeners = new Set<() => void>()

export function navigate(to: string, { replace = false } = {}) {
  if (replace) history.replaceState(null, '', to)
  else history.pushState(null, '', to)
  listeners.forEach((l) => l())
  window.scrollTo(0, 0)
}

export function useLocation() {
  const read = () => ({
    path: location.pathname,
    query: new URLSearchParams(location.search),
    hash: new URLSearchParams(location.hash.slice(1)),
  })
  const [loc, setLoc] = useState(read)
  useEffect(() => {
    const update = () => setLoc(read())
    listeners.add(update)
    window.addEventListener('popstate', update)
    window.addEventListener('hashchange', update)
    return () => {
      listeners.delete(update)
      window.removeEventListener('popstate', update)
      window.removeEventListener('hashchange', update)
    }
  }, [])
  return loc
}

/** An <a> that changes page without a reload. Hash links and external links behave normally. */
export function RouterLink({ href = '/', onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    if (!href.startsWith('/') || href.startsWith('/#') || rest.download != null || rest.target) return
    e.preventDefault()
    navigate(href)
  }
  return <a href={href} onClick={handle} {...rest} />
}
