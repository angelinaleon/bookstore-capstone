import { useCallback, useMemo, useRef, useState } from 'react'
import Toast from '../components/ui/Toast.jsx'
import { ToastContext } from './toastContextObject.js'

const MAX_VISIBLE = 3

/**
 * Global, accessible notifications. Toasts render into a persistent polite live region,
 * so screen readers announce them without stealing focus.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id))
  }, [])

  /** @param {{ message: string, tone?: 'success'|'info'|'error', action?: { label: string, to: string } }} toast */
  const showToast = useCallback(({ message, tone = 'success', action }) => {
    nextId.current += 1
    const id = nextId.current
    setToasts((current) => [...current.slice(-(MAX_VISIBLE - 1)), { id, message, tone, action }])
    return id
  }, [])

  const value = useMemo(() => ({ showToast, dismiss }), [showToast, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-region" role="region" aria-label="Notifications" aria-live="polite">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
