import { createContext } from 'react'

/**
 * Context objects live apart from the provider components so that provider files only
 * export components (keeps React Fast Refresh and the `only-export-components` lint rule happy).
 */
export const AuthContext = createContext(null)
export const CartContext = createContext(null)
