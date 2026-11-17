/**
 * @typedef {Object} Category
 * @property {string} id    Stable identifier. Books reference this via `book.category`.
 * @property {string} name  Display name.
 * @property {string} slug  URL-safe name (used for `?category=` query params).
 */

/** @type {Category[]} */
export const categories = [
  { id: 'fiction', name: 'Fiction', slug: 'fiction' },
  { id: 'mystery', name: 'Mystery', slug: 'mystery' },
  { id: 'science-fiction', name: 'Science Fiction', slug: 'science-fiction' },
  { id: 'biography', name: 'Biography', slug: 'biography' },
  { id: 'business', name: 'Business', slug: 'business' },
  { id: 'children', name: 'Children', slug: 'children' },
]

export const getCategoryById = (id) => categories.find((c) => c.id === id)
