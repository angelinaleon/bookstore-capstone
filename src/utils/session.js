const isNonEmptyString = (v) => typeof v === 'string' && v.trim() !== ''

/** Validates untrusted session data. Returns a clean `{ id, name, email }`, or null if it is unusable. */
export function parseSession(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const { id, name, email } = raw
  if (!isNonEmptyString(id) || !isNonEmptyString(name) || !isNonEmptyString(email)) return null
  return { id, name, email }
}
