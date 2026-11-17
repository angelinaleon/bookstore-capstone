import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import TextField from '../ui/TextField.jsx'

/** Password input with an accessible show/hide toggle. The value is never stored or logged here. */
function PasswordField({ id, ...fieldProps }) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye

  return (
    <TextField
      id={id}
      type={visible ? 'text' : 'password'}
      autoComplete="current-password"
      {...fieldProps}
      endAdornment={
        <button
          type="button"
          className="input-wrap__button"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-controls={id}
          onClick={() => setVisible((v) => !v)}
        >
          <Icon size={20} aria-hidden="true" />
        </button>
      }
    />
  )
}

export default PasswordField
