import { formatCurrency } from '../../utils/currency.js'
import { formatPoints } from '../../utils/points.js'

/**
 * Order totals as a definition list. Coupon and gift-point rows only appear when they apply,
 * and a zero delivery charge reads "Free". `total` is what is actually charged.
 */
function PriceRows({ itemCount, subtotal, discount, couponCode, pointsApplied, pointsDiscount, tax, deliveryCharge, total }) {
  return (
    <dl className="summary__rows">
      <div className="summary__row">
        <dt>
          Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
        </dt>
        <dd>{formatCurrency(subtotal)}</dd>
      </div>
      {discount > 0 && (
        <div className="summary__row summary__row--discount">
          <dt>Coupon{couponCode ? ` (${couponCode})` : ''}</dt>
          <dd>−{formatCurrency(discount)}</dd>
        </div>
      )}
      <div className="summary__row">
        <dt>Tax</dt>
        <dd>{formatCurrency(tax)}</dd>
      </div>
      <div className="summary__row">
        <dt>Delivery</dt>
        <dd>{deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge)}</dd>
      </div>
      {pointsDiscount > 0 && (
        <div className="summary__row summary__row--discount">
          <dt>Gift points ({formatPoints(pointsApplied)})</dt>
          <dd>−{formatCurrency(pointsDiscount)}</dd>
        </div>
      )}
      <div className="summary__row summary__row--total">
        <dt>Total</dt>
        <dd>{formatCurrency(total)}</dd>
      </div>
    </dl>
  )
}

export default PriceRows
