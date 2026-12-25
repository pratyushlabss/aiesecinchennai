import { useRef, useState, type FormEvent } from 'react'
import { teamOptions, type TeamId } from '../content'
import { event, isClosed } from '../config'
import { api, regLink } from '../lib/api'
import { navigate, useLocation } from '../lib/router'
import {
  checkDob,
  checkEmail,
  checkFullName,
  checkRequired,
  checkWhatsapp,
  digits,
  isoDate,
} from '../lib/validation'
import { Button } from '../components/Button'
import ErrorMessage from '../components/ErrorMessage'
import Field from '../components/Field'
import Footer from '../components/Footer'
import Photo from '../components/PhotoPlaceholder'
import teamWide from '../assets/photos/team-wide.jpg'
import ResumePayment from '../components/ResumePayment'
import Select from '../components/Select'
import TextLink from '../components/TextLink'
import TickBox from '../components/TickBox'
import TicketBox from '../components/TicketBox'
import TopBar from '../components/TopBar'
import Turnstile from '../components/Turnstile'

type Values = {
  fullName: string
  email: string
  whatsapp: string
  college: string
  day: string
  month: string
  year: string
  team: string
  referredBy: string
  expertise: string
  consent: boolean
}
type Errors = Partial<Record<keyof Values | 'dob', string>>

// Order matters: the first field with a problem gets focus.
const ORDER: (keyof Errors)[] = ['fullName', 'email', 'whatsapp', 'college', 'dob', 'team', 'referredBy', 'consent']
const FIELD_ID: Record<string, string> = {
  fullName: 'f-name',
  email: 'f-email',
  whatsapp: 'f-whatsapp',
  college: 'f-college',
  dob: 'f-day',
  team: 'f-team',
  referredBy: 'f-referred',
  consent: 'f-consent',
}

function validate(v: Values): Errors {
  const e: Errors = {
    fullName: checkFullName(v.fullName),
    email: checkEmail(v.email),
    whatsapp: checkWhatsapp(v.whatsapp),
    college: checkRequired(v.college, 'Enter your college or institution'),
    dob: checkDob(v.day, v.month, v.year),
    team: v.team ? '' : 'Choose a team, or pick Not sure yet',
    referredBy: checkRequired(v.referredBy, 'Type a name, or None if you found us yourself'),
    consent: v.consent ? '' : 'Tick this box so we can contact you',
  }
  return Object.fromEntries(Object.entries(e).filter(([, msg]) => msg)) as Errors
}

export default function Register() {
  const closed = isClosed()
  return (
    <>
      <TopBar />
      <main id="main">
        <Photo
          className="banner"
          brief="Team photo"
          src={teamWide}
          alt="The AIESEC in Chennai team together"
          focus="50% 68%"
          width={1186}
          height={886}
          eager
        />
        <section className="container event-details" aria-labelledby="event-title">
          <h1 id="event-title" className="t-h1">
            {event.name}
          </h1>
          <ul className="labels" aria-label="Event type">
            <li className="label">In person</li>
            <li className="label">Paid</li>
          </ul>
          <div className="event-details__row">
            <div>
              <p className="t-label">Venue</p>
              <p className="t-body">{event.venueFull}</p>
              <TextLink size="small" href={event.mapsUrl} target="_blank" rel="noreferrer">
                Open in Google Maps
              </TextLink>
            </div>
            <div>
              <p className="t-label">Registrations close</p>
              <p className="t-body">{event.closesLabel}</p>
            </div>
          </div>
        </section>

        <div className="container form-layout">
          {closed ? (
            <div className="form-layout__main stack-32">
              <TicketBox closed />
              <div className="stack-16">
                <h2 className="t-h2">Registrations are closed</h2>
                <p className="t-body">If you registered in time, you can still send your payment details.</p>
              </div>
              <ResumePayment startOpen />
            </div>
          ) : (
            <>
              <div className="form-layout__ticket">
                <TicketBox />
              </div>
              <RegistrationForm />
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

function RegistrationForm() {
  const { query } = useLocation()
  const preTeam = query.get('team')
  const [v, setV] = useState<Values>({
    fullName: '',
    email: '',
    whatsapp: '',
    college: '',
    day: '',
    month: '',
    year: '',
    team: teamOptions.some((o) => o.value === preTeam) ? (preTeam as string) : '',
    referredBy: '',
    expertise: '',
    consent: false,
  })
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [token, setToken] = useState('')
  const summaryRef = useRef<HTMLDivElement>(null)

  const set =
    <K extends keyof Values>(k: K) =>
    (val: Values[K]) => {
      const next = { ...v, [k]: val }
      setV(next)
      // After the first submit, errors update as people fix them.
      if (submitted) setErrors(validate(next))
    }
  const onInput = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    set(k)(e.target.value as never)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setFormError('')
    const errs = validate(v)
    setErrors(errs)
    const count = Object.keys(errs).length
    if (count) {
      const first = ORDER.find((k) => errs[k])
      requestAnimationFrame(() => {
        summaryRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
        if (first) document.getElementById(FIELD_ID[first])?.focus({ preventScroll: true })
      })
      return
    }
    if (!token) {
      setFormError('Please wait for the spam check to finish, then try again.')
      return
    }
    setBusy(true)
    try {
      const reg = await api.register({
        fullName: v.fullName.trim(),
        email: v.email.trim(),
        whatsapp: digits(v.whatsapp),
        college: v.college.trim(),
        dob: isoDate(v.day, v.month, v.year),
        // The sheet stores the team’s full name, which is what the backend accepts.
        team: teamOptions.find((o) => o.value === (v.team as TeamId))?.label ?? '',
        sharedBy: v.referredBy.trim(),
        expertise: v.expertise.trim(),
        consent: true,
        turnstileToken: token,
      })
      navigate(regLink('/pay', reg.id, reg.token))
    } catch (x) {
      setFormError((x as Error).message)
      requestAnimationFrame(() => summaryRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
    } finally {
      setBusy(false)
    }
  }

  const count = Object.keys(errors).length

  return (
    // The "Continue your payment" form sits beside this form, never inside it: browsers drop nested forms.
    <div className="form-layout__main stack-24">
      <form className="stack-24" onSubmit={submit} noValidate aria-labelledby="details-title">
        <div ref={summaryRef} className="scroll-anchor">
          <h2 id="details-title" className="t-h2">
            Your details
          </h2>
        </div>
        {count > 0 && (
          <ErrorMessage
            form
            message={`Please check the ${count === 1 ? 'detail' : `${count} details`} marked below. Everything you typed is still here.`}
          />
        )}
        {formError && <ErrorMessage form message={formError} />}

        <Field id="f-name" label="Full name" autoComplete="name" maxLength={100} value={v.fullName} onChange={onInput('fullName')} error={errors.fullName} />
        <Field id="f-email" label="Email address" type="email" autoComplete="email" maxLength={254} value={v.email} onChange={onInput('email')} error={errors.email} />
        <Field
          id="f-whatsapp"
          label="WhatsApp number"
          prefix="+91"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={v.whatsapp}
          onChange={onInput('whatsapp')}
          error={errors.whatsapp}
        />
        <Field id="f-college" label="College or institution" autoComplete="organization" maxLength={150} value={v.college} onChange={onInput('college')} error={errors.college} />

        <fieldset className="dob">
          <legend className="field__label">Date of birth</legend>
          <div className="dob__row">
            <Field id="f-day" label="Day" inputMode="numeric" autoComplete="bday-day" maxLength={2} value={v.day} onChange={onInput('day')} aria-invalid={errors.dob ? true : undefined} className={errors.dob ? 'is-error-field' : ''} />
            <Field label="Month" inputMode="numeric" autoComplete="bday-month" maxLength={2} value={v.month} onChange={onInput('month')} aria-invalid={errors.dob ? true : undefined} className={errors.dob ? 'is-error-field' : ''} />
            <Field label="Year" inputMode="numeric" autoComplete="bday-year" maxLength={4} value={v.year} onChange={onInput('year')} aria-invalid={errors.dob ? true : undefined} className={errors.dob ? 'is-error-field' : ''} />
          </div>
          {errors.dob && <ErrorMessage message={errors.dob} />}
        </fieldset>

        <Select
          id="f-team"
          label="Team you want to join"
          placeholder="Choose a team"
          options={teamOptions}
          value={v.team}
          onChange={onInput('team')}
          error={errors.team}
        />
        <Field
          id="f-referred"
          label="Who shared this with you?"
          hint="Type None if you found us yourself"
          maxLength={100}
          value={v.referredBy}
          onChange={onInput('referredBy')}
          error={errors.referredBy}
        />
        <Field
          label="Area of expertise (optional)"
          hint="For example marketing, sales, partnerships"
          maxLength={300}
          value={v.expertise}
          onChange={onInput('expertise')}
        />
        <TickBox id="f-consent" checked={v.consent} onChange={set('consent')} error={errors.consent} name="consent">
          AIESEC in Chennai can contact me about recruitment.
          {event.privacyUrl && (
            <>
              {' '}Read our{' '}
              <a className="inline-link" href={event.privacyUrl}>
                privacy note
              </a>
              .
            </>
          )}
        </TickBox>

        <Turnstile onToken={setToken} />

        <Button type="submit" loading={busy} className="form-submit">
          Continue to payment
        </Button>
      </form>
      <ResumePayment />
    </div>
  )
}
