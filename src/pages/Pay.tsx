import { useEffect, useState, type FormEvent } from 'react'
import { event, payment } from '../config'
import { api } from '../lib/api'
import { navigate } from '../lib/router'
import { checkAmount, checkUpiTxn, digits } from '../lib/validation'
import { Button, ButtonLink } from '../components/Button'
import ErrorMessage from '../components/ErrorMessage'
import Field from '../components/Field'
import Footer from '../components/Footer'
import TopBar from '../components/TopBar'
import { useRegistration } from './useRegistration'

const isAndroid = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent)

export default function Pay() {
  const { reg, error, id, token, statusHref } = useRegistration()

  // Someone who already sent payment details belongs on the status page.
  useEffect(() => {
    if (reg && (reg.status === 'checking' || reg.status === 'verified')) navigate(statusHref, { replace: true })
  }, [reg, statusHref])

  return (
    <>
      <TopBar />
      <main id="main">
        {error ? (
          <div className="container page-message">
            <ErrorMessage form message={error} />
            <ButtonLink href="/register" variant="secondary">
              Go to Register
            </ButtonLink>
          </div>
        ) : !reg ? (
          <div className="container page-message" aria-busy="true">
            <p className="t-body">Loading your registration…</p>
          </div>
        ) : (
          <>
            <section className="container greeting" aria-labelledby="pay-title">
              <h1 id="pay-title" className="t-h1">
                Hi {reg.firstName}, now pay by UPI
              </h1>
              <div>
                <p className="t-label">Your registration ID</p>
                <p className="t-h3">{reg.id}</p>
              </div>
            </section>
            <div className="container pay-layout">
              <PayByUpi />
              <AfterYouPay id={id} token={token} statusHref={statusHref} />
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  )
}

function PayByUpi() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(payment.upiId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      prompt('Copy this UPI ID:', payment.upiId)
    }
  }
  const upiLink =
    `upi://pay?pa=${encodeURIComponent(payment.upiId)}&pn=${encodeURIComponent(payment.accountName)}` +
    `&am=${event.price}&cu=INR&tn=${encodeURIComponent(event.name)}`

  return (
    <section className="pay-card" aria-labelledby="amount-label">
      <div>
        <p id="amount-label" className="t-label">
          Amount to pay
        </p>
        <p className="pay-card__amount">₹{event.price}</p>
      </div>

      {payment.qrImage ? (
        <img className="pay-card__qr" src={payment.qrImage} alt={`GPay QR code for ${payment.accountName}`} width={256} height={256} />
      ) : (
        <div className="pay-card__qr pay-card__qr--placeholder">
          <p className="t-label">Your GPay QR image goes here, exactly as supplied</p>
        </div>
      )}

      <div>
        <p className="t-h3">{payment.accountName || '[Account name shown in GPay]'}</p>
        <p className="t-body">Check this name before you pay</p>
      </div>

      <div className="stack-8">
        {payment.qrImage ? (
          <ButtonLink variant="secondary" href={payment.qrImage} download="aiesec-chennai-gpay-qr.png">
            Save QR
          </ButtonLink>
        ) : (
          <Button variant="secondary" disabled>
            Save QR
          </Button>
        )}
        <p className="t-body">
          <span className="only-laptop">Scan this with GPay on your phone. On a phone already? </span>
          Save the QR, then open it from your gallery inside GPay.
        </p>
      </div>

      <div className="pay-card__upi">
        <p className="t-label">Or pay to this UPI ID</p>
        <p className="t-h3">{payment.upiId || '[UPI ID]'}</p>
        <Button variant="secondary" onClick={copy} disabled={!payment.upiId}>
          {copied ? 'UPI ID copied' : 'Copy UPI ID'}
        </Button>
        <span className="sr-only" aria-live="polite">
          {copied ? 'UPI ID copied' : ''}
        </span>
      </div>

      {isAndroid && payment.upiId && (
        <div className="pay-card__upi">
          <ButtonLink variant="secondary" href={upiLink}>
            Open UPI app
          </ButtonLink>
          <p className="t-body">Not working? Use the QR or UPI ID instead.</p>
        </div>
      )}
    </section>
  )
}

function AfterYouPay({ id, token, statusHref }: { id: string; token: string; statusHref: string }) {
  const [txn, setTxn] = useState('')
  const [amount, setAmount] = useState(String(event.price))
  const [errors, setErrors] = useState<{ txn?: string; amount?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next = { txn: checkUpiTxn(txn), amount: checkAmount(amount, event.price) }
    setErrors(next)
    if (next.txn || next.amount) return
    setBusy(true)
    try {
      await api.sendPayment(id, token, digits(txn), Number(digits(amount)))
      // Always leads to "We're checking your payment"; only the team can confirm.
      navigate(statusHref)
    } catch (x) {
      setErrors({ form: (x as Error).message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="stack-24" onSubmit={submit} noValidate aria-labelledby="after-title">
      <h2 id="after-title" className="t-h2">
        After you pay
      </h2>
      {errors.form && <ErrorMessage form message={errors.form} />}
      <Field
        label="UPI transaction ID"
        hint="Exactly 12 digits"
        inputMode="numeric"
        autoComplete="off"
        value={txn}
        onChange={(e) => setTxn(e.target.value)}
        error={errors.txn}
      />
      <p className="t-body">GPay also shows a longer Google transaction ID with letters. We need the 12-digit one.</p>
      <Field
        label="Amount paid"
        prefix="₹"
        inputMode="numeric"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        error={errors.amount}
      />
      <Button type="submit" loading={busy} className="form-submit">
        Send payment details
      </Button>
      <p className="t-body">We will never ask for your UPI PIN, card number or OTP.</p>
    </form>
  )
}
