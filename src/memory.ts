import { useState, useEffect, useCallback, type SetStateAction } from 'react'

// Some browsers deny storage access or allow reads but reject writes.
// Keep the current tab usable in either case without changing existing keys.
const temporary = new Map<string, string>()
export function readSetting(key: string) {
  try {
    return temporary.get(key) ?? localStorage.getItem(key)
  } catch {
    return null
  }
}
export function writeSetting(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
    temporary.delete(key)
  } catch {
    temporary.set(key, value)
  }
}

export function recall<T>(key: string, fallback: T): T {
  try {
    const raw = readSetting('field-' + key)
    return raw == null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}
export function remember(key: string, value: unknown) {
  try {
    writeSetting('field-' + key, JSON.stringify(value))
  } catch {
    /* memory-only session */
  }
}
// Use only where the owner is mounted with a stable key.
export function useSaved<T>(key: string, initial: T, preview?: { current: boolean }) {
  const [{ value, saved }, update] = useState(() => {
    const saved = recall(key, initial)
    return { value: saved, saved }
  })
  // Capture the origin at dispatch time, before React batches state updates.
  const set = useCallback(
    (action: SetStateAction<T>) => {
      const transient = preview?.current
      update((previous) => {
        const value = typeof action === 'function' ? (action as (v: T) => T)(previous.value) : action
        const saved = transient ? previous.saved : value
        return Object.is(value, previous.value) && Object.is(saved, previous.saved)
          ? previous
          : { value, saved }
      })
    },
    [preview],
  )
  useEffect(() => {
    remember(key, saved)
  }, [key, saved])
  return [value, set] as const
}
