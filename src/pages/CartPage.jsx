import { ArrowLeft, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import CartItem from '../components/cart/CartItem.jsx'
import OrderSummary from '../components/cart/OrderSummary.jsx'
import BookSection from '../components/books/BookSection.jsx'
import Button from '../components/ui/Button.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useCart } from '../hooks/useCart.js'
import { useRecommendations } from '../hooks/useRecommendations.js'
import { useToast } from '../hooks/useToast.js'

function CartPage() {
  const { user } = useAuth()
  const {
    items,
    itemCount,
    coupon,
    subtotal,
    discount,
    tax,
    deliveryCharge,
    total,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart()
  const { recommendations } = useRecommendations({ mode: 'cart' })
  const { showToast } = useToast()

  const handleRemove = (book) => {
    removeItem(book.id)
    showToast({ message: `“${book.title}” removed from your cart.`, tone: 'info' })
  }

  if (items.length === 0) {
    return (
      <div className="container page">
        <h1 className="page__title">Your cart</h1>
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Looks like you haven’t added any books yet. Find your next read in the catalogue."
          action={<Button to="/catalogue">Browse books</Button>}
        />
      </div>
    )
  }

  return (
    <div className="container page">
      <header className="page__header cart-header">
        <div>
          <p className="eyebrow">Shopping cart</p>
          <h1 className="page__title">Your cart</h1>
        </div>
        <Link to="/catalogue" className="text-link">
          <ArrowLeft size={16} aria-hidden="true" />
          Continue shopping
        </Link>
      </header>

      <div className="cart-layout">
        <section aria-labelledby="cart-items-title">
          <h2 id="cart-items-title" className="sr-only">
            Items in your cart ({itemCount})
          </h2>
          <ul className="cart-list">
            {items.map((item) => (
              <CartItem
                key={item.bookId}
                item={item}
                onQuantityChange={updateQuantity}
                onRemove={handleRemove}
              />
            ))}
          </ul>
        </section>

        <OrderSummary
          itemCount={itemCount}
          totals={{ subtotal, discount, tax, deliveryCharge, total }}
          coupon={coupon}
          onApplyCoupon={applyCoupon}
          onRemoveCoupon={removeCoupon}
        />
      </div>

      {user && recommendations.length > 0 && (
        <BookSection
          id="cart-recommendations-title"
          eyebrow="Pair with your cart"
          title="Recommended for your cart"
          description="Books related to the items currently in your cart."
          books={recommendations}
          className="cart-recommendations"
        />
      )}
    </div>
  )
}

export default CartPage
