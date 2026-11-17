import LoadingSpinner from '../ui/LoadingSpinner.jsx'

/** Placeholder grid shown while the catalogue "loads". Skeleton cards are decorative; the spinner announces it. */
function BookGridSkeleton({ count = 10, label = 'Loading books' }) {
  return (
    <div aria-busy="true">
      <LoadingSpinner label={label} />
      <ul className="book-grid" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <li key={i}>
            <div className="skeleton-card">
              <div className="skeleton skeleton-card__cover" />
              <div className="skeleton skeleton-card__line" />
              <div className="skeleton skeleton-card__line skeleton-card__line--short" />
              <div className="skeleton skeleton-card__button" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default BookGridSkeleton
