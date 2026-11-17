import BookCard from './BookCard.jsx'

/** Responsive grid of BookCards: 2 columns on phones up to 5 on wide desktops. */
function BookGrid({ books }) {
  return (
    <ul className="book-grid">
      {books.map((book) => (
        <li key={book.id}>
          <BookCard book={book} />
        </li>
      ))}
    </ul>
  )
}

export default BookGrid
