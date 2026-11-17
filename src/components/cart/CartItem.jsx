import { Link } from 'react-router-dom'
import { Trash2, Truck } from 'lucide-react'
import { formatCurrency } from '../../utils/currency.js'
import { formatShortDate } from '../../utils/date.js'
import Button from '../ui/Button.jsx'
import QuantityStepper from '../ui/QuantityStepper.jsx'

const LOW_STOCK_THRESHOLD = 5

/** Availability copy and tone for a line. Reaching the stock maximum is called out explicitly. */
function getAvailability(quantity, stock) {
  if (quantity >= stock) {
    return {
      tone: 'warn',
      text:
        stock === 1
          ? 'Maximum reached: only 1 copy in stock.'
          : `Maximum reached: all ${stock} copies in stock are in your cart.`,
    }
  }
  if (stock <= LOW_STOCK_THRESHOLD) return { tone: 'warn', text: `Only ${stock} left in stock.` }
  return { tone: 'ok', text: 'In stock' }
}

/** One cart line. Purely presentational; the page supplies the handlers. */
function CartItem({ item, onQuantityChange, onRemove }) {
  const { book, quantity } = item
  const availabilityId = `cart-availability-${book.id}`
  const availability = getAvailability(quantity, book.stock)

  return (
    <li className="cart-item">
      {/* Decorative duplicate of the title link, so it is skipped by keyboard and screen readers. */}
      <Link to={`/books/${book.id}`} className="cart-item__cover-link" tabIndex={-1} aria-hidden="true">
        <img
          className="cart-item__cover"
          src={book.coverImage}
          alt=""
          width="300"
          height="450"
          loading="lazy"
        />
      </Link>

      <div className="cart-item__details">
        <h3 className="cart-item__title">
          <Link to={`/books/${book.id}`}>{book.title}</Link>
        </h3>
        <p className="cart-item__author">by {book.author}</p>
        <p className="cart-item__unit-price">{formatCurrency(book.price)} each</p>
        <p
          id={availabilityId}
          className={`cart-item__availability cart-item__availability--${availability.tone}`}
          aria-live="polite"
        >
          {availability.text}
        </p>
        <p className="cart-item__delivery">
          <Truck size={14} aria-hidden="true" />
          Delivery by {formatShortDate(book.deliveryDate)}
        </p>
      </div>

      <div className="cart-item__controls">
        <QuantityStepper
          id={`cart-qty-${book.id}`}
          itemName={book.title}
          value={quantity}
          max={book.stock}
          describedBy={availabilityId}
          onChange={(next) => onQuantityChange(book.id, next)}
        />
        <p className="cart-item__total">
          <span className="sr-only">Line total: </span>
          {formatCurrency(book.price * quantity)}
        </p>
        <Button
          variant="ghost"
          size="sm"
          className="cart-item__remove"
          aria-label={`Remove ${book.title} from cart`}
          onClick={() => onRemove(book)}
        >
          <Trash2 size={16} aria-hidden="true" />
          Remove
        </Button>
      </div>
    </li>
  )
}

export default CartItem
