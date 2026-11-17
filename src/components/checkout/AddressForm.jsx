import { COUNTRIES } from '../../utils/addressValidation.js'
import SelectField from '../ui/SelectField.jsx'
import TextField from '../ui/TextField.jsx'

/**
 * Delivery-address fields. Controlled by the parent, which owns validation. Every field has a
 * visible label and an inline error; ids are prefixed so focus can be sent to the first invalid one.
 */
function AddressForm({ idPrefix = 'addr', values, errors, onChange }) {
  const field = (name) => ({
    id: `${idPrefix}-${name}`,
    value: values[name],
    error: errors[name],
    onChange: (event) => onChange(name, event.target.value),
  })
  const isUS = values.country === 'US'

  return (
    <div className="address-form">
      <TextField label="First name" autoComplete="given-name" maxLength={50} {...field('firstName')} />
      <TextField label="Last name" autoComplete="family-name" maxLength={50} {...field('lastName')} />
      <TextField label="Email" type="email" autoComplete="email" maxLength={120} {...field('email')} />
      <TextField label="Phone" type="tel" autoComplete="tel" maxLength={25} {...field('phone')} />
      <div className="address-form__wide">
        <TextField label="Address line 1" autoComplete="address-line1" maxLength={100} {...field('line1')} />
      </div>
      <div className="address-form__wide">
        <TextField
          label="Address line 2 (optional)"
          autoComplete="address-line2"
          maxLength={100}
          {...field('line2')}
        />
      </div>
      <TextField label="City" autoComplete="address-level2" maxLength={60} {...field('city')} />
      <TextField
        label={isUS ? 'State' : 'State / region'}
        autoComplete="address-level1"
        maxLength={50}
        hint={isUS ? '2-letter code, like OR' : undefined}
        {...field('state')}
      />
      <TextField
        label={isUS ? 'ZIP code' : 'Postal code'}
        autoComplete="postal-code"
        maxLength={12}
        {...field('zip')}
      />
      <SelectField label="Country" autoComplete="country" {...field('country')}>
        {COUNTRIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </SelectField>
    </div>
  )
}

export default AddressForm
