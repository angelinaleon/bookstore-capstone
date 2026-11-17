import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

/** A section title with optional eyebrow, description and "view all" link. `level` sets the heading tag (default h2). */
function SectionHeading({ id, title, eyebrow, description, action, level = 2 }) {
  const Heading = `h${level}`
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <Heading id={id} className="section-heading__title">
          {title}
        </Heading>
        {description && <p className="section-heading__description">{description}</p>}
      </div>
      {action && (
        <Link to={action.to} className="text-link">
          {action.label} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}

export default SectionHeading
