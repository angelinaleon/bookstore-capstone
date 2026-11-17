import { Link, Navigate, useLocation } from 'react-router-dom'
import { BookOpen } from 'lucide-react'
import { books } from '../data/books.js'
import { useAuth } from '../hooks/useAuth.js'
import LoginForm from '../components/auth/LoginForm.jsx'
import { getFeaturedBooks } from '../utils/recommendations.js'
import { safeRedirectPath } from '../utils/redirect.js'

const SHOWCASE_COVERS = getFeaturedBooks(books, 3)

/**
 * Standalone login screen (no site Header/Footer, by design). Already-signed-in visitors
 * are redirected (to the page they were trying to reach, else Home), and so is anyone who just
 * logged in, because both cases flip `isAuthenticated` and this guard runs on the next render.
 */
function LoginPage() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  // Pages that require login send visitors here with `state.from`, so they return to where they were headed.
  if (isAuthenticated) return <Navigate to={safeRedirectPath(location.state?.from)} replace />

  return (
    <div className="auth-page">
      <header className="auth-page__bar">
        <Link to="/" className="brand brand--on-dark" aria-label="Book Worm home">
          <BookOpen size={24} aria-hidden="true" />
          Book Worm
        </Link>
      </header>

      <main id="main-content" className="auth-page__main">
        <section className="auth-showcase" aria-hidden="true">
          <p className="eyebrow eyebrow--light">Welcome back</p>
          <p className="auth-showcase__title">Pick up where your last chapter ended.</p>
          <div className="auth-showcase__covers">
            {SHOWCASE_COVERS.map((book, i) => (
              <img
                key={book.id}
                className={`auth-showcase__cover auth-showcase__cover--${i + 1}`}
                src={book.coverImage}
                alt=""
                width="300"
                height="450"
              />
            ))}
          </div>
        </section>

        <section className="auth-card" aria-labelledby="login-title">
          <p className="eyebrow">Book Worm</p>
          <h1 id="login-title" className="auth-card__title">
            Log in to your account
          </h1>
          <p className="auth-card__intro">Track orders, reorder favourites and check out faster.</p>
          <LoginForm />
        </section>
      </main>

      <p className="auth-page__legal">&copy; Book Worm. Demo project, not a real store.</p>
    </div>
  )
}

export default LoginPage
