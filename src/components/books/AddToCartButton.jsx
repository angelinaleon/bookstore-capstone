import { useCart } from '../../hooks/useCart.js'
import { useToast } from '../../hooks/useToast.js'
import Button from '../ui/Button.jsx'
import { ShoppingCart } from 'lucide-react'

/**
 * The single place that adds a book to the cart. Uses CartContext (which clamps to stock)
 * and shows a toast. Out-of-stock books, and books already at their stock limit in the
 * cart, render a disabled button with an explanatory label instead.
 */
function AddToCartButton({ book, size = 'sm', className }) {
  const { items, addItem } = useCart()
  const { showToast } = useToast()

  const inCart = items.find((item) => item.bookId === book.id)?.quantity ?? 0

  if (book.stock < 1) {
    return (
      <Button variant="secondary" size={size} className={className} disabled>
        Out of stock
      </Button>
    )
  }

  if (inCart >= book.stock) {
    return (
      <Button variant="secondary" size={size} className={className} disabled>
        Max in cart ({inCart})
      </Button>
    )
  }

  const handleAdd = () => {
    addItem(book.id)
    showToast({
      message: `“${book.title}” added to your cart.`,
      action: { label: 'View cart', to: '/cart' },
    })
  }

  return (
    <Button
      size={size}
      className={className}
      onClick={handleAdd}
      aria-label={
        inCart > 0
          ? `Add another copy to cart: ${book.title} (${inCart} already in cart)`
          : `Add to cart: ${book.title}`
      }
    >
      <ShoppingCart size={16} aria-hidden="true" />
      {inCart > 0 ? 'Add another' : 'Add to cart'}
    </Button>
  )
}

export default AddToCartButton
