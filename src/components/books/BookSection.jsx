import SectionHeading from '../ui/SectionHeading.jsx'
import BookGrid from './BookGrid.jsx'

/** A titled, labelled <section> containing a BookGrid. Renders nothing when there are no books. */
function BookSection({ id, title, eyebrow, description, action, books }) {
  if (books.length === 0) return null

  return (
    <section className="section container" aria-labelledby={id}>
      <SectionHeading
        id={id}
        title={title}
        eyebrow={eyebrow}
        description={description}
        action={action}
      />
      <BookGrid books={books} />
    </section>
  )
}

export default BookSection
