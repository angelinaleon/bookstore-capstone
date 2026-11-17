import { Star } from 'lucide-react'

/** Compact rating: a star, the score and the review count. Screen readers get one full sentence instead. */
function RatingStars({ rating, reviewCount }) {
  const spoken = `Rated ${rating.toFixed(1)} out of 5${
    reviewCount ? ` from ${reviewCount.toLocaleString('en-US')} reviews` : ''
  }`

  return (
    <p className="rating">
      <span className="sr-only">{spoken}</span>
      <span className="rating__visual" aria-hidden="true">
        <Star className="rating__star" size={15} fill="currentColor" />
        <strong>{rating.toFixed(1)}</strong>
        {reviewCount ? <span className="rating__count">({reviewCount.toLocaleString('en-US')})</span> : null}
      </span>
    </p>
  )
}

export default RatingStars
