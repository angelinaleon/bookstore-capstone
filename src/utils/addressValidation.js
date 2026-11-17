/**
 * Delivery-address shape, normalisation and validation. Pure functions, so they are easy to test.
 * Anything read back from localStorage goes through `normalizeAddress` before it is trusted.
 */

export const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'United Kingdom' },
]

/** Field order is also the order used to find the first invalid field. */
export const ADDRESS_FIELDS = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'line1',
  'line2',
  'city',
  'state',
  'zip',
  'country',
]

export const EMPTY_ADDRESS = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  zip: '',
  country: 'US',
}

const MAX_LENGTH = {
  firstName: 50,
  lastName: 50,
  email: 120,
  phone: 25,
  line1: 100,
  line2: 100,
  city: 60,
  state: 50,
  zip: 12,
}

const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_PATTERN = /^\+?[\d\s().-]{7,25}$/
const ZIP_PATTERNS = {
  US: { pattern: /^\d{5}(-\d{4})?$/, message: 'Enter a valid ZIP code, like 97201 or 97201-1234.' },
  CA: { pattern: /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/, message: 'Enter a valid postal code, like K1A 0B1.' },
  GB: { pattern: /^[A-Za-z]{1,2}\d[A-Za-z\d]? ?\d[A-Za-z]{2}$/, message: 'Enter a valid postcode, like SW1A 1AA.' },
}

/** Returns a clean address with every field a trimmed, length-limited string. Never throws. */
export function normalizeAddress(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const clean = { ...EMPTY_ADDRESS }
  for (const field of ADDRESS_FIELDS) {
    const value = source[field]
    if (typeof value === 'string') clean[field] = value.trim().slice(0, MAX_LENGTH[field] ?? 10)
  }
  if (!COUNTRIES.some((c) => c.code === clean.country)) clean.country = 'US'
  if (clean.country === 'US') clean.state = clean.state.toUpperCase()
  return clean
}

/** Returns `{ field: message }` for each invalid field. An empty object means valid. */
export function validateAddress(address) {
  const a = normalizeAddress(address)
  const errors = {}

  if (!a.firstName) errors.firstName = 'Enter a first name.'
  else if (!NAME_PATTERN.test(a.firstName)) errors.firstName = 'Use letters only in the first name.'

  if (!a.lastName) errors.lastName = 'Enter a last name.'
  else if (!NAME_PATTERN.test(a.lastName)) errors.lastName = 'Use letters only in the last name.'

  if (!a.email) errors.email = 'Enter an email address.'
  else if (!EMAIL_PATTERN.test(a.email)) errors.email = 'Enter a valid email address, like you@example.com.'

  const phoneDigits = a.phone.replace(/\D/g, '')
  if (!a.phone) errors.phone = 'Enter a phone number.'
  else if (!PHONE_PATTERN.test(a.phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = 'Enter a valid phone number, like +1 503-555-0142.'
  }

  if (!a.line1) errors.line1 = 'Enter your street address.'
  if (!a.city) errors.city = 'Enter a city.'
  else if (!NAME_PATTERN.test(a.city)) errors.city = 'Use letters only in the city.'

  if (!a.state) errors.state = a.country === 'US' ? 'Enter a 2-letter state, like OR.' : 'Enter a state or region.'
  else if (a.country === 'US' && !/^[A-Z]{2}$/.test(a.state)) errors.state = 'Enter a 2-letter state, like OR.'
  else if (!NAME_PATTERN.test(a.state)) errors.state = 'Use letters only in the state.'

  const zipRule = ZIP_PATTERNS[a.country]
  if (!a.zip) errors.zip = a.country === 'US' ? 'Enter a ZIP code.' : 'Enter a postal code.'
  else if (zipRule && !zipRule.pattern.test(a.zip)) errors.zip = zipRule.message

  return errors
}

export const countryName = (code) => COUNTRIES.find((c) => c.code === code)?.name ?? code
