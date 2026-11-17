import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'

const ICONS = { success: CircleCheck, error: CircleAlert, info: Info }
const AUTO_DISMISS_MS = 5000

/** One notification. Rendered inside ToastProvider's live region, which is what announces it. */
function Toast({ toast, onDismiss }) {
  const { id, message, tone, action } = toast
  const Icon = ICONS[tone] ?? Info

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), AUTO_DISMISS_MS)
    return () => clearTimeout(timer)
  }, [id, onDismiss])

  return (
    <div className={`toast toast--${tone}`}>
      <Icon className="toast__icon" size={20} aria-hidden="true" />
      <p className="toast__message">{message}</p>
      {action && (
        <Link to={action.to} className="toast__action" onClick={() => onDismiss(id)}>
          {action.label}
        </Link>
      )}
      <button
        type="button"
        className="toast__close"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(id)}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}

export default Toast
