import { Lock } from 'lucide-react'
import { FREE_DELIVERY_THRESHOLD } from '../../utils/pricing.js'
import { formatCurrency } from '../../utils/currency.js'
import Button from '../ui/Button.jsx'
import CouponForm from './CouponForm.jsx'

/**
 * Totals card. Shows the discount row only when a coupon is applied, and "Free" for
 * zero delivery. Checkout is a real link when the cart has items and a disabled button when empty.
 */
function OrderSummary({ itemCount, totals, coupon, onApplyCoupon, onRemoveCoupon }) {
  const { subtotal, discount, tax, deliveryCharge, total } = totals
  const isEmpty = itemCount === 0
  const discounted = subtotal - discount
  const toFreeDelivery = FREE_DELIVERY_THRESHOLD - discounted

  return (
    <aside className="summary" aria-labelledby="summary-title">
      <h2 id="summary-title" className="summary__title">
        Order summary
      </h2>

      <CouponForm coupon={coupon} discount={discount} onApply={onApplyCoupon} onRemove={onRemoveCoupon} />

      <dl className="summary__rows">
        <div className="summary__row">
          <dt>
            Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </dt>
          <dd>{formatCurrency(subtotal)}</dd>
        </div>
        {coupon && discount > 0 && (
          <div className="summary__row summary__row--discount">
            <dt>Discount ({coupon.code})</dt>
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
        <div className="summary__row summary__row--total">
          <dt>Total</dt>
          <dd>{formatCurrency(total)}</dd>
        </div>
      </dl>

      {!isEmpty && deliveryCharge > 0 && toFreeDelivery > 0 && (
        <p className="summary__note">Add {formatCurrency(toFreeDelivery)} more for free delivery.</p>
      )}

      {isEmpty ? (
        <Button size="lg" className="summary__checkout" disabled>
          <Lock size={18} aria-hidden="true" />
          Checkout
        </Button>
      ) : (
        <Button to="/checkout" size="lg" className="summary__checkout">
          <Lock size={18} aria-hidden="true" />
          Checkout
        </Button>
      )}
    </aside>
  )
}

export default OrderSummary
