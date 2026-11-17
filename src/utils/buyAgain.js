import { getBookById } from '../data/books.js'

/**
 * Works out what "Buy Again" can add to the cart, without touching it.
 * A line is skipped when the book is gone, out of stock, or the cart already holds every copy
 * in stock. A line is added with a reduced quantity when stock is lower than the old quantity.
 *
 * @param {{ items: { bookId: string, title: string, quantity: number }[] }} order
 * @param {{ bookId: string, quantity: number }[]} cartItems  Current cart lines.
 */
export function planBuyAgain(order, cartItems) {
  const toAdd = []
  const skipped = []
  for (const line of order.items) {
    const book = getBookById(line.bookId)
    if (!book || book.stock < 1) {
      skipped.push({ title: line.title, reason: 'out of stock' })
      continue
    }
    const inCart = cartItems.find((i) => i.bookId === line.bookId)?.quantity ?? 0
    const room = book.stock - inCart
    if (room < 1) {
      skipped.push({ title: book.title, reason: 'all copies in stock are already in your cart' })
      continue
    }
    const quantity = Math.min(line.quantity, room)
    toAdd.push({ bookId: book.id, title: book.title, quantity, reduced: quantity < line.quantity })
  }
  return { toAdd, skipped }
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

/** Plain-language result for toasts and inline feedback. `tone` is 'success' | 'info' | 'error'. */
export function describeBuyAgain(orderId, { toAdd, skipped }) {
  if (toAdd.length === 0) {
    return {
      tone: 'error',
      message: `Nothing from order ${orderId.toUpperCase()} could be added. ${skipped
        .map((s) => `“${s.title}” (${s.reason})`)
        .join('; ')}.`,
    }
  }
  const parts = [`Added ${plural(toAdd.length, 'book', 'books')} from order ${orderId.toUpperCase()} to your cart.`]
  const reduced = toAdd.filter((i) => i.reduced)
  if (reduced.length > 0) {
    parts.push(`Quantity reduced to what is in stock for: ${reduced.map((i) => `“${i.title}”`).join(', ')}.`)
  }
  if (skipped.length > 0) {
    parts.push(
      `Skipped ${plural(skipped.length, 'book', 'books')}: ${skipped.map((s) => `“${s.title}” (${s.reason})`).join('; ')}.`,
    )
  }
  return { tone: skipped.length > 0 ? 'info' : 'success', message: parts.join(' ') }
}

/** "Angelina Leon, Portland, OR": a one-line delivery summary for lists. */
export const summarizeAddress = (a) =>
  `${a.firstName} ${a.lastName}, ${[a.city, a.state].filter(Boolean).join(', ')}`
