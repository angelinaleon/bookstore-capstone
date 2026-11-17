import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, CircleAlert, MapPin, Plus, ShoppingBag } from 'lucide-react'
import AddressForm from '../components/checkout/AddressForm.jsx'
import CheckoutSteps from '../components/checkout/CheckoutSteps.jsx'
import GiftPoints from '../components/checkout/GiftPoints.jsx'
import OrderLines from '../components/checkout/OrderLines.jsx'
import PriceRows from '../components/checkout/PriceRows.jsx'
import CouponForm from '../components/cart/CouponForm.jsx'
import Button from '../components/ui/Button.jsx'
import ChoiceCard from '../components/ui/ChoiceCard.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { useAccount } from '../hooks/useAccount.js'
import { useAuth } from '../hooks/useAuth.js'
import { useCart } from '../hooks/useCart.js'
import { useCheckoutTotals } from '../hooks/useCheckoutTotals.js'
import { useFocusOnMount } from '../hooks/useFocusOnMount.js'
import { ADDRESS_FIELDS, normalizeAddress, validateAddress } from '../utils/addressValidation.js'
import { initialSelection, NEW_ADDRESS_ID, saveCheckout } from '../utils/checkoutStore.js'

const oneLine = (a) => [a.line1, a.line2, `${a.city}, ${a.state} ${a.zip}`].filter(Boolean).join(', ')

/** Step 2: choose a delivery address, apply gift points, review totals, continue to payment. */
function CheckoutForm({ user }) {
  const navigate = useNavigate()
  const { savedAddresses } = useAccount()
  const { items, itemCount, coupon, applyCoupon, removeCoupon } = useCart()
  const [selection, setSelection] = useState(() => initialSelection(user, savedAddresses))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const totals = useCheckoutTotals(selection.pointsToRedeem)
  const headingRef = useFocusOnMount()

  const isNew = selection.addressId === NEW_ADDRESS_ID

  const chooseAddress = (addressId) => {
    setSelection((prev) => ({ ...prev, addressId }))
    setErrors({})
    setFormError('')
  }

  const changeField = (name, value) => {
    setSelection((prev) => ({ ...prev, newAddress: { ...prev.newAddress, [name]: value } }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleContinue = () => {
    setFormError('')

    if (isNew) {
      const found = validateAddress(selection.newAddress)
      setErrors(found)
      const firstInvalid = ADDRESS_FIELDS.find((field) => found[field])
      if (firstInvalid) {
        document.getElementById(`new-addr-${firstInvalid}`)?.focus()
        return
      }
    }

    const saved = saveCheckout(user.id, {
      addressId: selection.addressId,
      newAddress: normalizeAddress(selection.newAddress),
      pointsToRedeem: totals.pointsApplied,
    })
    if (!saved) {
      setFormError('We couldn’t save your selection. Check that your browser allows site storage, then try again.')
      return
    }
    navigate('/payment')
  }

  const hasErrors = Object.values(errors).some(Boolean)

  return (
    <div className="container page">
      <CheckoutSteps current={1} />
      <header className="page__header checkout-header">
        <p className="eyebrow">Secure checkout</p>
        <h1 className="page__title" ref={headingRef} tabIndex={-1}>
          Checkout
        </h1>
      </header>

      {/* Not a <form>: the coupon and gift-point controls are forms of their own, and forms can't nest. */}
      <div className="cart-layout">
        <div className="checkout-main">
          <fieldset className="panel">
            <legend className="panel__title">
              <MapPin size={20} aria-hidden="true" />
              Delivery address
            </legend>
            <div className="choice-list">
              {savedAddresses.map((address) => (
                <ChoiceCard
                  key={address.id}
                  name="address"
                  value={address.id}
                  checked={selection.addressId === address.id}
                  onChange={() => chooseAddress(address.id)}
                  title={`${address.label}${address.isDefault ? ' (default)' : ''}`}
                  description={`${address.firstName} ${address.lastName}, ${oneLine(address)}`}
                />
              ))}
              <ChoiceCard
                name="address"
                value={NEW_ADDRESS_ID}
                checked={isNew}
                onChange={() => chooseAddress(NEW_ADDRESS_ID)}
                icon={Plus}
                title={savedAddresses.length > 0 ? 'Use a different address' : 'Add a new address'}
                description="Deliver this order somewhere else."
              >
                <AddressForm
                  idPrefix="new-addr"
                  values={selection.newAddress}
                  errors={errors}
                  onChange={changeField}
                />
              </ChoiceCard>
            </div>
          </fieldset>

          <section className="panel" aria-labelledby="points-title">
            <h2 id="points-title" className="panel__title">
              Gift points
            </h2>
            <GiftPoints
              available={totals.availablePoints}
              applied={totals.pointsApplied}
              maxRedeemable={totals.maxPoints}
              onApply={(points) => setSelection((prev) => ({ ...prev, pointsToRedeem: points }))}
            />
          </section>
        </div>

        <aside className="summary" aria-labelledby="summary-title">
          <h2 id="summary-title" className="summary__title">
            Order summary
          </h2>
          <OrderLines
            lines={items.map(({ book, quantity }) => ({
              id: book.id,
              title: book.title,
              quantity,
              unitPrice: book.price,
            }))}
          />
          <CouponForm coupon={coupon} discount={totals.discount} onApply={applyCoupon} onRemove={removeCoupon} />
          <PriceRows
            itemCount={itemCount}
            subtotal={totals.subtotal}
            discount={totals.discount}
            couponCode={coupon?.code}
            pointsApplied={totals.pointsApplied}
            pointsDiscount={totals.pointsDiscount}
            tax={totals.tax}
            deliveryCharge={totals.deliveryCharge}
            total={totals.payable}
          />
          {(formError || hasErrors) && (
            <p className="form-alert" role="alert">
              <CircleAlert size={18} aria-hidden="true" />
              {formError || 'Please fix the highlighted fields to continue.'}
            </p>
          )}
          <Button size="lg" className="summary__checkout" onClick={handleContinue}>
            Continue to payment
            <ArrowRight size={18} aria-hidden="true" />
          </Button>
          <Button to="/cart" variant="ghost" className="summary__secondary">
            Back to cart
          </Button>
        </aside>
      </div>
    </div>
  )
}

function CheckoutPage() {
  const { user, isAuthenticated } = useAuth()
  const { items } = useCart()
  const location = useLocation()

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />

  if (items.length === 0) {
    return (
      <div className="container page">
        <h1 className="page__title">Checkout</h1>
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add a few books to your cart before checking out."
          action={<Button to="/catalogue">Browse books</Button>}
        />
      </div>
    )
  }

  return <CheckoutForm user={user} />
}

export default CheckoutPage
