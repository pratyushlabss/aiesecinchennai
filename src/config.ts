// Event and payment settings. Everything marked TODO is listed under "Still needed" in the Figma Read me.

export const event = {
  name: 'AIESEC in Chennai Recruitments 27.1',
  price: 350,
  // 31 January 2027, 11:59 PM India time
  closesAt: new Date('2027-01-31T23:59:00+05:30'),
  closesLabel: '31 January 2027, 11:59 PM',
  venueShort: 'Mecheri Centre, Teynampet',
  venueFull: 'Mecheri Centre, Eldams Road, Teynampet, Chennai, Tamil Nadu',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Mecheri Centre, Eldams Road, Teynampet, Chennai'),
  paymentsEmail: 'accounts.chennai@aiesec.in',
  privacyUrl: '', // TODO: link to the real privacy note. Empty hides the links (there is no /privacy page yet).
}

export const payment = {
  upiId: '', // TODO: UPI ID
  accountName: '', // TODO: the account name GPay shows
  qrImage: '', // TODO: put the GPay QR in /public and set e.g. '/gpay-qr.png'
}

// "Life at AIESEC" is hidden until photos arrive (Figma Read me). Photos arrived Dec 2026.
export const showGallery = true

// Set these in a .env file (see README). Without an API URL, forms show "Registration is not connected yet".
export const apiUrl = import.meta.env.VITE_API_URL as string | undefined
export const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined

export const isClosed = () => Date.now() > event.closesAt.getTime()
