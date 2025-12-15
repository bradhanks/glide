import { useCallback, useEffect } from 'react'
import { usePropertyLookup } from './usePropertyLookup'

type PropertyTypeOption = {
  name: string
  icon: string
  type: string
}

type LookupConfidence = 'high' | 'medium' | 'low'

type UseAddressLookupParams = {
  address: string
  propertyTypes: PropertyTypeOption[]
  setCity: (value: string) => void
  setState: (value: string) => void
  setZip: (value: string) => void
  setPropertyType: (value: PropertyTypeOption) => void
  setHomeSize: (value: string | null) => void
  setWindowCount: (value: number) => void
  setSliderMin: (value: number) => void
  setSliderMax: (value: number) => void
  setPropertyDetected: (value: boolean) => void
  setSqft: (value: number | null) => void
  setLookupConfidence: (value: LookupConfidence) => void
}

export function useAddressLookup({
  address,
  propertyTypes,
  setCity,
  setState,
  setZip,
  setPropertyType,
  setHomeSize,
  setWindowCount,
  setSliderMin,
  setSliderMax,
  setPropertyDetected,
  setSqft,
  setLookupConfidence,
}: UseAddressLookupParams) {
  const { lookup, isLoading } = usePropertyLookup()
  const MIN_ADDRESS_LENGTH = 5

  const handleAddressLookup = useCallback(async (addr: string) => {
    const result = await lookup(addr)

    if (result?.success) {
      if (typeof document !== 'undefined' && result.address.placeId) {
        document.cookie = `placeId=${encodeURIComponent(result.address.placeId)}; Path=/; Max-Age=${7 * 24 * 60 * 60}`
      }

      if (result.address.city) setCity(result.address.city)
      if (result.address.state) setState(result.address.state)
      if (result.address.zip) setZip(result.address.zip)

      const typeMap: Record<string, PropertyTypeOption> = {
        'residential': propertyTypes[0],
        'multi-family': propertyTypes[2],
        'commercial': propertyTypes[3],
      }

      if (result.property.subType?.toLowerCase().includes('townhouse')) {
        setPropertyType(propertyTypes[1])
      } else {
        setPropertyType(typeMap[result.property.type] || propertyTypes[0])
      }

      if (result.property.squareFeet) {
        setSqft(result.property.squareFeet)

        if (result.property.squareFeet < 1500) {
          setHomeSize('small')
        } else if (result.property.squareFeet < 2500) {
          setHomeSize('medium')
        } else if (result.property.squareFeet < 4000) {
          setHomeSize('large')
        } else {
          setHomeSize('xlarge')
        }
      }

      if (result.windowEstimate) {
        setWindowCount(result.windowEstimate.count)
        setLookupConfidence(result.windowEstimate.confidence)

        const estimate = result.windowEstimate.count
        setSliderMin(Math.max(10, Math.floor(estimate * 0.5)))
        setSliderMax(Math.min(200, Math.ceil(estimate * 1.5)))
      }

      setPropertyDetected(true)
    }
  }, [
    lookup,
    propertyTypes,
    setCity,
    setState,
    setZip,
    setPropertyType,
    setHomeSize,
    setWindowCount,
    setSliderMin,
    setSliderMax,
    setPropertyDetected,
    setSqft,
    setLookupConfidence,
  ])

  useEffect(() => {
    const trimmed = address.trim()

    if (trimmed.length < MIN_ADDRESS_LENGTH) {
      setPropertyDetected(false)
      return
    }

    const timer = setTimeout(() => {
      handleAddressLookup(trimmed)
    }, trimmed.length >= 10 ? 700 : 900)

    return () => clearTimeout(timer)
  }, [address, handleAddressLookup, propertyTypes, setPropertyDetected, setPropertyType])

  return { isLookingUp: isLoading }
}

