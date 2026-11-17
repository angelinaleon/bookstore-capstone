import { mockUser } from './users.js'

/**
 * Prior orders for the mock user. Both are delivered, so the books in them can power a
 * "Buy Again" section. All money is integer USD cents.
 *
 * Prices and tax are snapshots taken at purchase time (8% tax, free delivery over $35);
 * they intentionally do not read from books.js so catalogue changes never rewrite history.
 *
 * @typedef {Object} OrderItem
 * @property {string} bookId
 * @property {string} title       Snapshot at purchase time.
 * @property {number} unitPrice   Snapshot, in cents.
 * @property {number} quantity
 *
 * @typedef {Object} Order
 * @property {string}      id
 * @property {string}      userId
 * @property {OrderItem[]} items
 * @property {import('./users.js').Address} shippingAddress  Copy of the address used.
 * @property {number}      subtotal
 * @property {number}      tax
 * @property {number}      deliveryCharge
 * @property {number}      discount
 * @property {number}      pointsRedeemed
 * @property {number}      total
 * @property {'credit'|'debit'|'paypal'|'wallet'} paymentMethod
 * @property {string}      [paymentLast4]
 * @property {'delivered'|'confirmed'|'cancelled'} status
 * @property {string}      placedAt      ISO timestamp.
 * @property {string}      [deliveredAt] ISO timestamp.
 */

const address = { ...mockUser.savedAddresses[0] }

/** @type {Order[]} */
export const orders = [
  {
    id: 'ord-1001',
    userId: mockUser.id,
    items: [
      { bookId: 'bk-004', title: 'The Midnight Ledger', unitPrice: 1499, quantity: 1 },
      { bookId: 'bk-012', title: 'The Focused Founder', unitPrice: 2499, quantity: 1 },
    ],
    shippingAddress: address,
    subtotal: 3998,
    tax: 320,
    deliveryCharge: 0,
    discount: 0,
    pointsRedeemed: 0,
    total: 4318,
    paymentMethod: 'credit',
    paymentLast4: '4242',
    status: 'delivered',
    placedAt: '2026-09-14T15:32:00.000Z',
    deliveredAt: '2026-09-18T17:05:00.000Z',
  },
  {
    id: 'ord-1002',
    userId: mockUser.id,
    items: [
      { bookId: 'bk-007', title: 'Orbit of Forgotten Things', unitPrice: 1899, quantity: 1 },
      { bookId: 'bk-014', title: 'Pip and the Paper Moon', unitPrice: 1099, quantity: 2 },
    ],
    shippingAddress: address,
    subtotal: 4097,
    tax: 328,
    deliveryCharge: 0,
    discount: 0,
    pointsRedeemed: 0,
    total: 4425,
    paymentMethod: 'paypal',
    status: 'delivered',
    placedAt: '2026-10-22T19:10:00.000Z',
    deliveredAt: '2026-10-26T16:40:00.000Z',
  },
]

export const getOrdersForUser = (userId) => orders.filter((o) => o.userId === userId)
