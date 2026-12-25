import { lazy, Suspense, useEffect } from 'react'
import { useLocation } from './lib/router'
import Home from './pages/Home'

// Home loads first; the other pages download only when someone opens them.
const Register = lazy(() => import('./pages/Register'))
const Pay = lazy(() => import('./pages/Pay'))
const Status = lazy(() => import('./pages/Status'))

// Start fetching Register in the background once the browser is idle: it is the next step from Home.
if (typeof window !== 'undefined') {
  const prefetch = () => import('./pages/Register')
  'requestIdleCallback' in window ? requestIdleCallback(prefetch) : setTimeout(prefetch, 2000)
}

const titles: Record<string, string> = {
  '/register': 'Register',
  '/pay': 'Pay by UPI',
  '/status': 'Your status',
}

export default function App() {
  const { path } = useLocation()
  const route = path.replace(/\/+$/, '') || '/'

  useEffect(() => {
    document.title = titles[route] ? `${titles[route]} · AIESEC in Chennai` : 'AIESEC in Chennai · Recruitments 27.1'
  }, [route])

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
        {route === '/register' ? <Register /> : route === '/pay' ? <Pay /> : route === '/status' ? <Status /> : <Home />}
      </Suspense>
    </>
  )
}
