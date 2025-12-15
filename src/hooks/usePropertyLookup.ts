'use client'

import { useState, useCallback } from 'react'
import type { PropertyLookupResult } from '@/lib/property-lookup'
import demoValidation from '@/data/demo-address-validation.json'

const DEMO_MODE = true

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

type DemoValidation = typeof demoValidation

function parseDemoAddress(address: string) {
  const data = demoValidation as DemoValidation
  const postal = data.result?.address?.postalAddress
  const components = data.result?.address?.addressComponents || []
  const formatted = data.result?.address?.formattedAddress || address.trim()
  const street =
    postal?.addressLines?.[0] ||
    `${getComponent(components, 'street_number')} ${getComponent(components, 'route')}`.trim() ||
    address.trim()

  const city = postal?.locality || getComponent(components, 'locality') || 'Lehi'
  const state = postal?.administrativeArea || getComponent(components, 'administrative_area_level_1') || 'UT'
  const zip = (postal?.postalCode || getComponent(components, 'postal_code') || '84043').split('-')[0]
  const isResidential = data.result?.metadata?.residential ?? true

  return {
    formatted,
    street,
    city,
    state,
    zip,
    propertyType: isResidential ? ('residential' as const) : ('commercial' as const),
    subType: isResidential ? 'single-family' : 'commercial',
    squareFeet: 2200,
    windowCount: 42,
    lat: data.result?.geocode?.location?.latitude,
    lng: data.result?.geocode?.location?.longitude,
    placeId: data.result?.geocode?.placeId,
  }
}

function getComponent(components: { componentType: string; componentName: { text: string } }[], type: string): string {
  const found = components.find((c) => c.componentType === type)
  return found?.componentName?.text || ''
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

      // Demo-only shortcut: return mocked data without hitting the network.
      if (DEMO_MODE) {
        const parsed = parseDemoAddress(address)
        const mock: PropertyLookupResult = {
          success: true,
          address: {
            formatted: parsed.formatted,
            street: parsed.street,
            city: parsed.city,
            state: parsed.state,
            zip: parsed.zip,
            lat: 40.4064,
            lng: -111.8841,
          },
          property: {
            type: parsed.propertyType,
            subType: parsed.subType,
            squareFeet: parsed.squareFeet,
            bedrooms: 4,
            bathrooms: 3,
            yearBuilt: 2012,
          },
          windowEstimate: {
            count: parsed.windowCount,
            confidence: 'high',
            breakdown: {
              perFloor: Math.round(parsed.windowCount / 2),
              floors: 2,
            },
          },
          source: 'demo',
        }
        setResult(mock)
        setIsLoading(false)
        return mock
      }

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
