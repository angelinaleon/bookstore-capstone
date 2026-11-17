import { getBookById } from '../data/books.js'
import { findCoupon } from '../data/coupons.js'

/**
 * Pure cart-line helpers. A cart line is `{ bookId, quantity }`; prices are never stored,
 * they are looked up from the catalogue so stale prices cannot persist in localStorage.
 *
 * The maximum quantity of a line is the book's stock.
 */

/** Adds `quantity` of a book. An existing line is increased, never duplicated. Unknown or out-of-stock books are ignored. */
export function addLine(lines, bookId, quantity = 1) {
  const book = getBookById(bookId)
  if (!book || book.stock < 1 || !Number.isInteger(quantity) || quantity < 1) return lines

  const existing = lines.find((l) => l.bookId === bookId)
  if (!existing) return [...lines, { bookId, quantity: Math.min(quantity, book.stock) }]
  return lines.map((l) =>
    l.bookId === bookId ? { ...l, quantity: Math.min(l.quantity + quantity, book.stock) } : l,
  )
}

/** Sets a line's quantity, clamped to stock. A quantity below 1 removes the line. */
export function setLineQuantity(lines, bookId, quantity) {
  if (!Number.isInteger(quantity)) return lines
  if (quantity < 1) return removeLine(lines, bookId)
  const book = getBookById(bookId)
  if (!book) return lines
  return lines.map((l) =>
    l.bookId === bookId ? { ...l, quantity: Math.min(quantity, book.stock) } : l,
  )
}

export const removeLine = (lines, bookId) => lines.filter((l) => l.bookId !== bookId)

/**
 * Turns untrusted data (from localStorage) into a safe cart state:
 * `{ lines: { bookId, quantity }[], couponCode: string | null }`.
 * Malformed lines, unknown books, out-of-stock books and unknown coupons are dropped;
 * duplicate lines are merged; quantities are clamped to stock.
 */
export function parseCart(raw) {
  const empty = { lines: [], couponCode: null }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return empty

  let lines = []
  if (Array.isArray(raw.lines)) {
    for (const line of raw.lines) {
      if (!line || typeof line !== 'object') continue
      if (typeof line.bookId !== 'string' || !Number.isInteger(line.quantity)) continue
      lines = addLine(lines, line.bookId, line.quantity)
    }
  }

  const coupon = findCoupon(raw.couponCode)
  return { lines, couponCode: coupon ? coupon.code : null }
}

/** Joins lines with their catalogue records. */
export const toItems = (lines) =>
  lines.map((l) => ({ ...l, book: getBookById(l.bookId) })).filter((i) => i.book)
