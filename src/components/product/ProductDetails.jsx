import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ChevronRight, Truck } from 'lucide-react'
import { books } from '../../data/books.js'
import { getCategoryById } from '../../data/categories.js'
import { useCart } from '../../hooks/useCart.js'
import { useFocusOnMount } from '../../hooks/useFocusOnMount.js'
import { formatCurrency } from '../../utils/currency.js'
import { formatShortDate } from '../../utils/date.js'
import { getRelatedBooks } from '../../utils/recommendations.js'
import AddToCartButton from '../books/AddToCartButton.jsx'
import BookGrid from '../books/BookGrid.jsx'
import QuantityStepper from '../ui/QuantityStepper.jsx'
import RatingStars from '../ui/RatingStars.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'

const LOW_STOCK_THRESHOLD = 5

/** Availability copy and tone. `remaining` is stock minus what is already in the cart. */
function getAvailability(stock, remaining) {
  if (stock < 1) return { tone: 'out', text: 'Out of stock' }
  if (remaining < 1) {
    return {
      tone: 'warn',
      text:
        stock === 1
          ? 'Maximum reached: the only copy in stock is in your cart.'
          : `Maximum reached: all ${stock} copies in stock are in your cart.`,
    }
  }
  if (stock <= LOW_STOCK_THRESHOLD) return { tone: 'warn', text: `Only ${stock} left in stock.` }
  return { tone: 'ok', text: 'In stock' }
}

/**
 * Full details for one book. Render with `key={book.id}` so the chosen quantity resets when
 * navigating between books (for example from the related-books grid).
 */
function ProductDetails({ book }) {
  const headingRef = useFocusOnMount()
  const { items } = useCart()
  const [requested, setRequested] = useState(1)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const category = getCategoryById(book.category)
  const related = getRelatedBooks(book, books)

  const outOfStock = book.stock < 1
  const inCart = items.find((item) => item.bookId === book.id)?.quantity ?? 0
  // How many more copies can still be added without exceeding stock.
  const remaining = Math.max(0, book.stock - inCart)
  const canAdd = remaining > 0
  const quantity = Math.max(1, Math.min(requested, remaining))
  const availability = getAvailability(book.stock, remaining)

  const showLimitHint = canAdd && (inCart > 0 || book.stock <= LOW_STOCK_THRESHOLD)
  const limitHint = `${inCart > 0 ? `${inCart} already in your cart. ` : ''}You can add up to ${remaining} more.`

  return (
    <div className="container page product">
      <div className="product__topbar">
        <nav aria-label="Breadcrumb">
          <ol className="breadcrumb">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <ChevronRight size={14} aria-hidden="true" />
              <Link to="/catalogue">Catalogue</Link>
            </li>
            {category && (
              <li>
                <ChevronRight size={14} aria-hidden="true" />
                <Link to={`/catalogue?category=${category.id}`}>{category.name}</Link>
              </li>
            )}
            <li>
              <ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page">{book.title}</span>
            </li>
          </ol>
        </nav>
        <Link to="/catalogue" className="text-link">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to catalogue
        </Link>
      </div>

      <article className="product__layout" aria-labelledby="product-title">
        <div className={`product__media${outOfStock ? ' product__media--unavailable' : ''}`}>
          <img
            className="product__cover"
            src={book.coverImage}
            alt={`Cover of ${book.title}`}
            width="300"
            height="450"
          />
        </div>

        <div className="product__info">
          {category && <p className="eyebrow">{category.name}</p>}
          <h1 id="product-title" ref={headingRef} tabIndex={-1} className="product__title">
            {book.title}
          </h1>
          <p className="product__author">by {book.author}</p>
          <RatingStars rating={book.rating} reviewCount={book.reviewCount} />

          <p className="product__price">
            <span className="sr-only">Price: </span>
            {formatCurrency(book.price)}
          </p>

          <section className="product__buy" aria-label="Purchase options">
            <p className={`product__availability product__availability--${availability.tone}`}>
              {availability.text}
            </p>

            {outOfStock ? (
              <p className="product__delivery">
                <Truck size={16} aria-hidden="true" />
                No delivery date until this book is back in stock.
              </p>
            ) : (
              <p className="product__delivery">
                <Truck size={16} aria-hidden="true" />
                Delivery by <strong>{formatShortDate(book.deliveryDate)}</strong>
              </p>
            )}

            <div className="product__actions">
              <QuantityStepper
                id="product-quantity"
                itemName={book.title}
                value={quantity}
                max={remaining}
                disabled={!canAdd}
                describedBy={showLimitHint ? 'product-limit-hint' : undefined}
                onChange={setRequested}
              />
              <AddToCartButton
                book={book}
                quantity={quantity}
                size="lg"
                className="product__add"
                onAdded={() => setRequested(1)}
              />
            </div>
            {showLimitHint && (
              <p id="product-limit-hint" className="product__hint" aria-live="polite">
                {limitHint}
              </p>
            )}
          </section>

          <section className="product__section" aria-labelledby="product-description-title">
            <h2 id="product-description-title" className="product__section-title">
              About this book
            </h2>
            <p className="product__description">{book.description}</p>
            {book.tags.length > 0 && (
              <ul className="product__tags" aria-label="Tags">
                {book.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            )}
          </section>

          <section className="product__section" aria-labelledby="product-details-title">
            <h2 id="product-details-title" className="product__section-title">
              Details
            </h2>
            <dl className="product__facts">
              <div>
                <dt>Author</dt>
                <dd>{book.author}</dd>
              </div>
              <div>
                <dt>Publisher</dt>
                <dd>{book.brandOrPublisher}</dd>
              </div>
              {category && (
                <div>
                  <dt>Category</dt>
                  <dd>{category.name}</dd>
                </div>
              )}
              <div>
                <dt>Reviews</dt>
                <dd>
                  {book.rating.toFixed(1)} out of 5 ({book.reviewCount.toLocaleString('en-US')})
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </article>

      {related.length > 0 && (
        <section className="product__related" aria-labelledby="related-title">
          <SectionHeading
            id="related-title"
            eyebrow="Keep reading"
            title={category ? `More in ${category.name}` : 'Related books'}
          />
          <BookGrid books={related} />
        </section>
      )}
    </div>
  )
}

export default ProductDetails
