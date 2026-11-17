import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { CartContext } from './contexts.js'
import { findCoupon } from '../data/coupons.js'
import { addLine, parseCart, removeLine, setLineQuantity, toItems } from '../utils/cart.js'
import { computeTotals } from '../utils/pricing.js'
import { readJSON, writeJSON } from '../utils/storage.js'

export const CART_KEY = 'bookstore.cart.v1'

function reducer(state, action) {
  switch (action.type) {
    case 'add':
      return { ...state, lines: addLine(state.lines, action.bookId, action.quantity) }
    case 'remove':
      return { ...state, lines: removeLine(state.lines, action.bookId) }
    case 'setQuantity':
      return { ...state, lines: setLineQuantity(state.lines, action.bookId, action.quantity) }
    case 'applyCoupon':
      return { ...state, couponCode: action.code }
    case 'removeCoupon':
      return { ...state, couponCode: null }
    case 'clear':
      return { lines: [], couponCode: null }
    default:
      return state
  }
}

/**
 * Cart state, persisted to localStorage. Only `{ bookId, quantity }` lines and an optional
 * coupon code are stored; prices come from the catalogue, so totals are always current.
 */
export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => parseCart(readJSON(CART_KEY)))

  useEffect(() => {
    writeJSON(CART_KEY, state)
  }, [state])

  const addItem = useCallback(
    (bookId, quantity = 1) => dispatch({ type: 'add', bookId, quantity }),
    [],
  )
  const removeItem = useCallback((bookId) => dispatch({ type: 'remove', bookId }), [])
  const updateQuantity = useCallback(
    (bookId, quantity) => dispatch({ type: 'setQuantity', bookId, quantity }),
    [],
  )
  const clearCart = useCallback(() => dispatch({ type: 'clear' }), [])
  const removeCoupon = useCallback(() => dispatch({ type: 'removeCoupon' }), [])

  /** Returns true if the code is valid and was applied. */
  const applyCoupon = useCallback((code) => {
    const coupon = findCoupon(code)
    if (!coupon) return false
    dispatch({ type: 'applyCoupon', code: coupon.code })
    return true
  }, [])

  const value = useMemo(() => {
    const items = toItems(state.lines)
    const coupon = findCoupon(state.couponCode) ?? null
    return {
      items,
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
      coupon,
      ...computeTotals(items, coupon),
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      applyCoupon,
      removeCoupon,
    }
  }, [state, addItem, removeItem, updateQuantity, clearCart, applyCoupon, removeCoupon])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
