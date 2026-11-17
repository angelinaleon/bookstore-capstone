import { Gift, RotateCcw, Truck } from 'lucide-react'

const BENEFITS = [
  { icon: Truck, title: 'Free delivery over $35', text: 'Fast, tracked shipping on every qualifying order.' },
  { icon: RotateCcw, title: '48-hour cancellations', text: 'Changed your mind? Cancel within 48 hours of ordering.' },
  { icon: Gift, title: 'Earn gift points', text: 'Collect points on each order and redeem them at checkout.' },
]

/** Small trust strip for the Home page. */
function BenefitsSection() {
  return (
    <section className="section container" aria-labelledby="benefits-title">
      <h2 id="benefits-title" className="sr-only">
        Why shop with Book Worm
      </h2>
      <ul className="benefits">
        {BENEFITS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="benefit">
            <span className="benefit__icon">
              <Icon size={22} aria-hidden="true" />
            </span>
            <div>
              <h3 className="benefit__title">{title}</h3>
              <p className="benefit__text">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default BenefitsSection
