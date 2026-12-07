export const REASONS_ENDPOINT = '/api/recommendation-reasons'
// The proxy gives the LLM up to 15 s; give up slightly after that.
export const REQUEST_TIMEOUT_MS = 16000
// Must match the proxy's allowlist (server/index.js).
export const MAX_RECOMMENDATIONS = 6

/**
 * Builds the proxy request body from graph recommendations. Only the book id, title and the
 * evidence seedTitle/via/label/source are sent (catalogue data): no user fields, no seedBookId, no score.
 */
export const toReasonsPayload = (recommendations) =>
  recommendations.slice(0, MAX_RECOMMENDATIONS).map(({ book, evidence }) => ({
    bookId: book.id,
    title: book.title,
    evidence: evidence.map(({ seedTitle, via, label, source }) => ({ seedTitle, via, label, source })),
  }))

/**
 * Asks the proxy for short AI explanations. Resolves with a `{ [bookId]: string }` map that may be
 * partial. Never rejects: any network error, timeout, abort, non-200 or malformed body resolves
 * with an empty map so callers silently keep their template reasons.
 */
export async function fetchRecommendationReasons(payload, { signal, timeoutMs = REQUEST_TIMEOUT_MS } = {}) {
  const controller = new AbortController()
  const abort = () => controller.abort()
  const timer = setTimeout(abort, timeoutMs)
  if (signal?.aborted) abort()
  else signal?.addEventListener('abort', abort, { once: true })

  try {
    const response = await fetch(REASONS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recommendations: payload }),
      signal: controller.signal,
    })
    if (response.status !== 200) return {}

    const data = await response.json()
    const reasons = {}
    for (const { bookId } of payload) {
      const reason = data?.reasons?.[bookId]
      if (typeof reason === 'string' && reason.trim()) reasons[bookId] = reason.trim()
    }
    return reasons
  } catch {
    return {}
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}
