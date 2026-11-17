/**
 * Returns `value` only if it is a safe in-app path ("/checkout"), otherwise `fallback`.
 * Blocks protocol-relative ("//evil.com") and absolute URLs, so a crafted login redirect can't
 * send someone off-site, and never redirects back to /login itself.
 */
export function safeRedirectPath(value, fallback = '/') {
  if (typeof value !== 'string') return fallback
  if (!/^\/(?!\/)[\w\-./?=&%#]*$/.test(value)) return fallback
  if (value === '/login' || value.startsWith('/login?')) return fallback
  return value
}
