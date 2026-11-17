import { useEffect, useRef, useState } from 'react'
import { Ban, CircleAlert, Clock } from 'lucide-react'
import { useToast } from '../../hooks/useToast.js'
import { formatDeadline, formatTimeLeft } from '../../utils/date.js'
import { cancelOrder, CANCELLATION_WINDOW_HOURS, getCancellationInfo } from '../../utils/orderStore.js'
import Button from '../ui/Button.jsx'
import { cx } from '../../utils/classNames.js'

const FAILURE_MESSAGES = {
  expired: 'The 48-hour cancellation window has just ended, so this order can no longer be cancelled.',
  'already-cancelled': 'This order was already cancelled.',
  'not-eligible': 'This order can no longer be cancelled.',
  'not-found': 'We couldn’t find this order.',
  storage: 'We couldn’t save the cancellation. Check that your browser allows site storage, then try again.',
}

/**
 * Cancellation status and action for one order. Used on the confirmation page and in My Orders so
 * both behave the same.
 *
 * - Eligible: shows the deadline and a "Cancel order" button. Clicking it opens an inline
 *   confirmation ("Yes, cancel order" / "Keep order"); nothing changes until it is confirmed.
 * - Expired: explains that the window has ended. No button.
 * - Cancelled: shows a cancelled message. No button. No refund is processed (demo store).
 * - Anything else (for example delivered): renders nothing.
 *
 * `nowMs` drives eligibility on screen; the store re-checks the deadline when cancelling.
 * `onUpdated` is called after any attempt so the parent can reload the order from storage.
 */
function CancelOrder({ order, nowMs, onUpdated, variant = 'banner' }) {
  const { showToast } = useToast()
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  const [justCancelled, setJustCancelled] = useState(false)
  const triggerRef = useRef(null) // wrapper around the Cancel button (Button does not forward refs)
  const confirmRef = useRef(null) // wrapper around the confirmation choices
  const statusRef = useRef(null)
  const wasConfirming = useRef(false)

  const info = getCancellationInfo(order, nowMs)

  // Focus follows the interaction: into the confirmation, back to the button, onto the result.
  useEffect(() => {
    if (confirming) confirmRef.current?.querySelector('[data-keep]')?.focus()
    else if (wasConfirming.current && info.state === 'eligible') triggerRef.current?.querySelector('button')?.focus()
    wasConfirming.current = confirming
  }, [confirming, info.state])

  useEffect(() => {
    if (justCancelled) statusRef.current?.focus()
  }, [justCancelled])

  const handleConfirm = () => {
    const result = cancelOrder(order.userId, order.id, Date.now())
    setConfirming(false)
    if (result.ok) {
      setError('')
      setJustCancelled(true)
      showToast({ message: `Order ${order.id.toUpperCase()} was cancelled.`, tone: 'success' })
    } else {
      setError(FAILURE_MESSAGES[result.reason] ?? FAILURE_MESSAGES['not-eligible'])
    }
    onUpdated?.()
  }

  const deadlineText = formatDeadline(info.deadline)
  const id = `cancel-${order.id}`
  const className = cx('cancel', `cancel--${variant}`)

  if (info.state === 'none') return null

  if (info.state === 'cancelled') {
    return (
      <div className={cx(className, 'cancel--cancelled')}>
        <p id={`${id}-status`} className="cancel__status" role="status" tabIndex={-1} ref={statusRef}>
          <Ban size={18} aria-hidden="true" />
          <span>
            <strong>This order has been cancelled.</strong> It will not be shipped. This is a demo store, so no
            refund is processed.
          </span>
        </p>
      </div>
    )
  }

  if (info.state === 'expired') {
    return (
      <div className={cx(className, 'cancel--expired')}>
        <p className="cancel__text">
          <Clock size={18} aria-hidden="true" />
          <span>
            The {CANCELLATION_WINDOW_HOURS}-hour cancellation window ended on {deadlineText}, so this order can no
            longer be cancelled online.
          </span>
        </p>
        {error && (
          <p className="cancel__error" role="alert">
            <CircleAlert size={16} aria-hidden="true" />
            {error}
          </p>
        )}
      </div>
    )
  }

  const timeLeft = formatTimeLeft(Date.parse(info.deadline) - nowMs)

  return (
    <div className={className}>
      <p className="cancel__text">
        <Clock size={18} aria-hidden="true" />
        <span>
          <strong>You can cancel this order within {CANCELLATION_WINDOW_HOURS} hours.</strong>
          <span className="cancel__deadline">
            {' '}
            Cancellation deadline: {deadlineText} ({timeLeft} left).
          </span>
        </span>
      </p>

      {error && (
        <p className="cancel__error" role="alert">
          <CircleAlert size={16} aria-hidden="true" />
          {error}
        </p>
      )}

      {confirming ? (
        <div className="cancel__confirm" role="group" aria-labelledby={`${id}-question`} ref={confirmRef}>
          <p id={`${id}-question`} className="cancel__question">
            Cancel order {order.id.toUpperCase()}? It will not be shipped and this cannot be undone.
          </p>
          <div className="cancel__actions">
            <Button variant="primary" className="cancel__danger" onClick={handleConfirm}>
              Yes, cancel order
            </Button>
            <Button variant="secondary" onClick={() => setConfirming(false)} data-keep="">
              Keep order
            </Button>
          </div>
        </div>
      ) : (
        <div className="cancel__actions" ref={triggerRef}>
          <Button
            variant="secondary"
            className="cancel__trigger"
            onClick={() => setConfirming(true)}
            aria-label={`Cancel order ${order.id.toUpperCase()}`}
          >
            Cancel order
          </Button>
        </div>
      )}
    </div>
  )
}

export default CancelOrder
