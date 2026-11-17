import { Link } from 'react-router-dom'
import { Truck } from 'lucide-react'
import { getCategoryById } from '../../data/categories.js'
import { formatCurrency } from '../../utils/currency.js'
import { formatShortDate } from '../../utils/date.js'
import RatingStars from '../ui/RatingStars.jsx'
import AddToCartButton from './AddToCartButton.jsx'

const LOW_STOCK_THRESHOLD = 5

/**
 * One book. The whole card is clickable through a stretched title link (a single tab stop
 * that goes to /books/:id); the Add to Cart button sits above it.
 */
function BookCard({ book }) {
  const category = getCategoryById(book.category)
  const outOfStock = book.stock < 1
  const lowStock = !outOfStock && book.stock <= LOW_STOCK_THRESHOLD

  return (
    <article className={`book-card${outOfStock ? ' book-card--unavailable' : ''}`}>
      <div className="book-card__media">
        <img
          className="book-card__cover"
          src={book.coverImage}
          alt=""
          width="300"
          height="450"
          loading="lazy"
        />
        {outOfStock && <span className="badge badge--dark">Out of stock</span>}
        {lowStock && <span className="badge badge--warn">Only {book.stock} left</span>}
      </div>

      <div className="book-card__body">
        {category && <p className="book-card__category">{category.name}</p>}
        <h3 className="book-card__title">
          <Link to={`/books/${book.id}`}>{book.title}</Link>
        </h3>
        <p className="book-card__author">by {book.author}</p>
        <RatingStars rating={book.rating} reviewCount={book.reviewCount} />
        <p className="book-card__price">{formatCurrency(book.price)}</p>
        {!outOfStock && (
          <p className="book-card__delivery">
            <Truck size={14} aria-hidden="true" />
            Delivery by {formatShortDate(book.deliveryDate)}
          </p>
        )}
        <AddToCartButton book={book} className="book-card__button" />
      </div>
    </article>
  )
}

export default BookCard
