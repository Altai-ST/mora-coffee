import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'

const PREFIX = 'mora:v1:'

export function load<T>(key: string, fallback: T, isValid: (v: unknown) => v is T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    if (raw == null) return fallback
    const parsed: unknown = JSON.parse(raw)
    return isValid(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

export function save(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

/** Состояние, которое переживает перезагрузку и синхронизируется между вкладками. */
export function usePersistentState<T>(
  key: string,
  initial: T,
  isValid: (v: unknown) => v is T,
): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => load(key, initial, isValid))
  const validRef = useRef(isValid)
  const fromOtherTab = useRef(false)

  useEffect(() => {
    if (fromOtherTab.current) {
      fromOtherTab.current = false
      return
    }
    save(key, state)
  }, [key, state])

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== PREFIX + key || e.newValue == null) return
      try {
        const parsed: unknown = JSON.parse(e.newValue)
        if (validRef.current(parsed)) {
          fromOtherTab.current = true
          setState(parsed)
        }
      } catch {
        /* повреждённые данные из другой вкладки игнорируем */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key])

  return [state, useCallback<Dispatch<SetStateAction<T>>>((v) => setState(v), [])]
}

export const isArray = (v: unknown): v is unknown[] => Array.isArray(v)
export const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
