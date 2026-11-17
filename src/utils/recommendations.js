import { getBookById } from '../data/books.js'

/**
 * Featured books: the best-rated books that are in stock (ties broken by review count).
 * The mock data has no "featured" flag, so rating is the editorial signal.
 */
export function getFeaturedBooks(books, limit = 5) {
  return books
    .filter((b) => b.stock > 0)
    .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    .slice(0, limit)
}

/**
 * Buy Again: distinct books from delivered orders, most recently ordered first.
 * Books that no longer exist in the catalogue are skipped.
 */
export function getBuyAgainBooks(orders) {
  const seen = new Set()
  const result = []
  const delivered = orders
    .filter((o) => o.status === 'delivered')
    .sort((a, b) => b.placedAt.localeCompare(a.placedAt))

  for (const order of delivered) {
    for (const { bookId } of order.items) {
      if (seen.has(bookId)) continue
      seen.add(bookId)
      const book = getBookById(bookId)
      if (book) result.push(book)
    }
  }
  return result
}

/**
 * Related books: in-stock books from the same category as `book`, excluding `book` itself,
 * best-rated first (ties broken by review count). Returns at most `limit` books.
 */
export function getRelatedBooks(book, books, limit = 4) {
  return books
    .filter((b) => b.category === book.category && b.id !== book.id && b.stock > 0)
    .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    .slice(0, limit)
}
