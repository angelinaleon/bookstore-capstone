import { useMemo } from 'react'
import { books } from '../data/books.js'
import { categories } from '../data/categories.js'
import { orders } from '../data/orders.js'
import { useAuth } from '../hooks/useAuth.js'
import { useRecommendations } from '../hooks/useRecommendations.js'
import BookSection from '../components/books/BookSection.jsx'
import BenefitsSection from '../components/home/BenefitsSection.jsx'
import CategorySection from '../components/home/CategorySection.jsx'
import Hero from '../components/home/Hero.jsx'
import { getBuyAgainBooks, getFeaturedBooks } from '../utils/recommendations.js'

function HomePage() {
  const { user } = useAuth()
  const { recommendations } = useRecommendations({ mode: 'home' })

  const featured = useMemo(() => getFeaturedBooks(books), [])
  const buyAgain = useMemo(
    () => (user ? getBuyAgainBooks(orders.filter((o) => o.userId === user.id)) : []),
    [user],
  )

  return (
    <>
      <Hero covers={featured.slice(0, 3)} />
      <CategorySection categories={categories} books={books} />
      <BookSection
        id="featured-title"
        eyebrow="Staff picks"
        title="Featured books"
        description="Our highest-rated reads right now."
        action={{ to: '/catalogue', label: 'View all' }}
        books={featured}
      />
      {user && recommendations.length > 0 && (
        <BookSection
          id="recommended-for-you-title"
          eyebrow="Picked for you"
          title="Recommended for you"
          description="Based on books in your order history and cart."
          books={recommendations}
        />
      )}
      <BookSection
        id="buy-again-title"
        eyebrow={user ? `Welcome back, ${user.name.split(' ')[0]}` : undefined}
        title="Buy again"
        description="Books from your previous orders."
        books={buyAgain}
      />
      <BenefitsSection />
    </>
  )
}

export default HomePage
