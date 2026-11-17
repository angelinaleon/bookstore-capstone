/**
 * Error-safe localStorage helpers.
 *
 * localStorage can be unavailable (privacy mode, disabled storage, SSR), full, or contain
 * data that was edited by hand or written by an older version of the app. None of these
 * cases may crash the app, so every helper swallows storage errors and reports failure
 * through its return value instead.
 */

function getStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    // Accessing window.localStorage itself can throw (e.g. blocked cookies).
    return null
  }
}

/**
 * Reads and JSON-parses `key`.
 * Returns `fallback` when storage is unavailable, the key is missing, or the value is not valid JSON.
 * The parsed value is NOT validated; callers must validate its shape before trusting it.
 */
export function readJSON(key, fallback = null) {
  const storage = getStorage()
  if (!storage) return fallback
  try {
    const raw = storage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

/** Serialises `value` to `key`. Returns true on success, false if it could not be saved. */
export function writeJSON(key, value) {
  const storage = getStorage()
  if (!storage) return false
  try {
    storage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    // Quota exceeded or storage disabled.
    return false
  }
}

/** Removes `key`. Returns true on success, false if storage was unavailable. */
export function removeItem(key) {
  const storage = getStorage()
  if (!storage) return false
  try {
    storage.removeItem(key)
    return true
  } catch {
    return false
  }
}
