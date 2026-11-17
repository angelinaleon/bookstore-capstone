import { Link } from 'react-router-dom'
import { BookOpen } from 'lucide-react'

const YEAR = new Date().getFullYear()

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div>
          <p className="brand brand--footer">
            <BookOpen size={20} aria-hidden="true" />
            Book Worm
          </p>
          <p className="site-footer__tagline">Good books, thoughtfully delivered.</p>
        </div>
        <nav aria-label="Footer" className="site-footer__nav">
          <Link to="/catalogue">Catalogue</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/orders">My Orders</Link>
        </nav>
      </div>
      <p className="container site-footer__legal">
        &copy; {YEAR} Book Worm. Demo project, not a real store.
      </p>
    </footer>
  )
}

export default Footer
