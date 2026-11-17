import { Link } from 'react-router-dom'
import { cx } from '../../utils/classNames.js'

/**
 * One button for the whole app. Pass `to` to render a router Link styled as a button
 * (navigation), otherwise a real <button> is rendered (actions).
 *
 * variant: 'primary' | 'secondary' | 'ghost' | 'light'   size: 'sm' | 'md' | 'lg'
 */
function Button({ to, variant = 'primary', size = 'md', className, children, ...rest }) {
  const classes = cx('btn', `btn--${variant}`, size !== 'md' && `btn--${size}`, className)
  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }
  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  )
}

export default Button
