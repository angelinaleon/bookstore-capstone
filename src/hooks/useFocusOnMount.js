import { useEffect, useRef } from 'react'

/**
 * For step-by-step flows: moves focus to the page heading when a step loads, so keyboard and
 * screen-reader users land at the top of the new step. Give the heading `tabIndex={-1}`.
 */
export function useFocusOnMount() {
  const ref = useRef(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  return ref
}
