import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Ban, CircleCheck, Package } from 'lucide-react'
import AddressBlock from '../components/checkout/AddressBlock.jsx'
import CheckoutSteps from '../components/checkout/CheckoutSteps.jsx'
import OrderLines from '../components/checkout/OrderLines.jsx'
import PriceRows from '../components/checkout/PriceRows.jsx'
import CancelOrder from '../components/orders/CancelOrder.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useFocusOnMount } from '../hooks/useFocusOnMount.js'
import { useNow } from '../hooks/useNow.js'
import { formatShortDate } from '../utils/date.js'
import { findOrderForUser, getLastOrderId, getOrderStatus } from '../utils/orderStore.js'
import { describePayment, describePaymentTiming } from '../utils/paymentMethods.js'
import { pointsToCents } from '../utils/points.js'

function Confirmation({ order, onUpdated }) {
  const headingRef = useFocusOnMount()
  const now = useNow()
  const cancelled = getOrderStatus(order) === 'cancelled'
  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <div className="container page">
      <CheckoutSteps current={3} />
      <header className="confirm-hero">
        {cancelled ? (
          <Ban className="confirm-hero__icon confirm-hero__icon--cancelled" size={44} aria-hidden="true" />
        ) : (
          <CircleCheck className="confirm-hero__icon" size={44} aria-hidden="true" />
        )}
        <div>
          <p className="eyebrow">{cancelled ? 'Order cancelled' : 'Order confirmed'}</p>
          <h1 className="page__title" ref={headingRef} tabIndex={-1}>
            {cancelled ? 'Your order has been cancelled' : 'Thank you for your order!'}
          </h1>
          <p className="page__intro">
            Your order number is <strong>{order.id.toUpperCase()}</strong>. A confirmation will be sent to{' '}
            {order.shippingAddress.email}. (Demo store: no email is actually sent.)
          </p>
        </div>
      </header>

      <CancelOrder order={order} nowMs={now} onUpdated={onUpdated} />

      <div className="cart-layout">
        <div className="checkout-main">
          <section className="panel" aria-labelledby="items-title">
            <h2 id="items-title" className="panel__title">
              <Package size={20} aria-hidden="true" />
              Items
            </h2>
            <OrderLines
              lines={order.items.map((i) => ({ id: i.bookId, title: i.title, quantity: i.quantity, unitPrice: i.unitPrice }))}
            />
            {order.estimatedDelivery && (
              <p className="panel__note">Estimated delivery by {formatShortDate(order.estimatedDelivery)}.</p>
            )}
          </section>

          <section className="panel" aria-labelledby="ship-title">
            <h2 id="ship-title" className="panel__title">
              Delivering to
            </h2>
            <AddressBlock address={order.shippingAddress} />
          </section>
        </div>

        <aside className="summary" aria-labelledby="summary-title">
          <h2 id="summary-title" className="summary__title">
            Payment summary
          </h2>
          <PriceRows
            itemCount={itemCount}
            subtotal={order.subtotal}
            discount={order.discount}
            couponCode={order.couponCode}
            pointsApplied={order.pointsRedeemed}
            pointsDiscount={pointsToCents(order.pointsRedeemed)}
            tax={order.tax}
            deliveryCharge={order.deliveryCharge}
            total={order.total}
          />
          <p className="summary__method">
            <span className="summary__method-label">Payment method</span>
            <strong>{describePayment(order)}</strong>
          </p>
          {describePaymentTiming(order) && <p className="summary__note">{describePaymentTiming(order)}</p>}
          <Button to="/orders" size="lg" className="summary__checkout">
            View my orders
          </Button>
          <Button to="/catalogue" variant="ghost" className="summary__secondary">
            Continue shopping
          </Button>
        </aside>
      </div>
    </div>
  )
}

/**
 * Step 4. Shows the order that was just placed (from router state, falling back to the
 * remembered last order so a reload still works). With no order to show, goes back to the cart.
 */
function ConfirmationPage() {
  const { user, isAuthenticated } = useAuth()
  const location = useLocation()
  const [, setVersion] = useState(0) // bumped after a cancellation so the order is re-read from storage

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />

  const orderId = location.state?.orderId ?? getLastOrderId(user.id)
  const order = orderId ? findOrderForUser(user.id, orderId) : undefined
  if (!order) return <Navigate to="/cart" replace />

  return <Confirmation order={order} onUpdated={() => setVersion((v) => v + 1)} />
}

export default ConfirmationPage
