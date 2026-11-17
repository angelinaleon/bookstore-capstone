import { Ban, CircleCheck, Clock, Package } from 'lucide-react'
import { getOrderStatus, ORDER_STATUS_LABELS } from '../../utils/orderStore.js'

const ICONS = { placed: Clock, processing: Package, delivered: CircleCheck, cancelled: Ban }

/** Status as text plus an icon, so the state is never conveyed by colour alone. */
function OrderStatusBadge({ order }) {
  const status = getOrderStatus(order)
  const Icon = ICONS[status] ?? Clock
  return (
    <span className={`status-badge status-badge--${status}`}>
      <Icon size={14} aria-hidden="true" />
      <span className="sr-only">Order status: </span>
      {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  )
}

export default OrderStatusBadge
