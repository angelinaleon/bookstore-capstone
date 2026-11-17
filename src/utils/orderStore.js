import { getOrdersForUser, orders as seededOrders } from '../data/orders.js'
import { readJSON, writeJSON } from './storage.js'

/**
 * Orders placed in this browser. Seeded history stays in data/orders.js; new simulated orders
 * are appended here. Only a payment method label and card last-4 are ever stored, never card data.
 */

export const ORDERS_KEY = 'bookstore.orders.v1'
export const CANCELLATION_WINDOW_HOURS = 48

const isNonEmptyString = (v) => typeof v === 'string' && v.trim() !== ''

function isValidOrder(o) {
  return (
    !!o &&
    typeof o === 'object' &&
    isNonEmptyString(o.id) &&
    isNonEmptyString(o.userId) &&
    isNonEmptyString(o.status) &&
    !Number.isNaN(Date.parse(o.placedAt)) &&
    Array.isArray(o.items) &&
    o.items.length > 0 &&
    !!o.shippingAddress &&
    typeof o.shippingAddress === 'object' &&
    Number.isInteger(o.total) &&
    Number.isInteger(o.subtotal)
  )
}

/** Keeps only well-formed orders from untrusted stored data. */
export const parseOrders = (raw) => (Array.isArray(raw) ? raw.filter(isValidOrder) : [])

/** Orders placed in this browser by `userId`, oldest first. */
export const loadPlacedOrders = (userId) =>
  parseOrders(readJSON(ORDERS_KEY)).filter((o) => o.userId === userId)

/** Returns true if the order was saved. */
export function saveOrder(order) {
  return writeJSON(ORDERS_KEY, [...parseOrders(readJSON(ORDERS_KEY)), order])
}

/** "ord-1003", "ord-1004", ... continuing after the highest existing id. */
export function nextOrderId() {
  const all = [...seededOrders, ...parseOrders(readJSON(ORDERS_KEY))]
  const highest = all.reduce((max, o) => {
    const n = Number(String(o.id).replace(/^ord-/, ''))
    return Number.isInteger(n) && n > max ? n : max
  }, 1000)
  return `ord-${highest + 1}`
}

/**
 * Builds an order record. `total` is the amount actually charged (after gift points);
 * `discount` is the coupon discount; `pointsRedeemed` is in points.
 */
export function createOrder({
  userId,
  items,
  address,
  totals,
  couponCode,
  pointsRedeemed,
  paymentMethod,
  paymentLast4,
  placedAt,
}) {
  return {
    id: nextOrderId(),
    userId,
    items: items.map(({ book, quantity }) => ({
      bookId: book.id,
      title: book.title,
      unitPrice: book.price,
      quantity,
    })),
    shippingAddress: { ...address },
    subtotal: totals.subtotal,
    discount: totals.discount,
    tax: totals.tax,
    deliveryCharge: totals.deliveryCharge,
    pointsRedeemed,
    total: totals.payable,
    couponCode: couponCode ?? null,
    paymentMethod,
    ...(paymentLast4 ? { paymentLast4 } : {}),
    status: 'placed',
    placedAt,
    // ISO dates sort lexicographically, so the latest delivery date is the maximum.
    estimatedDelivery: items.map((i) => i.book.deliveryDate).sort().at(-1) ?? null,
  }
}

/** ISO timestamp until which the order can be cancelled. */
export const getCancelDeadline = (order) =>
  new Date(Date.parse(order.placedAt) + CANCELLATION_WINDOW_HOURS * 3600 * 1000).toISOString()

/** One of the user's orders (seeded history or placed here) by id, or undefined. */
export const findOrderForUser = (userId, orderId) =>
  [...seededOrders, ...loadPlacedOrders(userId)].find((o) => o.userId === userId && o.id === orderId)

export const LAST_ORDER_KEY = 'bookstore.lastOrder.v1'

/** Remembers the newest order so /confirmation still works after a reload. */
export const rememberLastOrder = (userId, orderId) => writeJSON(LAST_ORDER_KEY, { userId, orderId })

/** Id of the user's most recently placed order, or null. */
export function getLastOrderId(userId) {
  const raw = readJSON(LAST_ORDER_KEY)
  return raw && raw.userId === userId && typeof raw.orderId === 'string' ? raw.orderId : null
}

/* ---------- Status, cancellation and listing ---------- */

export const ORDER_STATUS_LABELS = {
  placed: 'Placed',
  processing: 'Processing',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

/** Display status. Orders saved by an earlier version used "confirmed", which means "placed". */
export const getOrderStatus = (order) => (order.status === 'confirmed' ? 'placed' : order.status)

/**
 * Where an order stands against the 48-hour cancellation window.
 *  - 'eligible':  placed/processing and before the deadline
 *  - 'expired':   placed/processing but the deadline has passed
 *  - 'cancelled': already cancelled
 *  - 'none':      not cancellable at all (for example delivered)
 * `nowMs` is passed in so this stays pure; callers use `Date.now()` in handlers or `useNow()` in render.
 */
export function getCancellationInfo(order, nowMs) {
  const status = getOrderStatus(order)
  const deadline = getCancelDeadline(order)
  if (status === 'cancelled') return { state: 'cancelled', deadline }
  if (status !== 'placed' && status !== 'processing') return { state: 'none', deadline }
  return { state: nowMs < Date.parse(deadline) ? 'eligible' : 'expired', deadline }
}

/**
 * Cancels an order placed in this browser and persists the new status. Eligibility is checked
 * again here, against the stored order, so a stale screen can never cancel past the deadline.
 * No refund is processed: this is a demo. Seeded history cannot be cancelled (it is delivered).
 * @returns {{ ok: true, order: object } | { ok: false, reason: 'not-found'|'already-cancelled'|'expired'|'not-eligible'|'storage' }}
 */
export function cancelOrder(userId, orderId, nowMs) {
  const stored = parseOrders(readJSON(ORDERS_KEY))
  const target = stored.find((o) => o.userId === userId && o.id === orderId)
  if (!target) return { ok: false, reason: 'not-found' }

  const { state } = getCancellationInfo(target, nowMs)
  if (state === 'cancelled') return { ok: false, reason: 'already-cancelled' }
  if (state === 'expired') return { ok: false, reason: 'expired' }
  if (state !== 'eligible') return { ok: false, reason: 'not-eligible' }

  const updated = { ...target, status: 'cancelled', cancelledAt: new Date(nowMs).toISOString() }
  const saved = writeJSON(
    ORDERS_KEY,
    stored.map((o) => (o === target ? updated : o)),
  )
  return saved ? { ok: true, order: updated } : { ok: false, reason: 'storage' }
}

/** Every order for the user (seeded history plus orders placed here), newest first. */
export function loadAllOrders(userId) {
  return [...getOrdersForUser(userId), ...loadPlacedOrders(userId)].sort(
    (a, b) => Date.parse(b.placedAt) - Date.parse(a.placedAt) || b.id.localeCompare(a.id),
  )
}
