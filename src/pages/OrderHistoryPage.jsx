import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { PackageOpen } from 'lucide-react'
import BookGrid from '../components/books/BookGrid.jsx'
import OrderCard from '../components/orders/OrderCard.jsx'
import Button from '../components/ui/Button.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import SectionHeading from '../components/ui/SectionHeading.jsx'
import { books } from '../data/books.js'
import { useAuth } from '../hooks/useAuth.js'
import { useCart } from '../hooks/useCart.js'
import { useNow } from '../hooks/useNow.js'
import { useToast } from '../hooks/useToast.js'
import { describeBuyAgain, planBuyAgain } from '../utils/buyAgain.js'
import { loadAllOrders } from '../utils/orderStore.js'
import { getFeaturedBooks } from '../utils/recommendations.js'

const SUGGESTED_BOOKS = getFeaturedBooks(books, 4)

function OrdersList({ user }) {
  const { items, addItem } = useCart()
  const { showToast } = useToast()
  const now = useNow()
  const [, setVersion] = useState(0) // bumped after a cancellation so orders are re-read from storage
  const [feedback, setFeedback] = useState({}) // orderId -> { tone, message }
  const orders = loadAllOrders(user.id)

  const handleBuyAgain = (order) => {
    const plan = planBuyAgain(order, items)
    for (const line of plan.toAdd) addItem(line.bookId, line.quantity)
    const result = describeBuyAgain(order.id, plan)
    setFeedback((prev) => ({ ...prev, [order.id]: result }))
    showToast({
      message: result.message,
      tone: result.tone,
      action: plan.toAdd.length > 0 ? { label: 'View cart', to: '/cart' } : undefined,
    })
  }

  return (
    <div className="container page">
      <header className="page__header">
        <p className="eyebrow">Your account</p>
        <h1 className="page__title">My orders</h1>
        {orders.length > 0 && (
          <p className="page__intro">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}, newest first.
          </p>
        )}
      </header>

      {orders.length === 0 ? (
        <>
          <EmptyState
            icon={PackageOpen}
            title="No orders yet"
            description="When you place an order, it will show up here so you can track it and buy your favourites again."
            action={<Button to="/catalogue">Browse books</Button>}
          />
          <section className="section" aria-labelledby="suggested-title">
            <SectionHeading id="suggested-title" title="Start with these" />
            <BookGrid books={SUGGESTED_BOOKS} />
          </section>
        </>
      ) : (
        <ul className="order-list">
          {orders.map((order) => (
            <li key={order.id}>
              <OrderCard
                order={order}
                nowMs={now}
                onBuyAgain={handleBuyAgain}
                onUpdated={() => setVersion((v) => v + 1)}
                feedback={feedback[order.id]}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function OrderHistoryPage() {
  const { user, isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <OrdersList user={user} />
}

export default OrderHistoryPage
