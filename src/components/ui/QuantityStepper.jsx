import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'

/**
 * Quantity control: decrement, numeric input, increment.
 *
 * - Never goes below `min` (default 1) or above `max`; the buttons disable at the limits.
 * - Typing is held in a local draft and committed on blur or Enter, so the field can be
 *   cleared while editing. Invalid or empty drafts revert to the current quantity;
 *   values above `max` are clamped. Escape discards the draft.
 * - `disabled` locks the whole control (for example when a book is out of stock).
 * - `describedBy` should point at the element explaining availability (for example "max reached").
 */
function QuantityStepper({ id, itemName, value, min = 1, max, onChange, describedBy, disabled = false }) {
  const [draft, setDraft] = useState(null)
  const atMin = disabled || value <= min
  const atMax = disabled || value >= max

  const commit = () => {
    if (draft === null) return
    const typed = parseInt(draft, 10)
    setDraft(null)
    if (!Number.isFinite(typed) || typed < min) return
    const next = Math.min(typed, max)
    if (next !== value) onChange(next)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
    } else if (event.key === 'Escape') {
      setDraft(null)
    }
  }

  return (
    <div className="stepper" role="group" aria-label={`Quantity for ${itemName}`}>
      <button
        type="button"
        className="stepper__btn"
        aria-label={`Decrease quantity of ${itemName}`}
        disabled={atMin}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={16} aria-hidden="true" />
      </button>
      <input
        id={id}
        className="stepper__input"
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        aria-label={`Quantity of ${itemName}`}
        aria-describedby={describedBy}
        disabled={disabled}
        value={draft ?? String(value)}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
        onFocus={(e) => e.target.select()}
        onBlur={commit}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        className="stepper__btn"
        aria-label={`Increase quantity of ${itemName}`}
        disabled={atMax}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  )
}

export default QuantityStepper
