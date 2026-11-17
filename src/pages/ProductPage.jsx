import { useParams } from 'react-router-dom'

function ProductPage() {
  const { id } = useParams()

  return (
    <section>
      <h1>Product</h1>
      <p>Book id: {id}</p>
    </section>
  )
}

export default ProductPage
