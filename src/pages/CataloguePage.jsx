import { BookX } from 'lucide-react'
import { books } from '../data/books.js'
import { categories } from '../data/categories.js'
import BookGrid from '../components/books/BookGrid.jsx'
import BookGridSkeleton from '../components/books/BookGridSkeleton.jsx'
import CatalogueFilters from '../components/books/CatalogueFilters.jsx'
import Button from '../components/ui/Button.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { useCatalogueFilters } from '../hooks/useCatalogueFilters.js'
import { useSimulatedLoading } from '../hooks/useSimulatedLoading.js'
import { filterAndSortBooks } from '../utils/catalogue.js'

function CataloguePage() {
  const loading = useSimulatedLoading(600)
  const { filters, publishers, setFilter, reset } = useCatalogueFilters(books, categories)
  const results = filterAndSortBooks(books, filters)

  return (
    <div className="container page">
      <header className="page__header">
        <p className="eyebrow">Catalogue</p>
        <h1 className="page__title">Browse all books</h1>
        <p className="page__intro">Search by title or author, then narrow by category and publisher.</p>
      </header>

      <CatalogueFilters
        filters={filters}
        categories={categories}
        publishers={publishers}
        onChange={setFilter}
        onReset={reset}
        resultCount={loading ? books.length : results.length}
      />

      <section aria-label="Search results">
        {loading ? (
          <BookGridSkeleton />
        ) : results.length > 0 ? (
          <BookGrid books={results} />
        ) : (
          <EmptyState
            icon={BookX}
            title="No books match your search"
            description="Try a different title or author, or clear your filters to see everything."
            action={<Button onClick={reset}>Reset filters</Button>}
          />
        )}
      </section>
    </div>
  )
}

export default CataloguePage
