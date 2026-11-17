import { formatCurrency } from './currency.js'

/**
 * Safe, human-readable labels for the payment method stored on an order. Only a method key
 * (and, for cards, the last four digits) is ever persisted, never card or wallet details.
 * `credit`, `debit` and `paypal` are kept so older orders still display correctly.
 */
export const PAYMENT_LABELS = {
  card: 'Credit/debit card',
  credit: 'Credit card',
  debit: 'Debit card',
  wallet: 'UPI / Wallet',
  cod: 'Cash on Delivery',
  paypal: 'PayPal',
  points: 'Gift points',
}

const CARD_METHODS = new Set(['card', 'credit', 'debit'])

/**
 * "Credit/debit card ending 4242", "Cash on Delivery", ... for an order record.
 * Last-four digits are shown for card methods only, and only if they really are 4 digits.
 */
export function describePayment(order) {
  const label = PAYMENT_LABELS[order.paymentMethod] ?? 'Payment'
  const showLast4 = CARD_METHODS.has(order.paymentMethod) && /^\d{4}$/.test(String(order.paymentLast4 ?? ''))
  return showLast4 ? `${label} ending ${order.paymentLast4}` : label
}

/** One extra sentence for methods that are not paid up front, otherwise an empty string. */
export const describePaymentTiming = (order) =>
  order.paymentMethod === 'cod' ? `Pay ${formatCurrency(order.total)} in cash when your order arrives.` : ''
