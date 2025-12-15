/**
 * Property Lookup Service
 *
 * Uses multiple public APIs to determine:
 * 1. Property type (residential, commercial, multi-family)
 * 2. Home size (square footage)
 * 3. Estimated window count
 *
 * APIs used:
 * - Google Places API (property type detection)
 * - Google Geocoding API (address validation)
 * - Zillow API / RapidAPI Real Estate APIs (property details)
 * - Fallback: Census/County assessor data
 */

export interface PropertyLookupResult {
  success: boolean
  address: {
    formatted: string
    street: string
    city: string
    state: string
    zip: string
    lat?: number
    lng?: number
    placeId?: string
  }
  property: {
    type: 'residential' | 'commercial' | 'multi-family' | 'unknown'
    subType?: string // e.g., 'single-family', 'townhouse', 'condo', 'office', 'retail'
    squareFeet?: number
    bedrooms?: number
    bathrooms?: number
    yearBuilt?: number
    stories?: number
    lotSize?: number
  }
  windowEstimate: {
    count: number
    confidence: 'high' | 'medium' | 'low'
    breakdown?: {
      perFloor?: number
      floors?: number
    }
  }
  source: string
  error?: string
}

// Window estimation formulas based on property data
const WINDOWS_PER_SQFT = {
  residential: {
    small: { sqftRange: [0, 1500], windowsPerSqft: 0.015, base: 12 },
    medium: { sqftRange: [1500, 2500], windowsPerSqft: 0.013, base: 18 },
    large: { sqftRange: [2500, 4000], windowsPerSqft: 0.012, base: 25 },
    xlarge: { sqftRange: [4000, Infinity], windowsPerSqft: 0.011, base: 35 },
  },
  commercial: {
    small: { sqftRange: [0, 5000], windowsPerSqft: 0.008, base: 20 },
    medium: { sqftRange: [5000, 20000], windowsPerSqft: 0.006, base: 30 },
    large: { sqftRange: [20000, Infinity], windowsPerSqft: 0.004, base: 50 },
  },
}

// Estimate windows from square footage
export function estimateWindowsFromSqft(
  sqft: number,
  propertyType: 'residential' | 'commercial' | 'multi-family' | 'unknown',
  stories: number = 1,
): { count: number; confidence: 'high' | 'medium' | 'low' } {
  const type = propertyType === 'multi-family' ? 'residential' : propertyType
  const ranges = WINDOWS_PER_SQFT[type as 'residential' | 'commercial'] || WINDOWS_PER_SQFT.residential

  let config = Object.values(ranges).find(
    (r) => sqft >= r.sqftRange[0] && sqft < r.sqftRange[1],
  )

  if (!config) {
    config = Object.values(ranges)[Object.values(ranges).length - 1]
  }

  const baseWindows = config.base + sqft * config.windowsPerSqft
  const adjustedWindows = Math.round(baseWindows * (1 + (stories - 1) * 0.3))

  return {
    count: Math.max(10, Math.min(200, adjustedWindows)),
    confidence: sqft > 0 ? 'medium' : 'low',
  }
}

// Estimate windows from bedrooms (fallback)
export function estimateWindowsFromBedrooms(
  bedrooms: number,
  bathrooms: number = 0,
): { count: number; confidence: 'low' } {
  // Average: 3-4 windows per bedroom, 1 per bathroom, plus 8-12 for common areas
  const bedroomWindows = bedrooms * 3.5
  const bathroomWindows = bathrooms * 1
  const commonAreaWindows = 10

  return {
    count: Math.round(bedroomWindows + bathroomWindows + commonAreaWindows),
    confidence: 'low',
  }
}

/**
 * Google Geocoding API - Validate and parse address
 */
export async function geocodeAddress(
  address: string,
  apiKey: string,
): Promise<{
  success: boolean
  formatted?: string
  components?: {
    street: string
    city: string
    state: string
    zip: string
    country: string
  }
  location?: { lat: number; lng: number }
  placeId?: string
  error?: string
}> {
  try {
    const url = new URL('https://maps.googleapis.com/maps/api/geocode/json')
    url.searchParams.set('address', address)
    url.searchParams.set('key', apiKey)

    const response = await fetch(url.toString())
    const data = await response.json()

    if (data.status !== 'OK' || !data.results?.length) {
      return { success: false, error: data.status || 'No results found' }
    }

    const result = data.results[0]
    const components: Record<string, string> = {}

    for (const component of result.address_components) {
      for (const type of component.types) {
        components[type] = component.long_name
        components[`${type}_short`] = component.short_name
      }
    }

    return {
      success: true,
      formatted: result.formatted_address,
      components: {
        street: `${components.street_number || ''} ${components.route || ''}`.trim(),
        city: components.locality || components.sublocality || '',
        state: components.administrative_area_level_1_short || '',
        zip: components.postal_code || '',
        country: components.country_short || '',
      },
      location: result.geometry?.location,
      placeId: result.place_id,
    }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

/**
 * Google Places API - Get property type from place details
 */
export async function getPlaceDetails(
  placeId: string,
  apiKey: string,
): Promise<{
  success: boolean
  types?: string[]
  propertyType?: 'residential' | 'commercial' | 'multi-family' | 'unknown'
  subType?: string
  error?: string
}> {
  try {
    const url = new URL('https://maps.googleapis.com/maps/api/place/details/json')
    url.searchParams.set('place_id', placeId)
    url.searchParams.set('fields', 'types,name,business_status')
    url.searchParams.set('key', apiKey)

    const response = await fetch(url.toString())
    const data = await response.json()

    if (data.status !== 'OK') {
      return { success: false, error: data.status }
    }

    const types = data.result?.types || []

    // Determine property type from Google Place types
    const commercialTypes = [
      'store',
      'shopping_mall',
      'restaurant',
      'cafe',
      'bar',
      'bank',
      'hospital',
      'doctor',
      'dentist',
      'pharmacy',
      'gym',
      'spa',
      'beauty_salon',
      'car_dealer',
      'car_repair',
      'gas_station',
      'lodging',
      'hotel',
      'real_estate_agency',
      'insurance_agency',
      'lawyer',
      'accounting',
      'establishment',
      'point_of_interest',
    ]

    const residentialTypes = ['premise', 'subpremise', 'street_address', 'route']

    const multiFamilyIndicators = ['apartment', 'condo', 'townhouse']

    let propertyType: 'residential' | 'commercial' | 'multi-family' | 'unknown' = 'unknown'
    let subType: string | undefined

    if (types.some((t: string) => commercialTypes.includes(t))) {
      propertyType = 'commercial'
      subType = types.find((t: string) => commercialTypes.includes(t))
    } else if (types.some((t: string) => residentialTypes.includes(t))) {
      propertyType = 'residential'
      // Check name for multi-family indicators
      const name = (data.result?.name || '').toLowerCase()
      if (multiFamilyIndicators.some((ind) => name.includes(ind))) {
        propertyType = 'multi-family'
        subType = multiFamilyIndicators.find((ind) => name.includes(ind))
      }
    }

    return {
      success: true,
      types,
      propertyType,
      subType,
    }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

/**
 * RapidAPI Zillow API - Get property details
 * Note: Requires RapidAPI subscription
 */
export async function getZillowPropertyDetails(
  address: string,
  rapidApiKey: string,
): Promise<{
  success: boolean
  sqft?: number
  bedrooms?: number
  bathrooms?: number
  yearBuilt?: number
  propertyType?: string
  lotSize?: number
  error?: string
}> {
  try {
    const url = new URL('https://zillow-com1.p.rapidapi.com/property')
    url.searchParams.set('address', address)

    const response = await fetch(url.toString(), {
      headers: {
        'X-RapidAPI-Key': rapidApiKey,
        'X-RapidAPI-Host': 'zillow-com1.p.rapidapi.com',
      },
    })

    if (!response.ok) {
      return { success: false, error: `API error: ${response.status}` }
    }

    const data = await response.json()

    if (!data || data.error) {
      return { success: false, error: data?.error || 'Property not found' }
    }

    return {
      success: true,
      sqft: data.livingArea || data.resoFacts?.livingArea,
      bedrooms: data.bedrooms || data.resoFacts?.bedrooms,
      bathrooms: data.bathrooms || data.resoFacts?.bathrooms,
      yearBuilt: data.yearBuilt || data.resoFacts?.yearBuilt,
      propertyType: data.propertyType || data.homeType,
      lotSize: data.lotSize || data.resoFacts?.lotSize,
    }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

/**
 * Alternative: RealtyMole API (free tier available)
 */
export async function getRealtyMolePropertyDetails(
  address: string,
  apiKey: string,
): Promise<{
  success: boolean
  sqft?: number
  bedrooms?: number
  bathrooms?: number
  yearBuilt?: number
  propertyType?: string
  error?: string
}> {
  try {
    const url = new URL('https://realty-mole-property-api.p.rapidapi.com/properties')
    url.searchParams.set('address', address)

    const response = await fetch(url.toString(), {
      headers: {
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': 'realty-mole-property-api.p.rapidapi.com',
      },
    })

    if (!response.ok) {
      return { success: false, error: `API error: ${response.status}` }
    }

    const data = await response.json()

    if (!data || !Array.isArray(data) || data.length === 0) {
      return { success: false, error: 'Property not found' }
    }

    const property = data[0]

    return {
      success: true,
      sqft: property.squareFootage,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      yearBuilt: property.yearBuilt,
      propertyType: property.propertyType,
    }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

/**
 * Main property lookup function
 * Combines multiple API sources for best results
 */
export async function lookupProperty(
  address: string,
  options: {
    googleApiKey?: string
    rapidApiKey?: string
  } = {},
): Promise<PropertyLookupResult> {
  const googleApiKey = options.googleApiKey || process.env.GOOGLE_MAPS_API_KEY || ''
  const rapidApiKey = options.rapidApiKey || process.env.RAPIDAPI_KEY || ''

  // Step 1: Geocode the address
  let geocodeResult
  if (googleApiKey) {
    geocodeResult = await geocodeAddress(address, googleApiKey)
  }

  if (!geocodeResult?.success) {
    // Fallback: Parse address manually
    const parts = address.split(',').map((p) => p.trim())
    geocodeResult = {
      success: true,
      formatted: address,
      components: {
        street: parts[0] || '',
        city: parts[1] || '',
        state: parts[2]?.split(' ')[0] || '',
        zip: parts[2]?.split(' ')[1] || parts[3] || '',
        country: 'US',
      },
    }
  }

  const result: PropertyLookupResult = {
    success: true,
    address: {
      formatted: geocodeResult.formatted || address,
      street: geocodeResult.components?.street || '',
      city: geocodeResult.components?.city || '',
      state: geocodeResult.components?.state || '',
      zip: geocodeResult.components?.zip || '',
      lat: geocodeResult.location?.lat,
      lng: geocodeResult.location?.lng,
    },
    property: {
      type: 'unknown',
    },
    windowEstimate: {
      count: 25,
      confidence: 'low',
    },
    source: 'fallback',
  }

  // Step 2: Try to get property details from real estate APIs
  if (rapidApiKey) {
    // Try Zillow first
    const zillowResult = await getZillowPropertyDetails(
      geocodeResult.formatted || address,
      rapidApiKey,
    )

    if (zillowResult.success && zillowResult.sqft) {
      result.property = {
        type: mapPropertyType(zillowResult.propertyType),
        subType: zillowResult.propertyType,
        squareFeet: zillowResult.sqft,
        bedrooms: zillowResult.bedrooms,
        bathrooms: zillowResult.bathrooms,
        yearBuilt: zillowResult.yearBuilt,
        lotSize: zillowResult.lotSize,
      }
      result.source = 'zillow'

      const windowEst = estimateWindowsFromSqft(
        zillowResult.sqft,
        result.property.type,
        estimateStories(zillowResult.sqft, zillowResult.bedrooms),
      )
      result.windowEstimate = {
        ...windowEst,
        confidence: 'high',
      }
    } else {
      // Try RealtyMole as fallback
      const realtyResult = await getRealtyMolePropertyDetails(
        geocodeResult.formatted || address,
        rapidApiKey,
      )

      if (realtyResult.success && realtyResult.sqft) {
        result.property = {
          type: mapPropertyType(realtyResult.propertyType),
          subType: realtyResult.propertyType,
          squareFeet: realtyResult.sqft,
          bedrooms: realtyResult.bedrooms,
          bathrooms: realtyResult.bathrooms,
          yearBuilt: realtyResult.yearBuilt,
        }
        result.source = 'realtymole'

        const windowEst = estimateWindowsFromSqft(
          realtyResult.sqft,
          result.property.type,
          estimateStories(realtyResult.sqft, realtyResult.bedrooms),
        )
        result.windowEstimate = {
          ...windowEst,
          confidence: 'high',
        }
      }
    }
  }

  // Step 3: If no property data, try Google Places for type detection
  if (result.source === 'fallback' && googleApiKey && geocodeResult.placeId) {
    const placeResult = await getPlaceDetails(geocodeResult.placeId, googleApiKey)

    if (placeResult.success && placeResult.propertyType !== 'unknown') {
      result.property.type = placeResult.propertyType!
      result.property.subType = placeResult.subType
      result.source = 'google-places'

      // Use heuristics for window count based on type
      if (result.property.type === 'commercial') {
        result.windowEstimate = { count: 40, confidence: 'low' }
      } else if (result.property.type === 'multi-family') {
        result.windowEstimate = { count: 20, confidence: 'low' }
      } else {
        result.windowEstimate = { count: 25, confidence: 'low' }
      }
    }
  }

  // Step 4: Address-based heuristics as last resort
  if (result.property.type === 'unknown') {
    const addressLower = address.toLowerCase()

    if (
      addressLower.includes('suite') ||
      addressLower.includes('ste') ||
      addressLower.includes('floor') ||
      addressLower.includes('plaza') ||
      addressLower.includes('center') ||
      addressLower.includes('tower') ||
      addressLower.includes('building')
    ) {
      result.property.type = 'commercial'
      result.windowEstimate = { count: 50, confidence: 'low' }
    } else if (
      addressLower.includes('apt') ||
      addressLower.includes('unit') ||
      addressLower.includes('#')
    ) {
      result.property.type = 'multi-family'
      result.property.subType = 'apartment'
      result.windowEstimate = { count: 15, confidence: 'low' }
    } else {
      result.property.type = 'residential'
      result.property.subType = 'single-family'
      result.windowEstimate = { count: 25, confidence: 'low' }
    }
    result.source = 'address-heuristics'
  }

  return result
}

// Helper: Map various property type strings to our categories
function mapPropertyType(
  type?: string,
): 'residential' | 'commercial' | 'multi-family' | 'unknown' {
  if (!type) return 'unknown'

  const typeLower = type.toLowerCase()

  const commercialTypes = ['commercial', 'office', 'retail', 'industrial', 'warehouse']
  const multiFamilyTypes = ['multi', 'apartment', 'condo', 'townhouse', 'duplex', 'triplex']
  const residentialTypes = ['single', 'house', 'home', 'residential', 'sfr']

  if (commercialTypes.some((t) => typeLower.includes(t))) return 'commercial'
  if (multiFamilyTypes.some((t) => typeLower.includes(t))) return 'multi-family'
  if (residentialTypes.some((t) => typeLower.includes(t))) return 'residential'

  return 'residential' // Default to residential
}

// Helper: Estimate number of stories from sqft and bedrooms
function estimateStories(sqft?: number, bedrooms?: number): number {
  if (!sqft) return 1

  // Average floor size assumptions
  const avgFloorSize = 1800

  if (sqft > 3500) return 2
  if (sqft > 2500 && (bedrooms || 0) >= 4) return 2

  return Math.max(1, Math.ceil(sqft / avgFloorSize))
}
