import { useState, type FormEvent } from 'react'
import { api, regLink } from '../lib/api'
import { navigate } from '../lib/router'
import { checkEmail, checkWhatsapp, digits } from '../lib/validation'
import { Button } from './Button'
import ErrorMessage from './ErrorMessage'
import Field from './Field'
import { LinkButton } from './TextLink'

// Figma "Resume payment": opens in place when the link is tapped. Both details must match one registration.
export default function ResumePayment({ startOpen = false }: { startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen)
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState<{ email?: string; phone?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)

  if (!open)
    return (
      <div className="resume">
        <p className="t-body-s">Already registered?</p>
        <LinkButton onClick={() => setOpen(true)} aria-expanded={false}>
          Continue your payment
        </LinkButton>
      </div>
    )

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next = { email: checkEmail(email), phone: checkWhatsapp(phone) }
    setErrors(next)
    if (next.email || next.phone) return
    setBusy(true)
    try {
      const reg = await api.resume(email.trim(), digits(phone))
      navigate(regLink(reg.status === 'not_paid' || reg.status === 'rejected' ? '/pay' : '/status', reg.id, reg.token))
    } catch (x) {
      setErrors({ form: (x as Error).message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="resume resume--open" onSubmit={submit} noValidate aria-label="Continue your payment">
      <div className="stack-8">
        <h3 className="t-h3">Already registered?</h3>
        <p className="t-body-s">Enter the same email and WhatsApp number you registered with.</p>
      </div>
      {errors.form && <ErrorMessage form message={errors.form} />}
      <Field
        label="Email address"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />
      <Field
        label="WhatsApp number"
        prefix="+91"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        error={errors.phone}
      />
      <Button type="submit" variant="secondary" loading={busy}>
        Continue your payment
      </Button>
    </form>
  )
}
