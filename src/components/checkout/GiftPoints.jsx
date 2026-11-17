import { useState } from 'react'
import { Gift } from 'lucide-react'
import { formatCurrency } from '../../utils/currency.js'
import { formatPoints, POINTS_PER_DOLLAR, pointsToCents } from '../../utils/points.js'
import Button from '../ui/Button.jsx'
import TextField from '../ui/TextField.jsx'

/**
 * Gift-point redemption. 100 points = $1.00. A request above the user's balance or above the
 * amount still payable is refused with an explanation (it is never silently changed).
 * `maxRedeemable` already accounts for both limits.
 */
function GiftPoints({ available, applied, maxRedeemable, onApply }) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    setNotice('')
    const trimmed = draft.trim()
    if (!/^\d+$/.test(trimmed)) {
      setError('Enter a whole number of points.')
      return
    }
    const requested = Number(trimmed)
    if (requested > available) {
      setError(`You only have ${formatPoints(available)} available.`)
      return
    }
    if (requested > maxRedeemable) {
      setError(`This order can use at most ${formatPoints(maxRedeemable)} (${formatCurrency(pointsToCents(maxRedeemable))}).`)
      return
    }
    setError('')
    setDraft('')
    onApply(requested)
    setNotice(requested === 0 ? 'Gift points removed.' : `${formatPoints(requested)} applied. You save ${formatCurrency(pointsToCents(requested))}.`)
  }

  const useMax = () => {
    setError('')
    setDraft('')
    onApply(maxRedeemable)
    setNotice(
      maxRedeemable === 0
        ? 'No points can be used on this order.'
        : `${formatPoints(maxRedeemable)} applied. You save ${formatCurrency(pointsToCents(maxRedeemable))}.`,
    )
  }

  const remove = () => {
    setError('')
    onApply(0)
    setNotice('Gift points removed.')
  }

  return (
    <div className="points">
      <p className="points__balance">
        <Gift size={18} aria-hidden="true" />
        <span>
          You have <strong>{formatPoints(available)}</strong> worth {formatCurrency(pointsToCents(available))}.
        </span>
      </p>
      <p className="field__hint">{POINTS_PER_DOLLAR} points = $1.00. Points are applied after tax and delivery.</p>

      {available === 0 ? (
        <p className="points__empty">You have no gift points to redeem yet.</p>
      ) : (
        <form className="points__form" onSubmit={handleSubmit} noValidate>
          <TextField
            id="points-input"
            label="Points to redeem"
            inputMode="numeric"
            autoComplete="off"
            maxLength={7}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value.replace(/[^\d]/g, ''))
              if (error) setError('')
            }}
            error={error}
            hint={error ? undefined : `Up to ${formatPoints(maxRedeemable)} on this order.`}
          />
          <Button type="submit" variant="secondary" className="points__apply">
            Apply
          </Button>
        </form>
      )}

      {available > 0 && (
        <div className="points__actions">
          <button type="button" className="text-link" onClick={useMax} disabled={maxRedeemable === 0}>
            Use maximum ({formatPoints(maxRedeemable)})
          </button>
          {applied > 0 && (
            <button type="button" className="text-link points__remove" onClick={remove}>
              Remove points
            </button>
          )}
        </div>
      )}

      {applied > 0 && (
        <p className="points__applied">
          Applied: <strong>{formatPoints(applied)}</strong> (−{formatCurrency(pointsToCents(applied))})
        </p>
      )}
      <p className="coupon__status" role="status">
        {notice}
      </p>
    </div>
  )
}

export default GiftPoints
