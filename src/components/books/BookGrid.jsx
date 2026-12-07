import BookCard from './BookCard.jsx'

/** Responsive grid of BookCards: 2 columns on phones up to 5 on wide desktops. */
function BookGrid({ books }) {
  return (
    <ul className="book-grid">
      {books.map((item) => {
        const book = item.book ?? item
        const reason = item.reason
        const reasonSource = item.reasonSource

        return (
          <li key={book.id}>
            <BookCard book={book} reason={reason} reasonSource={reasonSource} />
          </li>
        )
      })}
    </ul>
  )
}

export default BookGrid
