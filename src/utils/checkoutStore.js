import { EMPTY_ADDRESS, normalizeAddress, validateAddress } from './addressValidation.js'
import { readJSON, removeItem, writeJSON } from './storage.js'

/**
 * Checkout selections carried from /checkout to /payment: which address, an optional one-off
 * address, and how many gift points to redeem. Stored per user; a different user's data is ignored.
 * Nothing sensitive lives here: no card data, ever.
 */

export const CHECKOUT_KEY = 'bookstore.checkout.v1'
export const NEW_ADDRESS_ID = 'new'

/** Validates untrusted stored data and returns a safe selection. */
export function parseCheckout(raw, userId) {
  const empty = { addressId: null, newAddress: { ...EMPTY_ADDRESS }, pointsToRedeem: 0 }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !userId || raw.userId !== userId) return empty
  return {
    addressId: typeof raw.addressId === 'string' && raw.addressId.length <= 40 ? raw.addressId : null,
    newAddress: normalizeAddress(raw.newAddress),
    pointsToRedeem: Number.isInteger(raw.pointsToRedeem) && raw.pointsToRedeem > 0 ? raw.pointsToRedeem : 0,
  }
}

export const loadCheckout = (userId) => parseCheckout(readJSON(CHECKOUT_KEY), userId)

export const saveCheckout = (userId, selection) => writeJSON(CHECKOUT_KEY, { userId, ...selection })

export const clearCheckout = () => removeItem(CHECKOUT_KEY)

/**
 * The delivery address a selection points at, or null if there isn't a usable one
 * (unknown saved id, or a one-off address that no longer validates).
 */
export function resolveAddress(savedAddresses, selection) {
  if (selection.addressId === NEW_ADDRESS_ID) {
    const address = normalizeAddress(selection.newAddress)
    if (Object.keys(validateAddress(address)).length > 0) return null
    return { id: 'addr-new', label: 'New address', ...address, isDefault: false }
  }
  return savedAddresses.find((a) => a.id === selection.addressId) ?? null
}

/**
 * Starting selection for the checkout page: whatever was stored if it is still valid,
 * otherwise the default saved address (or the new-address form if the user has none).
 */
export function initialSelection(user, savedAddresses) {
  const stored = loadCheckout(user.id)
  const isValid = stored.addressId === NEW_ADDRESS_ID || savedAddresses.some((a) => a.id === stored.addressId)
  const fallback = savedAddresses.find((a) => a.isDefault)?.id ?? savedAddresses[0]?.id ?? NEW_ADDRESS_ID
  return {
    addressId: isValid ? stored.addressId : fallback,
    newAddress: { ...stored.newAddress, email: stored.newAddress.email || user.email },
    pointsToRedeem: stored.pointsToRedeem,
  }
}
