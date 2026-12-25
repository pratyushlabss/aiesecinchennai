import { useEffect, useState } from 'react'
import { api, regLink, type Registration } from '../lib/api'
import { useLocation } from '../lib/router'

/** Loads the registration named in #id=&t= (the private link people save). */
export function useRegistration() {
  const { hash } = useLocation()
  const id = hash.get('id') || ''
  const token = hash.get('t') || ''
  const [reg, setReg] = useState<Registration | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setReg(null)
    setError('')
    if (!id || !token) {
      setError('This link is missing your registration details. Use “Continue your payment” on the Register page.')
      return
    }
    let live = true
    api
      .getStatus(id, token)
      .then((r) => live && setReg(r))
      .catch((x: Error) => live && setError(x.message))
    return () => {
      live = false
    }
  }, [id, token])

  return {
    reg,
    setReg,
    error,
    id,
    token,
    payHref: regLink('/pay', id, token),
    statusHref: regLink('/status', id, token),
  }
}
