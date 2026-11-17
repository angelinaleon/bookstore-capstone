const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

/** Formats integer USD cents as a currency string: 1499 -> "$14.99". Non-numeric input is shown as $0.00. */
export function formatCurrency(cents) {
  return usd.format((Number.isFinite(cents) ? cents : 0) / 100)
}
