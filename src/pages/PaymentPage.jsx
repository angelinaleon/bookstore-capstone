import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Banknote, CircleAlert, CreditCard, Lock, ShieldCheck, Smartphone } from 'lucide-react'
import AddressBlock from '../components/checkout/AddressBlock.jsx'
import CardForm from '../components/checkout/CardForm.jsx'
import CheckoutSteps from '../components/checkout/CheckoutSteps.jsx'
import OrderLines from '../components/checkout/OrderLines.jsx'
import PriceRows from '../components/checkout/PriceRows.jsx'
import Button from '../components/ui/Button.jsx'
import ChoiceCard from '../components/ui/ChoiceCard.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'
import { useAccount } from '../hooks/useAccount.js'
import { useAuth } from '../hooks/useAuth.js'
import { useCart } from '../hooks/useCart.js'
import { useCheckoutTotals } from '../hooks/useCheckoutTotals.js'
import { useFocusOnMount } from '../hooks/useFocusOnMount.js'
import { clearCheckout, loadCheckout, resolveAddress } from '../utils/checkoutStore.js'
import { formatCurrency } from '../utils/currency.js'
import { createOrder, rememberLastOrder, saveOrder } from '../utils/orderStore.js'
import { simulatePayment } from '../utils/paymentSimulation.js'
import { cardLast4, validateCard } from '../utils/paymentValidation.js'

const EMPTY_CARD = { name: '', number: '', expiry: '', cvv: '' }
const CARD_FIELD_ORDER = ['name', 'number', 'expiry', 'cvv']

const METHODS = [
  { value: 'card', title: 'Credit / debit card', description: 'Visa, Mastercard, Amex', icon: CreditCard },
  { value: 'wallet', title: 'UPI / Wallet', description: 'Simulated UPI or wallet payment', icon: Smartphone },
  { value: 'cod', title: 'Cash on Delivery', description: 'Pay in cash when your order arrives', icon: Banknote },
  { value: 'paypal', title: 'PayPal', description: 'Simulated PayPal checkout', icon: ShieldCheck },
]

/** Step 3: choose a payment method and place the order. Payment is simulated; nothing leaves the browser. */
function PaymentForm({ user, address, selection }) {
  const navigate = useNavigate()
  const { items, itemCount, coupon, clearCart } = useCart()
  const totals = useCheckoutTotals(selection.pointsToRedeem)
  const [method, setMethod] = useState('card')
  const [card, setCard] = useState(EMPTY_CARD)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // 'idle' | 'processing'
  const [failure, setFailure] = useState('')
  const headingRef = useFocusOnMount()
  const alertRef = useRef(null)
  const unmounted = useRef(false)

  useEffect(() => {
    unmounted.current = false
    return () => {
      unmounted.current = true
    }
  }, [])

  // The failure alert only exists once `failure` is set, so focus it after that render.
  useEffect(() => {
    if (failure) alertRef.current?.focus()
  }, [failure])

  const coveredByPoints = totals.payable === 0
  const isCard = method === 'card'
  const isCod = method === 'cod'
  const processing = status === 'processing'

  const changeCard = (name, value) => {
    setCard((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
    if (failure) setFailure('')
  }

  const chooseMethod = (value) => {
    setMethod(value)
    setErrors({})
    setFailure('')
  }

  const handlePay = async () => {
    if (processing) return
    setFailure('')

    if (!coveredByPoints && isCard) {
      const found = validateCard(card, Date.now())
      setErrors(found)
      const first = CARD_FIELD_ORDER.find((field) => found[field])
      if (first) {
        document.getElementById(`card-${first}`)?.focus()
        return
      }
    }

    // Cash on Delivery has nothing to authorise now, so it skips the simulated gateway entirely.
    const needsGateway = !coveredByPoints && !isCod
    setStatus('processing')
    const result = needsGateway ? await simulatePayment({ method, cardNumber: card.number }) : { ok: true }
    if (unmounted.current) return // the user left the page; do not place an order behind their back

    if (!result.ok) {
      setStatus('idle')
      setFailure(result.error)
      return
    }

    const order = createOrder({
      userId: user.id,
      items,
      address,
      totals,
      couponCode: coupon?.code,
      pointsRedeemed: totals.pointsApplied,
      paymentMethod: coveredByPoints ? 'points' : method,
      paymentLast4: !coveredByPoints && isCard ? cardLast4(card.number) : undefined,
      placedAt: new Date().toISOString(),
    })
    if (!saveOrder(order)) {
      setStatus('idle')
      setFailure('We couldn’t save your order. Check that your browser allows site storage, then try again. You have not been charged.')
      return
    }
    rememberLastOrder(user.id, order.id)
    clearCheckout()
    setCard(EMPTY_CARD)
    navigate('/confirmation', { replace: true, state: { orderId: order.id } })
    clearCart() // batched with navigate, so this page unmounts instead of redirecting to /cart
  }

  return (
    <div className="container page">
      <CheckoutSteps current={2} />
      <header className="page__header checkout-header">
        <p className="eyebrow">Secure checkout</p>
        <h1 className="page__title" ref={headingRef} tabIndex={-1}>
          Payment
        </h1>
        <p className="page__intro">
          Demo store: payment is simulated. No real payment is taken and card details never leave this page.
        </p>
      </header>

      <div className="cart-layout">
        <div className="checkout-main">
          <section className="panel" aria-labelledby="ship-title">
            <div className="panel__head">
              <h2 id="ship-title" className="panel__title">
                Delivering to
              </h2>
              <Button to="/checkout" variant="ghost" size="sm" className="panel__change">
                Change
              </Button>
            </div>
            <AddressBlock address={address} />
          </section>

          <fieldset className="panel" disabled={processing}>
            <legend className="panel__title">Payment method</legend>
            {coveredByPoints ? (
              <p className="points__applied">
                Your gift points cover the full amount, so there is nothing to pay. Place your order to finish.
              </p>
            ) : (
              <div className="choice-list">
                {METHODS.map((m) => (
                  <ChoiceCard
                    key={m.value}
                    name="payment-method"
                    value={m.value}
                    checked={method === m.value}
                    onChange={() => chooseMethod(m.value)}
                    icon={m.icon}
                    title={m.title}
                    description={m.description}
                  >
                    {isCard && (
                      <CardForm idPrefix="card" values={card} errors={errors} onChange={changeCard} />
                    )}
                    {method === 'paypal' && (
                      <p className="choice__note">
                        You will not leave this site. Placing the order simulates a successful PayPal payment.
                      </p>
                    )}
                    {method === 'wallet' && (
                      <p className="choice__note">
                        Placing the order simulates paying {formatCurrency(totals.payable)} by UPI or from your wallet.
                        No UPI ID or wallet details are collected.
                      </p>
                    )}
                    {isCod && (
                      <p className="choice__note">
                        No card or wallet details needed. Pay {formatCurrency(totals.payable)} in cash to the courier.
                        Nothing is charged now.
                      </p>
                    )}
                  </ChoiceCard>
                ))}
              </div>
            )}
          </fieldset>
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
          <p className="summary__due">
            <span>{isCod && !coveredByPoints ? 'Due on delivery' : 'Amount to pay'}</span>
            <strong>{formatCurrency(totals.payable)}</strong>
          </p>

          {failure && (
            <p className="form-alert" role="alert" tabIndex={-1} ref={alertRef}>
              <CircleAlert size={18} aria-hidden="true" />
              {failure}
            </p>
          )}
          {Object.values(errors).some(Boolean) && (
            <p className="form-alert" role="alert">
              <CircleAlert size={18} aria-hidden="true" />
              Please fix the highlighted card details to continue.
            </p>
          )}

          <Button size="lg" className="summary__checkout" onClick={handlePay} disabled={processing} aria-busy={processing}>
            <Lock size={18} aria-hidden="true" />
            {processing
              ? 'Processing…'
              : coveredByPoints
                ? 'Place order'
                : isCod
                  ? 'Place order (pay on delivery)'
                  : `Pay ${formatCurrency(totals.payable)}`}
          </Button>
          {processing && <LoadingSpinner label="Processing your payment" />}
          <Button to="/checkout" variant="ghost" className="summary__secondary">
            Back to checkout
          </Button>
        </aside>
      </div>
    </div>
  )
}

function PaymentPage() {
  const { user, isAuthenticated } = useAuth()
  const { items } = useCart()
  const { savedAddresses } = useAccount()
  const location = useLocation()

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (items.length === 0) return <Navigate to="/cart" replace />

  const selection = loadCheckout(user.id)
  const address = resolveAddress(savedAddresses, selection)
  if (!address) return <Navigate to="/checkout" replace />

  return <PaymentForm user={user} address={address} selection={selection} />
}

export default PaymentPage
