import { Link, NavLink, useNavigate } from 'react-router-dom'
import { BookOpen, LogIn, LogOut, ShoppingCart } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { useCart } from '../../hooks/useCart.js'

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/catalogue', label: 'Catalogue' },
  { to: '/orders', label: 'My Orders' },
]

function Header() {
  const { user, logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="brand" aria-label="Book Worm home">
          <BookOpen size={24} aria-hidden="true" />
          Book Worm
        </Link>

        <nav className="site-nav" aria-label="Main">
          {NAV_LINKS.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className="site-nav__link">
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="site-header__actions">
          <Link
            to="/cart"
            className="icon-link"
            aria-label={`Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
          >
            <ShoppingCart size={22} aria-hidden="true" />
            {itemCount > 0 && (
              <span className="icon-link__badge" aria-hidden="true">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <>
              <p className="greeting">Hi, {user.name.split(' ')[0]}</p>
              <button type="button" className="header-btn" onClick={handleLogout}>
                <LogOut size={16} aria-hidden="true" />
                <span className="header-btn__text">Log out</span>
              </button>
            </>
          ) : (
            <Link to="/login" className="header-btn">
              <LogIn size={16} aria-hidden="true" />
              <span className="header-btn__text">Log in</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
