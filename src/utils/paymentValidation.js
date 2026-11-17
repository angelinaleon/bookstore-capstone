/**
 * Card-form validation for the SIMULATED payment step. Nothing here talks to a payment
 * provider, and the card number is never stored or sent anywhere.
 */

export const digitsOnly = (value) => String(value ?? '').replace(/\D/g, '')

/** "4242424242424242" -> "4242 4242 4242 4242" (groups of 4, max 19 digits). */
export const formatCardNumber = (value) => digitsOnly(value).slice(0, 19).replace(/(.{4})/g, '$1 ').trim()

/** "1228" -> "12/28". */
export function formatExpiry(value) {
  const digits = digitsOnly(value).slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

/** Luhn checksum: catches typos in a card number. */
export function passesLuhn(number) {
  const digits = digitsOnly(number)
  let sum = 0
  for (let i = 0; i < digits.length; i += 1) {
    let d = Number(digits[digits.length - 1 - i])
    if (i % 2 === 1) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return digits.length > 0 && sum % 10 === 0
}

/**
 * Returns `{ field: message }` for each invalid field (empty object = valid).
 * `nowMs` is passed in so this stays pure and testable.
 */
export function validateCard({ name, number, expiry, cvv }, nowMs) {
  const errors = {}
  if (!String(name ?? '').trim()) errors.name = 'Enter the name on the card.'

  const digits = digitsOnly(number)
  if (!digits) errors.number = 'Enter your card number.'
  else if (digits.length < 13 || digits.length > 19 || !passesLuhn(digits)) {
    errors.number = 'Enter a valid card number.'
  }

  const match = /^(\d{2})\/(\d{2})$/.exec(String(expiry ?? ''))
  if (!match) errors.expiry = 'Enter the expiry date as MM/YY.'
  else {
    const month = Number(match[1])
    const year = 2000 + Number(match[2])
    const now = new Date(nowMs)
    const expired = year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)
    if (month < 1 || month > 12) errors.expiry = 'Enter a valid month (01 to 12).'
    else if (expired) errors.expiry = 'This card has expired.'
  }

  if (!/^\d{3,4}$/.test(String(cvv ?? ''))) errors.cvv = 'Enter the 3 or 4 digit security code.'
  return errors
}

export const cardLast4 = (number) => digitsOnly(number).slice(-4)
