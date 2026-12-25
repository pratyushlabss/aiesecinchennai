// Error wording comes from the "Phone / Register with errors" screen in Figma.

export const digits = (s: string) => s.replace(/\D/g, '')

export function checkFullName(v: string) {
  // Same rule as the backend: at least two letters.
  return (v.match(/\p{L}/gu) || []).length < 2 ? 'Enter your full name' : ''
}

export function checkEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a full email address, like name@example.com'
}

export function checkWhatsapp(v: string) {
  return /^[6-9]\d{9}$/.test(digits(v)) ? '' : 'Enter 10 digits, starting with 6, 7, 8 or 9'
}

export function checkRequired(v: string, message: string) {
  return v.trim() ? '' : message
}

export function checkDob(day: string, month: string, year: string) {
  if (!day.trim() || !month.trim() || !year.trim()) return 'Enter your date of birth'
  const d = Number(day)
  const m = Number(month)
  const y = Number(year)
  if (!/^\d{4}$/.test(year.trim())) return 'Enter the year as 4 digits, like 2005'
  const date = new Date(y, m - 1, d)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d)
    return 'This date does not exist. Check the day and month.'
  const thisYear = new Date().getFullYear()
  if (y < thisYear - 60 || date > new Date()) return 'Check the year you were born'
  return ''
}

export function isoDate(day: string, month: string, year: string) {
  return `${year.trim()}-${month.trim().padStart(2, '0')}-${day.trim().padStart(2, '0')}`
}

export function checkUpiTxn(v: string) {
  return /^\d{12}$/.test(digits(v)) ? '' : 'Enter the 12-digit UPI transaction ID'
}

export function checkAmount(v: string, expected: number) {
  const n = Number(digits(v))
  if (!n) return 'Enter the amount you paid'
  return n === expected ? '' : `The ticket is ₹${expected}. Enter the amount you paid.`
}
