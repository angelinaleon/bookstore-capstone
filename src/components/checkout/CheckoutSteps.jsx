import { Check } from 'lucide-react'
import { cx } from '../../utils/classNames.js'

const STEPS = ['Cart', 'Checkout', 'Payment', 'Confirmation']

/** Progress indicator. `current` is the index of the active step (0 = Cart ... 3 = Confirmation). */
function CheckoutSteps({ current }) {
  return (
    <nav aria-label="Checkout progress">
      <ol className="steps">
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={cx('steps__item', index < current && 'steps__item--done', index === current && 'steps__item--current')}
            aria-current={index === current ? 'step' : undefined}
          >
            <span className="steps__marker" aria-hidden="true">
              {index < current ? <Check size={14} /> : index + 1}
            </span>
            <span className="steps__label">
              {label}
              {index < current && <span className="sr-only"> (completed)</span>}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default CheckoutSteps
