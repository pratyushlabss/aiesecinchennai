import { useEffect, useRef, useState } from 'react'
import {
  benefits,
  contacts,
  gallery,
  joinSteps,
  numbers,
  orgServices,
  programmes,
  teams,
  universityPartners,
  values,
} from '../content'
import { event, showGallery } from '../config'
import { ButtonLink } from '../components/Button'
import Footer from '../components/Footer'
import Photo from '../components/PhotoPlaceholder'
import teamWide from '../assets/photos/team-wide.jpg'
import teamAtWork from '../assets/photos/team-at-work.jpg'
import RegisterBar from '../components/RegisterBar'
import TextLink from '../components/TextLink'
import TopBar from '../components/TopBar'

export default function Home() {
  const footerRef = useRef<HTMLElement>(null)
  const [footerVisible, setFooterVisible] = useState(false)

  useEffect(() => {
    const el = footerRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <>
      <TopBar showRegister />
      <main id="main" className="home">
        {/* Opening */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__band">
            <div className="container hero__headline">
              <h1 id="hero-title" className="hero__title">
                Ready to grow, lead and evolve?
              </h1>
              <p className="t-h3">{event.name}</p>
            </div>
          </div>
          <Photo
            className="hero__photo"
            brief="Team photo"
            src={teamWide}
            alt="The AIESEC in Chennai team together"
            focus="50% 70%"
            width={1186}
            height={886}
            eager
          />
          <div className="container hero__card-holder">
            <div className="event-card">
              <div className="event-card__item">
                <p className="t-label">Registrations close</p>
                <p className="event-card__value">{event.closesLabel}</p>
              </div>
              <div className="event-card__item">
                <p className="t-label">Venue</p>
                <p className="event-card__value">{event.venueShort}</p>
              </div>
              <div className="event-card__item event-card__item--ticket">
                <p className="t-label">Ticket</p>
                <p className="event-card__value">₹{event.price}</p>
              </div>
              <ButtonLink href="/register" className="event-card__btn">
                Register now
              </ButtonLink>
            </div>
          </div>
        </section>

        {/* Who we are */}
        <section id="about" className="section" aria-labelledby="about-title">
          <div className="container split">
            <div className="stack-24 split__text">
              <h2 id="about-title" className="t-h2">
                Who we are
              </h2>
              <p className="t-body">
                AIESEC is a global organisation led by youth. It builds leadership in young people through practical
                learning in challenging environments, and AIESEC in Chennai brings that to students across the city.
              </p>
              <p className="t-body">AIESEC began in 1948. It is still run by young people, for young people.</p>
            </div>
            <Photo
              className="split__photo rounded"
              brief="The team at work"
              src={teamAtWork}
              alt="AIESEC in Chennai members at work"
              focus="50% 78%"
              width={751}
              height={1000}
            />
          </div>
        </section>

        {/* What we do */}
        <section id="what-we-do" className="section section--grey" aria-labelledby="wwd-title">
          <div className="container stack-section">
            <div className="section-heading">
              <h2 id="wwd-title" className="t-h2">
                What we do
              </h2>
              <p className="t-body measure">
                We send young people from Chennai abroad, and bring young people from other countries here.
              </p>
            </div>
            <div className="grid-3">
              {programmes.map((p) => (
                <article key={p.title} className="card">
                  <h3 className="t-h3">{p.title}</h3>
                  <p className="t-body">{p.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Teams */}
        <section id="teams" className="section" aria-labelledby="teams-title">
          <div className="container stack-section">
            <div className="section-heading">
              <h2 id="teams-title" className="t-h2">
                Teams you can join
              </h2>
              <p className="t-body measure">Pick one when you register. Not sure yet? That is fine too.</p>
            </div>
            <div className="grid-2">
              {teams.map((t) => (
                <article key={t.id} className="team-card">
                  <div className="team-card__text">
                    <h3 className="t-h3">{t.name}</h3>
                    <p className="t-body">{t.intro}</p>
                    <ul className="team-card__points t-body">
                      {t.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                    {/* Opens the form with this team already picked */}
                    <ButtonLink variant="secondary" href={`/register?team=${t.id}`}>
                      Choose this team
                    </ButtonLink>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* In numbers */}
        <section className="section section--blue" aria-labelledby="numbers-title">
          <div className="container row-list">
            <h2 id="numbers-title" className="t-h2 row-list__title">
              In numbers
            </h2>
            <dl className="row-list__list">
              {numbers.map((n) => (
                <div key={n.label} className="number-row">
                  <dt className="number-row__label">{n.label}</dt>
                  <dd className="number-row__number">{n.number}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* What you get */}
        <section className="section" aria-labelledby="get-title">
          <div className="container row-list">
            <h2 id="get-title" className="t-h2 row-list__title">
              What you get
            </h2>
            <ul className="row-list__list">
              {benefits.map((b) => (
                <li key={b} className="benefit t-h3">
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* What we stand for */}
        <section className="section section--grey" aria-labelledby="values-title">
          <div className="container stack-section">
            <h2 id="values-title" className="t-h2">
              What we stand for
            </h2>
            <div className="grid-3 values">
              {values.map((v) => (
                <div key={v.title} className="value">
                  <h3 className="t-h3">{v.title}</h3>
                  <p className="t-body">{v.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Life at AIESEC: shown once showGallery is on (photos have arrived) */}
        {showGallery && (
          <section id="life" className="section" aria-labelledby="life-title">
            <div className="container stack-section">
              <h2 id="life-title" className="t-h2">
                Life at AIESEC in Chennai
              </h2>
              <div className="gallery" tabIndex={0} aria-label="Photo gallery, scroll sideways">
                {gallery.map((g, i) => (
                  <figure key={i} className="gallery__tile">
                    <Photo
                      className="gallery__photo rounded"
                      brief={g.brief}
                      src={g.photo}
                      alt={g.alt}
                      focus={g.focus}
                    />
                    {g.caption && <figcaption className="t-body">{g.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* For companies, NGOs and schools */}
        <section id="partners" className="section section--grey" aria-labelledby="orgs-title">
          <div className="container stack-section">
            <div className="section-heading">
              <h2 id="orgs-title" className="t-h2">
                For companies, NGOs and schools
              </h2>
              <p className="t-body measure">
                We work with organisations in Chennai too. Write to us if you would like to partner.
              </p>
            </div>
            <div className="grid-3">
              {orgServices.map((s) => (
                <article key={s.title} className="card">
                  <h3 className="t-h3">{s.title}</h3>
                  <p className="t-body">{s.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* University partners */}
        <section className="section" aria-labelledby="unis-title">
          <div className="container stack-section">
            <h2 id="unis-title" className="t-h2">
              University partners
            </h2>
            <ul className="grid-3 partners">
              {universityPartners.map((u) => (
                <li key={u} className="partner">
                  {u}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How to join */}
        <section className="section section--blue" aria-labelledby="join-title">
          <div className="container stack-section">
            <h2 id="join-title" className="t-h2">
              How to join
            </h2>
            <ol className="steps">
              {joinSteps.map((s, i) => (
                <li key={s} className="step">
                  <span className="step__num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="step__label">{s}</span>
                </li>
              ))}
            </ol>
            <ButtonLink variant="on-blue" href="/register" className="self-start">
              Register now
            </ButtonLink>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="section" aria-labelledby="contact-title">
          <div className="container stack-section">
            <h2 id="contact-title" className="t-h2">
              Contact
            </h2>
            <div className="grid-2 grid-2--tight">
              {contacts.map((c, i) => (
                <div key={i} className="contact-card">
                  <p className="t-h3">{c.name}</p>
                  <p className="t-body">{c.role}</p>
                  <p className="t-body">{c.phone}</p>
                  <p className="t-body">{c.email}</p>
                </div>
              ))}
            </div>
            <div>
              <p className="t-body">For payment questions, write to:</p>
              <TextLink href={`mailto:${event.paymentsEmail}`}>{event.paymentsEmail}</TextLink>
            </div>
          </div>
        </section>
      </main>
      <Footer ref={footerRef} />
      <RegisterBar hidden={footerVisible} />
    </>
  )
}
