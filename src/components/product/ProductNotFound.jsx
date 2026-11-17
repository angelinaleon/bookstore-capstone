import { BookX } from 'lucide-react'
import Button from '../ui/Button.jsx'
import { useFocusOnMount } from '../../hooks/useFocusOnMount.js'

/** Shown by /books/:id when no book matches the id. Focus moves to the heading so the change is announced. */
function ProductNotFound() {
  const headingRef = useFocusOnMount()

  return (
    <div className="container page">
      <div className="empty-state" role="alert">
        <BookX className="empty-state__icon" size={40} aria-hidden="true" />
        <h1 ref={headingRef} tabIndex={-1} className="empty-state__title">
          Book not found
        </h1>
        <p className="empty-state__description">
          We couldn’t find the book you’re looking for. It may have been removed, or the link may be
          incorrect.
        </p>
        <Button to="/catalogue">Back to catalogue</Button>
      </div>
    </div>
  )
}

export default ProductNotFound
