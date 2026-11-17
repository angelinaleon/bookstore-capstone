/**
 * Pure pricing logic. All amounts are integer USD cents.
 *
 * Order of operations: subtotal -> discount -> tax (on discounted subtotal) -> delivery
 * (free when the discounted subtotal reaches the threshold) -> total.
 */

export const TAX_RATE = 0.08
export const FREE_DELIVERY_THRESHOLD = 3500 // $35.00
export const DELIVERY_CHARGE = 499 // $4.99

/** Discount in cents for a coupon against a subtotal. Never exceeds the subtotal. */
export function computeDiscount(subtotal, coupon) {
  if (!coupon || subtotal <= 0) return 0
  let discount = coupon.type === 'percent' ? Math.round((subtotal * coupon.value) / 100) : coupon.value
  if (coupon.maxDiscount !== undefined) discount = Math.min(discount, coupon.maxDiscount)
  return Math.max(0, Math.min(discount, subtotal))
}

/**
 * @param {{ book: { price: number }, quantity: number }[]} items
 * @param {import('../data/coupons.js').Coupon | null | undefined} coupon
 */
export function computeTotals(items, coupon) {
  const subtotal = items.reduce((sum, { book, quantity }) => sum + book.price * quantity, 0)
  const discount = computeDiscount(subtotal, coupon)
  const discounted = subtotal - discount
  const tax = Math.round(discounted * TAX_RATE)
  const deliveryCharge = items.length === 0 || discounted >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE
  return { subtotal, discount, tax, deliveryCharge, total: discounted + tax + deliveryCharge }
}
