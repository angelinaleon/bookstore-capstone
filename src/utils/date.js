/**
 * Formats an ISO date string (YYYY-MM-DD) as a short US date: "2026-11-19" -> "Thu, Nov 19".
 * Parsed as a local date on purpose, so the day never shifts with the viewer's timezone.
 * Returns an empty string for invalid input.
 */
export function formatShortDate(iso) {
  const [year, month, day] = String(iso).split('-').map(Number)
  const date = new Date(year, month - 1, day)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

/** Formats an ISO timestamp as "Mon, Nov 16, 7:05 PM" in the viewer's locale and timezone. Empty string if invalid. */
export function formatDateTime(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/** "Nov 16, 2026" for an ISO timestamp, in the viewer's locale and timezone. Empty string if invalid. */
export function formatOrderDate(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

/** "Wed, Nov 18, 2026, 4:49 PM PST": an exact deadline, including year and timezone. */
export function formatDeadline(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  })
}

/** "about 47 hours", "35 minutes", "less than a minute". Rounds down; `ms` is a remaining duration. */
export function formatTimeLeft(ms) {
  const minutes = Math.floor(ms / 60000)
  if (minutes < 1) return 'less than a minute'
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
  const hours = Math.floor(minutes / 60)
  return `about ${hours} ${hours === 1 ? 'hour' : 'hours'}`
}
