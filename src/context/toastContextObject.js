import { createContext } from 'react'

/** Kept apart from ToastProvider so that file only exports a component (Fast Refresh friendly). */
export const ToastContext = createContext(null)
