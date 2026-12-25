import { event } from '../config'

// Figma "Ticket box": beside the form on laptops, above it on phones. No quantity picker, no countdown.
export default function TicketBox({ closed }: { closed?: boolean }) {
  return (
    <aside className={`ticket${closed ? ' ticket--closed' : ''}`} aria-label="Ticket">
      <p className="t-h3">Regular ticket</p>
      <p className="ticket__price">₹{event.price}</p>
      <p className="t-body-s">
        {closed ? 'Closed on' : 'Available till'} {event.closesLabel}
      </p>
      <p className="t-body-s">One per person</p>
    </aside>
  )
}
