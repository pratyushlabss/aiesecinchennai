import { apiUrl } from '../config'

export type Status = 'not_paid' | 'checking' | 'verified' | 'rejected'

export type Registration = {
  id: string // e.g. CHN271-0042
  token: string // private key that goes in the status link
  firstName: string
  status: Status
}

export type RegistrationInput = {
  fullName: string
  email: string
  whatsapp: string // 10 digits, no +91
  college: string
  dob: string // YYYY-MM-DD
  team: string // full team name, e.g. "Outgoing Global Exchanges"
  sharedBy: string
  expertise: string
  consent: true
  turnstileToken: string
}

export class ApiError extends Error {}

const TIMEOUT_MS = 25000

/*
 * Every call is a POST of {action, ...} to VITE_API_URL, the Google Apps Script web app
 * that writes to the registrations sheet. The body is sent as text/plain so the browser
 * skips the CORS preflight Apps Script cannot answer. The script replies with JSON:
 * { ok: true, data } or { ok: false, error }. There is no demo mode: if the backend
 * cannot be reached, the person sees why.
 */
async function call<T>(action: string, payload: Record<string, unknown>): Promise<T> {
  if (!apiUrl) throw new ApiError('Registration is not connected yet. Please try again later.')
  if (typeof navigator !== 'undefined' && navigator.onLine === false)
    throw new ApiError('You’re offline. Check your internet connection and try again.')

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  let res: Response
  try {
    res = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, ...payload }),
      signal: controller.signal,
    })
  } catch (x) {
    if ((x as Error).name === 'AbortError')
      throw new ApiError(
        action === 'register'
          ? 'Our server took too long to reply. Before trying again, use “Continue your payment” to check if you were registered.'
          : 'Our server took too long to reply. Please try again.',
      )
    throw new ApiError('We couldn’t reach our server. Check your internet connection and try again.')
  } finally {
    clearTimeout(timer)
  }

  if (!res.ok) throw new ApiError('Our server had a problem (error ' + res.status + '). Please try again in a minute.')
  let json: { ok?: boolean; data?: T; error?: string }
  try {
    json = await res.json()
  } catch {
    throw new ApiError('Our server sent an unexpected reply. Please try again in a minute.')
  }
  if (!json.ok) throw new ApiError(json.error || 'Something went wrong. Please try again.')
  return json.data as T
}

export const api = {
  register: (input: RegistrationInput) => call<Registration>('register', input),
  resume: (email: string, whatsapp: string) => call<Registration>('resume', { email, whatsapp }),
  getStatus: (id: string, token: string) => call<Registration>('status', { id, token }),
  sendPayment: (id: string, token: string, transactionId: string, amount: number) =>
    call<Registration>('payment', { id, token, transactionId: String(transactionId), amount }),
}

/**
 * The private link to someone's registration. The key goes after #, which browsers never
 * send to a server or put in Referer headers, so it stays out of hosting logs.
 */
export function regLink(path: '/pay' | '/status', id: string, token: string) {
  return `${path}#id=${encodeURIComponent(id)}&t=${encodeURIComponent(token)}`
}
