import { Link } from 'react-router-dom'
import { BookOpen, Briefcase, Fingerprint, Rocket, Smile, UserRound } from 'lucide-react'

const ICONS = {
  fiction: BookOpen,
  mystery: Fingerprint,
  'science-fiction': Rocket,
  biography: UserRound,
  business: Briefcase,
  children: Smile,
}

/** Links to the catalogue pre-filtered to this category. */
function CategoryCard({ category, count }) {
  const Icon = ICONS[category.id] ?? BookOpen

  return (
    <Link to={`/catalogue?category=${category.id}`} className="category-card">
      <span className="category-card__icon">
        <Icon size={24} aria-hidden="true" />
      </span>
      <span className="category-card__name">{category.name}</span>
      <span className="category-card__count">
        {count} {count === 1 ? 'book' : 'books'}
      </span>
    </Link>
  )
}

export default CategoryCard
