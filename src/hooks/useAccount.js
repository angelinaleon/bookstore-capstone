import { getAccount } from '../utils/account.js'
import { useAuth } from './useAuth.js'

/**
 * `{ giftPoints, savedAddresses }` for the signed-in user. Deliberately not memoised: the balance
 * depends on orders saved in localStorage, so it must be re-read after an order is placed.
 */
export function useAccount() {
  const { user } = useAuth()
  return getAccount(user)
}
