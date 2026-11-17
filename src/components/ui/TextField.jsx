import { CircleAlert } from 'lucide-react'

/**
 * Labelled text input with an optional hint and inline error.
 * Wires `aria-invalid` and `aria-describedby` so screen readers announce the error with the field.
 * `endAdornment` renders inside the input box on the right (for example a show/hide button).
 */
function TextField({ id, label, error, hint, inputRef, endAdornment, ...inputProps }) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      <div className="input-wrap">
        <input
          id={id}
          ref={inputRef}
          className={`field__control${endAdornment ? ' field__control--has-adornment' : ''}`}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          {...inputProps}
        />
        {endAdornment}
      </div>
      {hint && (
        <p id={hintId} className="field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field__error" role="alert">
          <CircleAlert size={16} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}

export default TextField
