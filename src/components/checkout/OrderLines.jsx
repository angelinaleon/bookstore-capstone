import { formatCurrency } from '../../utils/currency.js'

/** Compact list of what is being bought. `lines` are `{ id, title, quantity, unitPrice }`. */
function OrderLines({ lines }) {
  return (
    <ul className="order-lines">
      {lines.map((line) => (
        <li key={line.id} className="order-lines__item">
          <span className="order-lines__title">
            {line.title}
            <span className="order-lines__qty"> × {line.quantity}</span>
          </span>
          <span className="order-lines__price">{formatCurrency(line.unitPrice * line.quantity)}</span>
        </li>
      ))}
    </ul>
  )
}

export default OrderLines
