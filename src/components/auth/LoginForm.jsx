import { useRef, useState } from 'react'
import { CircleAlert, LogIn } from 'lucide-react'
import { mockUser } from '../../data/users.js'
import { useAuth } from '../../hooks/useAuth.js'
import { validateLogin } from '../../utils/loginValidation.js'
import Button from '../ui/Button.jsx'
import TextField from '../ui/TextField.jsx'
import PasswordField from './PasswordField.jsx'

/**
 * Login form. Validation happens on submit; each message is tied to its field and the first
 * invalid field receives focus. On success AuthContext updates `isAuthenticated`, and
 * LoginPage redirects Home, so this component does not navigate itself.
 */
function LoginForm() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  const handleSubmit = (event) => {
    event.preventDefault()
    setFormError('')

    const found = validateLogin({ email, password })
    setErrors(found)
    if (found.email) return emailRef.current?.focus()
    if (found.password) return passwordRef.current?.focus()

    const result = login(email, password)
    if (!result.ok) setFormError(result.error)
  }

  const handleEmailChange = (e) => {
    setEmail(e.target.value)
    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
  }

  const handlePasswordChange = (e) => {
    setPassword(e.target.value)
    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }))
  }

  // Fills the email only. No password is ever filled in, stored or shown.
  const useDemoEmail = () => {
    setEmail(mockUser.email)
    setErrors((prev) => ({ ...prev, email: undefined }))
    passwordRef.current?.focus()
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="auth-form__alert" role="alert">
          <CircleAlert size={18} aria-hidden="true" />
          {formError}
        </p>
      )}

      <TextField
        id="login-email"
        label="Email"
        type="email"
        inputRef={emailRef}
        value={email}
        onChange={handleEmailChange}
        error={errors.email}
        autoComplete="email"
        placeholder="demo@example.com"
        required
      />

      <PasswordField
        id="login-password"
        label="Password"
        inputRef={passwordRef}
        value={password}
        onChange={handlePasswordChange}
        error={errors.password}
        required
      />

      <Button type="submit" size="lg" className="auth-form__submit">
        <LogIn size={18} aria-hidden="true" />
        Log in
      </Button>

    </form>
  )
}

export default LoginForm
