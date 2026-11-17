import { digitsOnly } from './paymentValidation.js'

/**
 * Simulated payment. There is no payment provider and no network call: this just waits a moment
 * and returns a result, so the UI can show a realistic "processing" state.
 *
 * Cash on Delivery never calls this: there is nothing to authorise until the courier arrives.
 *
 * Demo rule: a card number ending in 0002 is declined (4000 0000 0000 0002), everything else succeeds.
 */

export const PROCESSING_DELAY_MS = 1400
export const DECLINED_SUFFIX = '0002'

/** @returns {Promise<{ ok: true } | { ok: false, error: string }>} */
export function simulatePayment({ method, cardNumber }) {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (method === 'card' || method === 'credit' || method === 'debit') {
        if (digitsOnly(cardNumber).endsWith(DECLINED_SUFFIX)) {
          resolve({ ok: false, error: 'Your card was declined (simulated). Try a different card or payment method.' })
          return
        }
      }
      resolve({ ok: true })
    }, PROCESSING_DELAY_MS)
  })
}
