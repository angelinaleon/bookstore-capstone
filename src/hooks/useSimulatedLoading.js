import { useEffect, useState } from 'react'

/**
 * Returns true for `ms` milliseconds after mount, then false. Stands in for a network request,
 * so the loading state is visible in this frontend-only app.
 */
export function useSimulatedLoading(ms = 600) {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), ms)
    return () => clearTimeout(timer)
  }, [ms])

  return loading
}
