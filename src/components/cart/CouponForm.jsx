import { useEffect, useRef, useState } from 'react'
import { CircleCheck, Tag } from 'lucide-react'
import { formatCurrency } from '../../utils/currency.js'
import Button from '../ui/Button.jsx'
import TextField from '../ui/TextField.jsx'

/**
 * Coupon entry for the cart. One coupon at a time.
 * - Applied: shows the coupon with a Remove button (the input is hidden).
 * - Not applied: shows the input and an Apply button.
 * A persistent status region announces results ("applied", "removed"), invalid codes
 * show an inline error on the field, and focus moves to whichever control replaces the
 * one that was just used.
 */
function CouponForm({ coupon, discount, onApply, onRemove }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('') // '' | 'applied' | 'removed'
  const inputRef = useRef(null)
  const appliedRef = useRef(null)

  useEffect(() => {
    if (notice === 'applied') appliedRef.current?.querySelector('button')?.focus()
    if (notice === 'removed') inputRef.current?.focus()
  }, [notice])

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = code.trim()
    if (!trimmed) {
      setError('Enter a coupon code.')
      inputRef.current?.focus()
      return
    }
    if (onApply(trimmed)) {
      setCode('')
      setError('')
      setNotice('applied')
    } else {
      setError(`“${trimmed}” isn’t a valid coupon code. Try BOOK10.`)
      inputRef.current?.focus()
    }
  }

  const handleRemove = () => {
    onRemove()
    setNotice('removed')
  }

  const status =
    notice === 'applied' && coupon
      ? `Coupon ${coupon.code} applied. You save ${formatCurrency(discount)}.`
      : notice === 'removed'
        ? 'Coupon removed.'
        : ''

  return (
    <div className="coupon">
      {coupon ? (
        <div className="coupon__applied" ref={appliedRef}>
          <Tag size={18} aria-hidden="true" />
          <div className="coupon__applied-text">
            <p className="coupon__code">{coupon.code}</p>
            <p className="coupon__description">{coupon.description}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRemove}
            aria-label={`Remove coupon ${coupon.code}`}
          >
            Remove
          </Button>
        </div>
      ) : (
        <form className="coupon__form" onSubmit={handleSubmit} noValidate>
          <TextField
            id="coupon-code"
            label="Coupon code"
            inputRef={inputRef}
            value={code}
            onChange={(e) => {
              setCode(e.target.value)
              if (error) setError('')
            }}
            error={error}
            hint={error ? undefined : 'Try BOOK10 for 10% off.'}
            autoComplete="off"
            autoCapitalize="characters"
            maxLength={20}
            placeholder="BOOK10"
          />
          <Button type="submit" variant="secondary" className="coupon__apply">
            Apply
          </Button>
        </form>
      )}

      <p className="coupon__status" role="status">
        {status && <CircleCheck size={16} aria-hidden="true" />}
        {status}
      </p>
    </div>
  )
}

export default CouponForm
