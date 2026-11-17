import { useState } from 'react'
import { ChevronDown, ShoppingCart } from 'lucide-react'
import { formatCurrency } from '../../utils/currency.js'
import { formatOrderDate } from '../../utils/date.js'
import { summarizeAddress } from '../../utils/buyAgain.js'
import { getOrderStatus } from '../../utils/orderStore.js'
import { describePayment } from '../../utils/paymentMethods.js'
import Button from '../ui/Button.jsx'
import CancelOrder from './CancelOrder.jsx'
import OrderDetails from './OrderDetails.jsx'
import OrderStatusBadge from './OrderStatusBadge.jsx'

/**
 * One order in the list: a summary, a keyboard-operable "View order details" disclosure,
 * Buy Again (delivered, non-cancelled orders) and Cancel (eligible recent orders).
 * The parent supplies the handlers and the current time.
 */
function OrderCard({ order, nowMs, onBuyAgain, onUpdated, feedback }) {
  const [open, setOpen] = useState(false)
  const status = getOrderStatus(order)
  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0)
  const canBuyAgain = status === 'delivered'
  const titleId = `order-title-${order.id}`
  const detailsId = `order-details-${order.id}`

  return (
    <article className="order-card" aria-labelledby={titleId}>
      <header className="order-card__head">
        <div>
          <h3 id={titleId} className="order-card__id">
            Order {order.id.toUpperCase()}
          </h3>
          <p className="order-card__date">
            Placed <time dateTime={order.placedAt}>{formatOrderDate(order.placedAt)}</time>
          </p>
        </div>
        <OrderStatusBadge order={order} />
      </header>

      <dl className="order-card__facts">
        <div>
          <dt>Items</dt>
          <dd>{itemCount}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{formatCurrency(order.total)}</dd>
        </div>
        <div>
          <dt>Payment</dt>
          <dd>{describePayment(order)}</dd>
        </div>
        <div>
          <dt>Delivering to</dt>
          <dd>{summarizeAddress(order.shippingAddress)}</dd>
        </div>
      </dl>

      <CancelOrder order={order} nowMs={nowMs} onUpdated={onUpdated} variant="inline" />

      <div className="order-card__actions">
        <button
          type="button"
          className="order-card__toggle"
          aria-expanded={open}
          aria-controls={detailsId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Hide order details' : 'View order details'}
          <span className="sr-only"> for order {order.id.toUpperCase()}</span>
          <ChevronDown size={18} aria-hidden="true" className="order-card__chevron" />
        </button>
        {canBuyAgain && (
          <Button variant="secondary" onClick={() => onBuyAgain(order)} aria-label={`Buy again: order ${order.id.toUpperCase()}`}>
            <ShoppingCart size={16} aria-hidden="true" />
            Buy again
          </Button>
        )}
      </div>

      {feedback && (
        <p className={`order-card__feedback order-card__feedback--${feedback.tone}`}>
          <span>{feedback.message}</span>
          {feedback.tone !== 'error' && (
            <Button to="/cart" variant="ghost" size="sm">
              View cart
            </Button>
          )}
        </p>
      )}

      <div id={detailsId} role="region" aria-label={`Details for order ${order.id.toUpperCase()}`} hidden={!open}>
        {open && <OrderDetails order={order} />}
      </div>
    </article>
  )
}

export default OrderCard
