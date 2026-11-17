/**
 * Gift-point rules. Conversion: 100 points = $1.00, so 1 point = 1 cent.
 * Points are whole numbers; money is integer USD cents.
 */

export const POINTS_PER_DOLLAR = 100

/** Value of `points` in cents. */
export const pointsToCents = (points) => Math.floor((points * 100) / POINTS_PER_DOLLAR)

/**
 * Most points that can be redeemed on an order: never more than the user has, and never
 * more than the amount still payable.
 */
export const maxRedeemablePoints = (available, payableCents) =>
  Math.max(0, Math.min(available, Math.floor((payableCents * POINTS_PER_DOLLAR) / 100)))

export const formatPoints = (points) => `${points.toLocaleString('en-US')} ${points === 1 ? 'point' : 'points'}`

/**
 * Applies gift points to a cart total. Points are a tender applied to the final amount (after
 * coupon, tax and delivery), so tax is never reduced by points. `requested` is clamped to what
 * the user has and what is still payable, so the result can never overdraw either.
 */
export function applyPoints(cartTotal, requested, available) {
  const pointsApplied = Math.min(Math.max(0, requested), maxRedeemablePoints(available, cartTotal))
  const pointsDiscount = pointsToCents(pointsApplied)
  return { pointsApplied, pointsDiscount, payable: cartTotal - pointsDiscount }
}
