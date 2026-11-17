import { formatCardNumber, formatExpiry } from '../../utils/paymentValidation.js'
import TextField from '../ui/TextField.jsx'

/**
 * Card fields for the SIMULATED payment. Values live only in the parent's component state:
 * they are never written to storage, logged or sent anywhere, and are discarded after payment.
 */
function CardForm({ idPrefix, values, errors, onChange }) {
  const bind = (name, format = (v) => v) => ({
    id: `${idPrefix}-${name}`,
    value: values[name],
    error: errors[name],
    onChange: (event) => onChange(name, format(event.target.value)),
  })

  return (
    <div className="address-form">
      <div className="address-form__wide">
        <TextField label="Name on card" autoComplete="cc-name" maxLength={60} {...bind('name')} />
      </div>
      <div className="address-form__wide">
        <TextField
          label="Card number"
          inputMode="numeric"
          autoComplete="cc-number"
          maxLength={23}
          placeholder="4242 4242 4242 4242"
          // hint="Demo only: use 4242 4242 4242 4242. Ending 0002 simulates a declined card."
          {...bind('number', formatCardNumber)}
        />
      </div>
      <TextField
        label="Expiry (MM/YY)"
        inputMode="numeric"
        autoComplete="cc-exp"
        maxLength={5}
        placeholder="12/30"
        {...bind('expiry', formatExpiry)}
      />
      <TextField
        label="Security code (CVV)"
        inputMode="numeric"
        autoComplete="cc-csc"
        maxLength={4}
        type="password"
        {...bind('cvv', (v) => v.replace(/\D/g, '').slice(0, 4))}
      />
    </div>
  )
}

export default CardForm
