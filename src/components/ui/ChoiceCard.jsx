import { cx } from '../../utils/classNames.js'

/**
 * A radio option presented as a card. Uses a real radio input, so arrow keys, focus and
 * screen-reader semantics come from the browser. `children` is an extra panel shown only
 * while the option is selected (for example a form), kept outside the <label> so typing in
 * it never toggles the radio.
 */
function ChoiceCard({ name, value, checked, onChange, title, description, icon: Icon, children }) {
  return (
    <div className={cx('choice', checked && 'choice--checked')}>
      <label className="choice__label">
        <input
          type="radio"
          className="choice__input"
          name={name}
          value={value}
          checked={checked}
          onChange={onChange}
        />
        {Icon && <Icon className="choice__icon" size={22} aria-hidden="true" />}
        <span className="choice__text">
          <span className="choice__title">{title}</span>
          {description && <span className="choice__description">{description}</span>}
        </span>
      </label>
      {checked && children && <div className="choice__panel">{children}</div>}
    </div>
  )
}

export default ChoiceCard
