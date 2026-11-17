/**
 * Demo coupon codes. Amounts are integer USD cents.
 *
 * @typedef {Object} Coupon
 * @property {string}  code
 * @property {string}  description
 * @property {'flat'|'percent'} type
 * @property {number}  value        Cents for 'flat', whole percent for 'percent'.
 * @property {number}  [maxDiscount] Cap in cents (useful for 'percent').
 */

/** @type {Coupon[]} */
export const coupons = [
  { code: 'BOOK10', description: '10% off your order', type: 'percent', value: 10 },
  { code: 'WELCOME10', description: '$10 off your order', type: 'flat', value: 1000 },
  {
    code: 'BOOKS15',
    description: '15% off, up to $15',
    type: 'percent',
    value: 15,
    maxDiscount: 1500,
  },
]

/** Case-insensitive lookup. Returns undefined for unknown codes. */
export const findCoupon = (code) =>
  typeof code === 'string'
    ? coupons.find((c) => c.code === code.trim().toUpperCase())
    : undefined
