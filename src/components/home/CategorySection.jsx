import CategoryCard from '../books/CategoryCard.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'

/** "Shop by category" grid. Counts are derived from the books passed in. */
function CategorySection({ categories, books }) {
  return (
    <section className="section container" aria-labelledby="categories-title">
      <SectionHeading
        id="categories-title"
        eyebrow="Explore"
        title="Shop by category"
        action={{ to: '/catalogue', label: 'All books' }}
      />
      <ul className="category-grid">
        {categories.map((category) => (
          <li key={category.id}>
            <CategoryCard
              category={category}
              count={books.filter((b) => b.category === category.id).length}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default CategorySection
