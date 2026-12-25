import { useState, type FormEvent } from 'react'
import { event } from '../config'
import type { Registration } from '../lib/api'
import { checkUpiTxn, digits } from '../lib/validation'
import { Button, ButtonLink } from './Button'
import Field from './Field'
import TextLink from './TextLink'
import iconNotPaid from '../assets/icons/status-not-paid.svg'
import iconChecking from '../assets/icons/status-checking.svg'
import iconVerified from '../assets/icons/status-verified.svg'
import iconRejected from '../assets/icons/status-rejected.svg'

// Figma "Status panel". Only Verified uses the word "confirmed"; a team member sets it in the sheet.
type Props = {
  reg: Registration
  payHref: string
  onResend: (txnId: string) => Promise<void>
}

export default function StatusPanel({ reg, payHref, onResend }: Props) {
  const regId = (
    <div className="status__id">
      <p className="status__id-label">Registration ID</p>
      <p className="status__id-value">{reg.id}</p>
    </div>
  )

  if (reg.status === 'verified')
    return (
      <section className="status status--verified" aria-live="polite">
        <img src={iconVerified} alt="" width={48} height={48} />
        <h1 className="status__title">You’re confirmed</h1>
        {regId}
        <div className="status__venue">
          <p className="status__id-label">Venue</p>
          <p className="t-large">{event.venueFull}</p>
        </div>
        <ButtonLink variant="on-blue" href={event.mapsUrl} target="_blank" rel="noreferrer">
          Open in Google Maps
        </ButtonLink>
      </section>
    )

  if (reg.status === 'checking') return <Checking regId={regId} />
  if (reg.status === 'rejected') return <Rejected regId={regId} onResend={onResend} />

  return (
    <section className="status status--not-paid" aria-live="polite">
      <img src={iconNotPaid} alt="" width={48} height={48} />
      <h1 className="status__title">Your payment is still pending</h1>
      <p className="status__body">Pay ₹{event.price} by UPI, then send us the transaction ID to finish registering.</p>
      {regId}
      <ButtonLink href={payHref}>Continue to payment</ButtonLink>
    </section>
  )
}

function Checking({ regId }: { regId: React.ReactNode }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      prompt('Copy this link:', location.href)
    }
  }
  return (
    <section className="status status--checking" aria-live="polite">
      <img src={iconChecking} alt="" width={48} height={48} />
      <h1 className="status__title">We’re checking your payment</h1>
      <p className="status__body">Someone from our team will match your payment and update this page.</p>
      {regId}
      <div className="status__save">
        <p className="t-label">Save this link</p>
        <p className="status__body">Open it any time to see your status. Please keep it private.</p>
        <Button variant="secondary" onClick={copy}>
          {copied ? 'Link copied' : 'Copy link'}
        </Button>
        <span className="sr-only" aria-live="polite">
          {copied ? 'Link copied' : ''}
        </span>
      </div>
    </section>
  )
}

function Rejected({ regId, onResend }: { regId: React.ReactNode; onResend: (txn: string) => Promise<void> }) {
  const [txn, setTxn] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const err = checkUpiTxn(txn)
    setError(err)
    if (err) return
    setBusy(true)
    try {
      await onResend(digits(txn))
    } catch (x) {
      setError((x as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="status status--rejected" aria-live="polite">
      <img src={iconRejected} alt="" width={48} height={48} />
      <h1 className="status__title">We couldn’t find this payment</h1>
      <p className="status__body">Check the 12-digit UPI transaction ID in your payment app, then send it again.</p>
      {regId}
      <form className="stack-24" onSubmit={submit} noValidate>
        <Field
          label="UPI transaction ID"
          hint="Exactly 12 digits"
          inputMode="numeric"
          autoComplete="off"
          value={txn}
          onChange={(e) => setTxn(e.target.value)}
          error={error}
        />
        <Button type="submit" loading={busy}>
          Send payment details
        </Button>
      </form>
      <div>
        <p className="status__body">Still stuck? Write to us:</p>
        <TextLink size="small" href={`mailto:${event.paymentsEmail}`}>
          {event.paymentsEmail}
        </TextLink>
      </div>
    </section>
  )
}
