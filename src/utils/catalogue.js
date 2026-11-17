/**
 * Pure catalogue helpers: sort options, URL-param parsing, filtering and sorting.
 * Filters live in the URL query string (?q=&category=&publisher=&sort=), so they are
 * shareable and survive refresh and the back button.
 */

export const SORT_OPTIONS = [
  { value: 'rating-desc', label: 'Top rated' },
  { value: 'title-asc', label: 'Title: A to Z' },
  { value: 'title-desc', label: 'Title: Z to A' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
]

export const DEFAULT_SORT = 'rating-desc'

const byTitle = (a, b) => a.title.localeCompare(b.title)

const COMPARATORS = {
  'rating-desc': (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount || byTitle(a, b),
  'title-asc': byTitle,
  'title-desc': (a, b) => byTitle(b, a),
  'price-asc': (a, b) => a.price - b.price || byTitle(a, b),
  'price-desc': (a, b) => b.price - a.price || byTitle(a, b),
}

/** Unique publisher names, alphabetical. */
export const getPublishers = (books) =>
  [...new Set(books.map((b) => b.brandOrPublisher))].sort((a, b) => a.localeCompare(b))

/**
 * Reads filters from URLSearchParams. Unknown categories, publishers or sort values
 * (for example from a hand-edited URL) fall back to "no filter" / the default sort.
 * `q` is returned untrimmed so it can drive a controlled input.
 */
export function parseFilters(params, { categories, publishers }) {
  const category = params.get('category') ?? ''
  const publisher = params.get('publisher') ?? ''
  const sort = params.get('sort') ?? ''
  return {
    q: (params.get('q') ?? '').slice(0, 100),
    category: categories.some((c) => c.id === category) ? category : '',
    publisher: publishers.includes(publisher) ? publisher : '',
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? sort : DEFAULT_SORT,
  }
}

/** Case-insensitive search: every word must appear in the title or author. */
function matchesQuery(book, q) {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return true
  const haystack = `${book.title} ${book.author}`.toLowerCase()
  return words.every((w) => haystack.includes(w))
}

export function filterAndSortBooks(books, { q, category, publisher, sort }) {
  return books
    .filter(
      (b) =>
        matchesQuery(b, q) &&
        (!category || b.category === category) &&
        (!publisher || b.brandOrPublisher === publisher),
    )
    .sort(COMPARATORS[sort] ?? COMPARATORS[DEFAULT_SORT])
}

/** Number of non-search controls that differ from their defaults (used for the mobile badge). */
export const countActiveFilters = ({ category, publisher, sort }) =>
  (category ? 1 : 0) + (publisher ? 1 : 0) + (sort !== DEFAULT_SORT ? 1 : 0)

export const hasActiveFilters = (filters) =>
  filters.q.trim() !== '' || countActiveFilters(filters) > 0
