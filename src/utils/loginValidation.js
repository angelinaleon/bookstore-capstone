/**
 * Client-side validation for the login form. Pure, so it is easy to test.
 * Returns an object with an error message for each invalid field (empty object = valid).
 * Whitespace-only values count as empty.
 */
export function validateLogin({ email, password }) {
  const errors = {}
  if (typeof email !== 'string' || email.trim() === '') {
    errors.email = 'Enter your email address.'
  }
  if (typeof password !== 'string' || password.trim() === '') {
    errors.password = 'Enter your password.'
  }
  return errors
}
