import { mockUser } from '../data/users.js'
import { loadPlacedOrders } from './orderStore.js'

/**
 * Account data for the signed-in user. The session only holds `{ id, name, email }`, so saved
 * addresses and gift points come from the mock profile. Anyone else starts with none.
 * Points already redeemed on orders placed in this browser are subtracted.
 */
export function getAccount(user) {
  if (!user) return { giftPoints: 0, savedAddresses: [] }
  const profile = user.id === mockUser.id ? mockUser : null
  const spent = loadPlacedOrders(user.id)
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (Number.isInteger(o.pointsRedeemed) ? o.pointsRedeemed : 0), 0)
  return {
    giftPoints: Math.max(0, (profile?.giftPoints ?? 0) - spent),
    savedAddresses: profile?.savedAddresses ?? [],
  }
}
