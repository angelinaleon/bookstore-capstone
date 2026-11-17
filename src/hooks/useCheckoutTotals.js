import { applyPoints, maxRedeemablePoints } from '../utils/points.js'
import { useAccount } from './useAccount.js'
import { useCart } from './useCart.js'

/**
 * Cart totals plus gift points. `pointsRequested` is clamped to the user's balance and to the
 * amount still payable, so callers can pass stored or typed values safely.
 * `payable` is what is actually charged.
 */
export function useCheckoutTotals(pointsRequested = 0) {
  const { subtotal, discount, tax, deliveryCharge, total } = useCart()
  const { giftPoints } = useAccount()
  return {
    subtotal,
    discount,
    tax,
    deliveryCharge,
    cartTotal: total,
    availablePoints: giftPoints,
    maxPoints: maxRedeemablePoints(giftPoints, total),
    ...applyPoints(total, pointsRequested, giftPoints),
  }
}
