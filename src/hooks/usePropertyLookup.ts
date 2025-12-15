'use client'

import { useState, useCallback } from 'react'
import type { PropertyLookupResult } from '@/lib/property-lookup'

interface UsePropertyLookupOptions {
  debounceMs?: number
  minLength?: number
}

interface UsePropertyLookupReturn {
  lookup: (address: string) => Promise<PropertyLookupResult | null>
  result: PropertyLookupResult | null
  isLoading: boolean
  error: string | null
  reset: () => void
}

export function usePropertyLookup(
  options: UsePropertyLookupOptions = {},
): UsePropertyLookupReturn {
  const { minLength = 5 } = options
  const [result, setResult] = useState<PropertyLookupResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const lookup = useCallback(
    async (address: string): Promise<PropertyLookupResult | null> => {
      if (!address || address.length < minLength) {
        setError('Please enter a valid address')
        return null
      }

      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch(
          `/api/property-lookup?address=${encodeURIComponent(address)}`,
        )

        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`)
        }

        const data: PropertyLookupResult = await response.json()

        if (!data.success) {
          throw new Error(data.error || 'Failed to lookup property')
        }

        setResult(data)
        return data
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error'
        setError(message)
        return null
      } finally {
        setIsLoading(false)
      }
    },
    [minLength],
  )

  const reset = useCallback(() => {
    setResult(null)
    setError(null)
    setIsLoading(false)
  }, [])

  return {
    lookup,
    result,
    isLoading,
    error,
    reset,
  }
}

// Debounced version for real-time typing
export function usePropertyLookupDebounced(
  options: UsePropertyLookupOptions = {},
): UsePropertyLookupReturn & { debouncedLookup: (address: string) => void } {
  const { debounceMs = 800 } = options
  const { lookup, ...rest } = usePropertyLookup(options)
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null)

  const debouncedLookup = useCallback(
    (address: string) => {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }

      const id = setTimeout(() => {
        lookup(address)
      }, debounceMs)

      setTimeoutId(id)
    },
    [lookup, debounceMs, timeoutId],
  )

  return {
    lookup,
    debouncedLookup,
    ...rest,
  }
}
