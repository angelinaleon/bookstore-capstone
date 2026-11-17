import { CircleAlert } from 'lucide-react'

/** Labelled <select> with an inline error, wired like TextField. Pass <option>s as children. */
function SelectField({ id, label, error, inputRef, children, ...selectProps }) {
  const errorId = error ? `${id}-error` : undefined
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      <select
        id={id}
        ref={inputRef}
        className="field__control"
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={errorId}
        {...selectProps}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} className="field__error" role="alert">
          <CircleAlert size={16} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}

export default SelectField
