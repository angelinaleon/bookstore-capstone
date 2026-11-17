import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DEFAULT_SORT, getPublishers, parseFilters } from '../utils/catalogue.js'

/**
 * Catalogue filter state, stored in the URL query string.
 * Search edits replace the current history entry (no history spam while typing);
 * other filter changes push a new entry so Back undoes them.
 */
export function useCatalogueFilters(books, categories) {
  const [params, setParams] = useSearchParams()
  const publishers = useMemo(() => getPublishers(books), [books])
  const filters = useMemo(
    () => parseFilters(params, { categories, publishers }),
    [params, categories, publishers],
  )

  const setFilter = useCallback(
    (key, value) => {
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          if (!value || (key === 'sort' && value === DEFAULT_SORT)) next.delete(key)
          else next.set(key, value)
          return next
        },
        { replace: key === 'q' },
      )
    },
    [setParams],
  )

  const reset = useCallback(() => setParams({}), [setParams])

  return { filters, publishers, setFilter, reset }
}
