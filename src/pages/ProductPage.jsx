import { useParams } from 'react-router-dom'
import ProductDetails from '../components/product/ProductDetails.jsx'
import ProductNotFound from '../components/product/ProductNotFound.jsx'
import { getBookById } from '../data/books.js'

/** /books/:id. Looks the book up in the mock catalogue; an unknown id shows the not-found state. */
function ProductPage() {
  const { id } = useParams()
  const book = getBookById(id)

  if (!book) return <ProductNotFound />
  return <ProductDetails key={book.id} book={book} />
}

export default ProductPage
