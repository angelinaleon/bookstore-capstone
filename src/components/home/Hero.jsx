import { ArrowRight } from 'lucide-react'
import Button from '../ui/Button.jsx'

/** Home hero. A decorative stack of three local covers sits beside the copy on wide screens and below it on small ones. */
function Hero({ covers }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="eyebrow eyebrow--light">Welcome to Book Worm</p>
          <h1 id="hero-title" className="hero__title">
            Your next favourite book is already on the shelf.
          </h1>
          <p className="hero__text">
            Hand-picked fiction, mysteries, sci-fi, biographies, business and children’s books,
            delivered to your door.
          </p>
          <div className="hero__actions">
            <Button to="/catalogue" variant="light" size="lg">
              Browse books <ArrowRight size={18} aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="hero__covers" aria-hidden="true">
          {covers.map((book, i) => (
            <img
              key={book.id}
              className={`hero__cover hero__cover--${i + 1}`}
              src={book.coverImage}
              alt=""
              width="300"
              height="450"
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default Hero
