import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/currency.js'
import { formatShortDate } from '../../utils/date.js'
import { describePayment, describePaymentTiming } from '../../utils/paymentMethods.js'
import { pointsToCents } from '../../utils/points.js'
import { getBookById } from '../../data/books.js'
import AddressBlock from '../checkout/AddressBlock.jsx'
import PriceRows from '../checkout/PriceRows.jsx'

/**
 * Expanded order: items with covers, quantities and line totals, the price breakdown,
 * the delivery address and the payment method. Prices come from the order snapshot,
 * never from today's catalogue, so history does not change when prices do.
 */
function OrderDetails({ order }) {
  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0)
  const timing = describePaymentTiming(order)

  return (
    <div className="order-details">
      <section aria-label={`Items in order ${order.id.toUpperCase()}`}>
        <h4 className="order-details__heading">Items</h4>
        <ul className="order-items">
          {order.items.map((item) => {
            const book = getBookById(item.bookId)
            return (
              <li key={item.bookId} className="order-items__row">
                {book ? (
                  <img className="order-items__cover" src={book.coverImage} alt="" width="300" height="450" loading="lazy" />
                ) : (
                  <span className="order-items__cover order-items__cover--missing" aria-hidden="true" />
                )}
                <div className="order-items__info">
                  <p className="order-items__title">
                    {book ? <Link to={`/books/${book.id}`}>{item.title}</Link> : item.title}
                  </p>
                  {book && <p className="order-items__author">by {book.author}</p>}
                  <p className="order-items__qty">
                    {formatCurrency(item.unitPrice)} × {item.quantity}
                  </p>
                </div>
                <p className="order-items__total">
                  <span className="sr-only">Line total: </span>
                  {formatCurrency(item.unitPrice * item.quantity)}
                </p>
              </li>
            )
          })}
        </ul>
        {order.estimatedDelivery && order.status !== 'cancelled' && order.status !== 'delivered' && (
          <p className="panel__note">Estimated delivery by {formatShortDate(order.estimatedDelivery)}.</p>
        )}
      </section>

      <div className="order-details__side">
        <section aria-label="Price breakdown">
          <h4 className="order-details__heading">Price breakdown</h4>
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
        </section>

        <section aria-label="Delivery address">
          <h4 className="order-details__heading">Delivery address</h4>
          <AddressBlock address={order.shippingAddress} />
        </section>

        <section aria-label="Payment method">
          <h4 className="order-details__heading">Payment method</h4>
          <p>
            <strong>{describePayment(order)}</strong>
          </p>
          {timing && <p className="panel__note">{timing}</p>}
        </section>
      </div>
    </div>
  )
}

export default OrderDetails
