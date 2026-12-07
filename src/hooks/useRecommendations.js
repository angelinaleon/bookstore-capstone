import { useEffect, useMemo, useState } from 'react'
import { books } from '../data/books.js'
import { buildTemplateReason, getGraphRecommendations } from '../utils/bookGraph.js'
import { getOrderStatus, loadAllOrders } from '../utils/orderStore.js'
import {
  MAX_RECOMMENDATIONS,
  fetchRecommendationReasons,
  toReasonsPayload,
} from '../utils/recommendationApi.js'
import { useAuth } from './useAuth.js'
import { useCart } from './useCart.js'

const DEFAULT_LIMIT = 4
const NO_RECOMMENDATIONS = []

// AI reasons by evidence signature, so identical evidence never triggers a second request.
const reasonCache = new Map()

/**
 * Graph-based book recommendations with a reason for each.
 *  - mode 'home': seeds are the user's non-cancelled orders plus the cart.
 *  - mode 'cart': seeds are the cart only.
 * Template reasons are returned immediately; AI reasons replace them per book if the proxy answers.
 * Empty for logged-out users and when there are no seeds.
 *
 * @returns {{ recommendations: Array<{ book: object, reason: string, reasonSource: 'template' | 'ai' }>, isLoading: boolean }}
 */
export function useRecommendations({ mode = 'home', limit = DEFAULT_LIMIT } = {}) {
  const { user } = useAuth()
  const { items } = useCart()
  const userId = user?.id ?? null
  const cartKey = items
    .map((item) => item.bookId)
    .sort()
    .join(',')

  const { base, signature } = useMemo(() => {
    const none = { base: NO_RECOMMENDATIONS, signature: '' }
    if (!userId) return none

    const orderedBookIds =
      mode === 'home'
        ? loadAllOrders(userId)
            .filter((order) => getOrderStatus(order) !== 'cancelled')
            .flatMap((order) => order.items.map((item) => item.bookId))
        : []
    const found = getGraphRecommendations({
      books,
      orderedBookIds,
      cartBookIds: cartKey ? cartKey.split(',') : [],
      limit: Math.min(limit, MAX_RECOMMENDATIONS),
    })
    if (found.length === 0) return none

    return {
      base: found.map((rec) => ({ book: rec.book, reason: buildTemplateReason(rec) })),
      // The exact request body content: identical evidence means an identical signature.
      signature: JSON.stringify(toReasonsPayload(found)),
    }
  }, [userId, mode, limit, cartKey])

  const [fetched, setFetched] = useState({ signature: '', reasons: {} })

  useEffect(() => {
    if (!signature || reasonCache.has(signature)) return undefined

    const controller = new AbortController()
    fetchRecommendationReasons(JSON.parse(signature), { signal: controller.signal }).then((reasons) => {
      if (controller.signal.aborted) return
      if (Object.keys(reasons).length > 0) reasonCache.set(signature, reasons)
      setFetched({ signature, reasons })
    })
    return () => controller.abort()
  }, [signature])

  const aiReasons =
    reasonCache.get(signature) ?? (fetched.signature === signature ? fetched.reasons : null)

  const recommendations = useMemo(
    () =>
      base.map(({ book, reason }) => {
        const aiReason = aiReasons?.[book.id]
        return aiReason
          ? { book, reason: aiReason, reasonSource: 'ai' }
          : { book, reason, reasonSource: 'template' }
      }),
    [base, aiReasons],
  )

  return { recommendations, isLoading: Boolean(signature) && aiReasons === null }
}
