import { forwardRef } from 'react'
import { event } from '../config'
import TextLink from './TextLink'

// Figma "Footer". The phone Register bar hides while this is on screen.
const Footer = forwardRef<HTMLElement>(function Footer(_, ref) {
  return (
    <footer className="footer" ref={ref}>
      <div className="container footer__inner">
        <div className="footer__col">
          <p className="t-label">AIESEC in Chennai</p>
          <p className="t-body-s">Recruitments 27.1</p>
        </div>
        <div className="footer__col">
          <p className="t-label">Email</p>
          <TextLink size="small" href={`mailto:${event.paymentsEmail}`}>
            {event.paymentsEmail}
          </TextLink>
        </div>
        <div className="footer__col">
          <p className="t-label">Venue</p>
          <p className="t-body-s">{event.venueFull}</p>
          <TextLink size="small" href={event.mapsUrl} target="_blank" rel="noreferrer">
            Open in Google Maps
          </TextLink>
        </div>
        {event.privacyUrl && (
          <div className="footer__col">
            <p className="t-label">Your data</p>
            <TextLink size="small" href={event.privacyUrl}>
              Read our privacy note
            </TextLink>
          </div>
        )}
      </div>
    </footer>
  )
})

export default Footer
