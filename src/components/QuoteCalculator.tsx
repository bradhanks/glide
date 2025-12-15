'use client'

import { useState, useEffect, useCallback } from 'react'
import { MapPinIcon, ChevronRightIcon, ChevronLeftIcon, CheckIcon } from '@heroicons/react/20/solid'
import { usePropertyLookup } from '@/hooks/usePropertyLookup'

// Pricing configuration
const PRICE_PER_WINDOW = 8
const HOME_SIZE_WINDOWS = {
  small: { min: 15, max: 25, default: 20 },
  medium: { min: 25, max: 40, default: 32 },
  large: { min: 40, max: 60, default: 50 },
  xlarge: { min: 60, max: 100, default: 75 },
}

const PROPERTY_TYPES = [
  { name: 'Single Family Home', icon: '🏠', type: 'residential' },
  { name: 'Townhouse', icon: '🏘️', type: 'residential' },
  { name: 'Apartment / Condo', icon: '🏢', type: 'multi-family' },
  { name: 'Commercial Property', icon: '🏬', type: 'commercial' },
]

const HOME_SIZES = [
  { id: 'small', icon: '🏡', name: 'Cozy', sqft: 'Under 1,500 sq ft', windows: '~15-25 windows' },
  { id: 'medium', icon: '🏠', name: 'Average', sqft: '1,500-2,500 sq ft', windows: '~25-40 windows' },
  { id: 'large', icon: '🏘️', name: 'Spacious', sqft: '2,500-4,000 sq ft', windows: '~40-60 windows' },
  { id: 'xlarge', icon: '🏰', name: 'Estate', sqft: '4,000+ sq ft', windows: '~60-100 windows' },
]

const ADDONS = [
  { id: 'screens', name: 'Screen Cleaning', price: 49 },
  { id: 'tracks', name: 'Track & Sill Deep Clean', price: 79 },
  { id: 'pressure', name: 'Pressure Washing (Driveway/Patio)', price: 129 },
]

const REFERRAL_OPTIONS = [
  { value: 'google', label: 'Google Search' },
  { value: 'facebook', label: 'Facebook/Instagram' },
  { value: 'nextdoor', label: 'Nextdoor' },
  { value: 'referral', label: 'Friend/Neighbor Referral' },
  { value: 'flyer', label: 'Flyer/Door Hanger' },
  { value: 'other', label: 'Other' },
]

interface QuoteCalculatorProps {
  onSubmit?: (data: QuoteData) => void
}

interface QuoteData {
  address: string
  city: string
  state: string
  zip: string
  propertyType: string
  homeSize: string
  windowCount: number
  addons: string[]
  totalPrice: number
  firstName: string
  lastName: string
  phone: string
  email: string
  hearAbout: string
}

export function QuoteCalculator({ onSubmit }: QuoteCalculatorProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [zip, setZip] = useState('')
  const [propertyType, setPropertyType] = useState(PROPERTY_TYPES[0])
  const [propertyDetected, setPropertyDetected] = useState(false)
  const [homeSize, setHomeSize] = useState<string | null>(null)
  const [windowCount, setWindowCount] = useState(32)
  const [sliderMin, setSliderMin] = useState(10)
  const [sliderMax, setSliderMax] = useState(150)
  const [selectedAddons, setSelectedAddons] = useState<string[]>([])
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [hearAbout, setHearAbout] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)
  const [sqft, setSqft] = useState<number | null>(null)
  const [lookupConfidence, setLookupConfidence] = useState<'high' | 'medium' | 'low'>('low')

  // Property lookup hook
  const { lookup, result: propertyResult, isLoading: isLookingUp } = usePropertyLookup()

  // Calculate prices
  const basePrice = windowCount * PRICE_PER_WINDOW
  const addonsTotal = selectedAddons.reduce((sum, addonId) => {
    const addon = ADDONS.find((a) => a.id === addonId)
    return sum + (addon?.price || 0)
  }, 0)
  const totalPrice = basePrice + addonsTotal

  // Lookup property when address changes
  const handleAddressLookup = useCallback(async (addr: string) => {
    if (addr.length < 10) return

    const result = await lookup(addr)

    if (result?.success) {
      // Update address fields
      if (result.address.city) setCity(result.address.city)
      if (result.address.state) setState(result.address.state)
      if (result.address.zip) setZip(result.address.zip)

      // Map property type
      const typeMap: Record<string, typeof PROPERTY_TYPES[number]> = {
        'residential': PROPERTY_TYPES[0],
        'multi-family': PROPERTY_TYPES[2],
        'commercial': PROPERTY_TYPES[3],
      }

      if (result.property.subType?.toLowerCase().includes('townhouse')) {
        setPropertyType(PROPERTY_TYPES[1])
      } else {
        setPropertyType(typeMap[result.property.type] || PROPERTY_TYPES[0])
      }

      // Set square footage if available
      if (result.property.squareFeet) {
        setSqft(result.property.squareFeet)

        // Auto-select home size based on sqft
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

      // Set window count from API estimate
      if (result.windowEstimate) {
        setWindowCount(result.windowEstimate.count)
        setLookupConfidence(result.windowEstimate.confidence)

        // Adjust slider range based on estimate
        const estimate = result.windowEstimate.count
        setSliderMin(Math.max(10, Math.floor(estimate * 0.5)))
        setSliderMax(Math.min(200, Math.ceil(estimate * 1.5)))
      }

      setPropertyDetected(true)
    }
  }, [lookup])

  // Debounced address lookup
  useEffect(() => {
    if (address.length > 10) {
      const timer = setTimeout(() => {
        handleAddressLookup(address)
      }, 1000)

      return () => clearTimeout(timer)
    } else if (address.length > 5) {
      // Fallback to simple heuristics for short addresses
      const timer = setTimeout(() => {
        const lowerAddr = address.toLowerCase()
        let detected = PROPERTY_TYPES[0]

        if (lowerAddr.includes('apt') || lowerAddr.includes('apartment') || lowerAddr.includes('#') || lowerAddr.includes('unit')) {
          detected = PROPERTY_TYPES[2]
        } else if (lowerAddr.includes('suite') || lowerAddr.includes('office') || lowerAddr.includes('plaza') || lowerAddr.includes('center')) {
          detected = PROPERTY_TYPES[3]
        } else if (lowerAddr.includes('townhouse') || lowerAddr.includes('townhome')) {
          detected = PROPERTY_TYPES[1]
        }

        setPropertyType(detected)
        setPropertyDetected(true)
      }, 800)

      return () => clearTimeout(timer)
    } else {
      setPropertyDetected(false)
    }
  }, [address, handleAddressLookup])

  const cyclePropertyType = () => {
    const currentIndex = PROPERTY_TYPES.findIndex((t) => t.name === propertyType.name)
    const nextIndex = (currentIndex + 1) % PROPERTY_TYPES.length
    setPropertyType(PROPERTY_TYPES[nextIndex])
  }

  const selectHomeSize = (sizeId: string) => {
    setHomeSize(sizeId)
    const sizeData = HOME_SIZE_WINDOWS[sizeId as keyof typeof HOME_SIZE_WINDOWS]
    setSliderMin(sizeData.min)
    setSliderMax(sizeData.max)
    setWindowCount(sizeData.default)
  }

  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId],
    )
  }

  const goToStep = (step: number) => {
    setCurrentStep(step)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = () => {
    const data: QuoteData = {
      address,
      city,
      state,
      zip,
      propertyType: propertyType.name,
      homeSize: homeSize || '',
      windowCount,
      addons: selectedAddons,
      totalPrice,
      firstName,
      lastName,
      phone,
      email,
      hearAbout,
    }

    onSubmit?.(data)
    setIsSuccess(true)
  }

  const canProceedStep1 = propertyDetected
  const canProceedStep2 = homeSize !== null

  const progressWidth = isSuccess ? 100 : ((currentStep - 1) / 3) * 100

  return (
    <div className="min-h-screen bg-[#FEFCF9]">
      {/* Background pattern */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(230, 126, 34, 0.03) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(230, 126, 34, 0.05) 0%, transparent 50%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[900px] px-6 py-16">
        {/* Progress Bar */}
        <div className="mb-12">
          <div className="relative flex justify-between">
            {/* Progress line background */}
            <div className="absolute left-[60px] right-[60px] top-5 h-[3px] rounded-full bg-gray-200" />
            {/* Progress line fill */}
            <div
              className="absolute left-[60px] top-5 h-[3px] rounded-full bg-[#E67E22] transition-all duration-500"
              style={{ width: `calc(${progressWidth}% - 60px)` }}
            />

            {[
              { num: 1, label: 'Address' },
              { num: 2, label: 'Home Size' },
              { num: 3, label: 'Your Quote' },
              { num: 4, label: 'Book' },
            ].map((step) => (
              <div key={step.num} className="relative z-10 flex flex-col items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-[3px] text-sm font-semibold transition-all ${
                    currentStep === step.num && !isSuccess
                      ? 'border-[#E67E22] bg-white text-[#E67E22]'
                      : currentStep > step.num || isSuccess
                        ? 'border-[#E67E22] bg-[#E67E22] text-white'
                        : 'border-gray-200 bg-white text-gray-400'
                  }`}
                >
                  {currentStep > step.num || isSuccess ? (
                    <CheckIcon className="h-5 w-5" />
                  ) : (
                    step.num
                  )}
                </div>
                <span
                  className={`mt-3 text-[13px] font-medium transition-all ${
                    currentStep >= step.num || isSuccess ? 'text-gray-900' : 'text-gray-500'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Address */}
        {currentStep === 1 && !isSuccess && (
          <div className="animate-slideUp rounded-2xl bg-white p-12 shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
            <h1 className="font-outfit text-4xl font-bold tracking-tight">Where&apos;s your property?</h1>
            <p className="mt-3 text-[17px] leading-relaxed text-gray-500">
              Enter your address and we&apos;ll instantly identify your property type and estimate your
              windows.
            </p>

            <div className="mt-9">
              <div className="relative">
                <MapPinIcon className="absolute left-[18px] top-1/2 h-5 w-5 -translate-y-1/2 text-[#E67E22]" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Start typing your address..."
                  className="w-full rounded-xl border-2 border-gray-200 bg-white py-4 pl-[52px] pr-5 text-base transition-all placeholder:text-gray-400 focus:border-[#E67E22] focus:outline-none focus:ring-4 focus:ring-[#E67E22]/10"
                />
              </div>
            </div>

            {propertyDetected && (
              <>
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="w-full rounded-xl border-2 border-gray-200 bg-white px-5 py-4 text-base transition-all placeholder:text-gray-400 focus:border-[#E67E22] focus:outline-none focus:ring-4 focus:ring-[#E67E22]/10"
                  />
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="State"
                    className="w-full rounded-xl border-2 border-gray-200 bg-white px-5 py-4 text-base transition-all placeholder:text-gray-400 focus:border-[#E67E22] focus:outline-none focus:ring-4 focus:ring-[#E67E22]/10"
                  />
                </div>
                <div className="mt-4">
                  <input
                    type="text"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    placeholder="ZIP Code"
                    className="w-full rounded-xl border-2 border-gray-200 bg-white px-5 py-4 text-base transition-all placeholder:text-gray-400 focus:border-[#E67E22] focus:outline-none focus:ring-4 focus:ring-[#E67E22]/10"
                  />
                </div>

                <div className="mt-6 flex animate-fadeIn items-center gap-4 rounded-xl border-2 border-[#E67E22]/20 bg-gradient-to-br from-[#FFF9F0] to-[#FFF5E6] px-6 py-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">
                    {isLookingUp ? (
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#E67E22] border-t-transparent" />
                    ) : (
                      propertyType.icon
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="text-[13px] text-gray-500">
                      {isLookingUp ? 'Looking up property...' : 'Detected property type'}
                    </div>
                    <div className="text-[17px] font-semibold">{propertyType.name}</div>
                    {sqft && !isLookingUp && (
                      <div className="mt-1 text-[13px] text-[#E67E22]">
                        {sqft.toLocaleString()} sq ft · ~{windowCount} windows
                        {lookupConfidence === 'high' && (
                          <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-[11px] text-green-700">
                            Verified
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={cyclePropertyType}
                    className="text-sm font-medium text-[#E67E22] transition-all hover:underline"
                  >
                    Change
                  </button>
                </div>
              </>
            )}

            <div className="mt-8 flex gap-4">
              <button
                onClick={() => goToStep(2)}
                disabled={!canProceedStep1}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E67E22] px-8 py-4 text-base font-semibold text-white transition-all hover:bg-[#D35400] hover:shadow-lg hover:shadow-[#E67E22]/40 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#E67E22] disabled:hover:shadow-none"
              >
                Continue
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Home Size */}
        {currentStep === 2 && !isSuccess && (
          <div className="animate-slideUp rounded-2xl bg-white p-12 shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
            <h1 className="font-outfit text-4xl font-bold tracking-tight">What size is your home?</h1>
            <p className="mt-3 text-[17px] leading-relaxed text-gray-500">
              Select the closest match. We&apos;ll estimate your windows based on typical homes in your
              area.
            </p>

            <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {HOME_SIZES.map((size) => (
                <button
                  key={size.id}
                  onClick={() => selectHomeSize(size.id)}
                  className={`rounded-[14px] border-2 p-6 text-center transition-all hover:border-[#E67E22] hover:shadow-[0_4px_20px_rgba(0,0,0,0.08)] ${
                    homeSize === size.id
                      ? 'border-[#E67E22] bg-gradient-to-br from-[#FFF9F0] to-[#FFF5E6]'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="text-[32px]">{size.icon}</div>
                  <div className="mt-3 text-base font-semibold">{size.name}</div>
                  <div className="mt-1 text-[13px] text-gray-500">{size.sqft}</div>
                  <div className="mt-2 text-[13px] font-medium text-[#E67E22]">{size.windows}</div>
                </button>
              ))}
            </div>

            {homeSize && (
              <div className="mt-7 rounded-[14px] bg-[#f5f2ed] p-7">
                <div className="flex items-center justify-between">
                  <span className="text-base font-semibold">Fine-tune your window count</span>
                  <span className="font-outfit text-[28px] font-bold text-[#E67E22]">
                    {windowCount}
                  </span>
                </div>
                <input
                  type="range"
                  min={sliderMin}
                  max={sliderMax}
                  value={windowCount}
                  onChange={(e) => setWindowCount(parseInt(e.target.value))}
                  className="mt-5 h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-300 accent-[#E67E22] [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#E67E22] [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-[#E67E22]/40"
                />
                <div className="mt-2 flex justify-between text-xs text-gray-500">
                  <span>{sliderMin} windows</span>
                  <span>{sliderMax}+ windows</span>
                </div>
              </div>
            )}

            <div className="mt-8 flex gap-4">
              <button
                onClick={() => goToStep(1)}
                className="flex items-center gap-2 rounded-xl border-2 border-gray-200 bg-transparent px-8 py-4 text-base font-semibold text-gray-500 transition-all hover:border-gray-300 hover:text-gray-900"
              >
                <ChevronLeftIcon className="h-5 w-5" />
                Back
              </button>
              <button
                onClick={() => goToStep(3)}
                disabled={!canProceedStep2}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E67E22] px-8 py-4 text-base font-semibold text-white transition-all hover:bg-[#D35400] hover:shadow-lg hover:shadow-[#E67E22]/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                See My Quote
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Quote */}
        {currentStep === 3 && !isSuccess && (
          <div className="animate-slideUp rounded-2xl bg-white p-12 shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
            <h1 className="font-outfit text-4xl font-bold tracking-tight">Your Instant Quote</h1>
            <p className="mt-3 text-[17px] leading-relaxed text-gray-500">
              Based on <span className="font-medium text-gray-900">{windowCount}</span> windows at{' '}
              <span className="font-medium text-gray-900">{address || 'your property'}</span>
            </p>

            <div className="relative mt-8 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a1a1a] to-[#2d2d2d] px-10 py-10 text-center text-white">
              <div
                className="absolute -left-1/2 -top-1/2 h-[200%] w-[200%] animate-pulse"
                style={{
                  background: 'radial-gradient(circle, rgba(230, 126, 34, 0.15) 0%, transparent 60%)',
                }}
              />
              <div className="relative">
                <div className="text-sm uppercase tracking-[2px] opacity-70">Estimated Total</div>
                <div className="font-outfit mt-3 text-6xl font-bold">
                  <sup className="mr-1 align-super text-3xl">$</sup>
                  {totalPrice}
                </div>
                <div className="mt-5 text-sm opacity-80">
                  {windowCount} windows × ${PRICE_PER_WINDOW}
                  {addonsTotal > 0 && ` + $${addonsTotal} add-ons`}
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-semibold">Add extra services</h3>
              <div className="mt-4 space-y-3">
                {ADDONS.map((addon) => (
                  <button
                    key={addon.id}
                    onClick={() => toggleAddon(addon.id)}
                    className={`flex w-full items-center justify-between rounded-xl border-2 px-5 py-4 transition-all ${
                      selectedAddons.includes(addon.id)
                        ? 'border-[#E67E22] bg-[#E67E22]/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-[22px] w-[22px] items-center justify-center rounded-md border-2 transition-all ${
                          selectedAddons.includes(addon.id)
                            ? 'border-[#E67E22] bg-[#E67E22]'
                            : 'border-gray-300'
                        }`}
                      >
                        {selectedAddons.includes(addon.id) && (
                          <CheckIcon className="h-3.5 w-3.5 text-white" />
                        )}
                      </div>
                      <span className="font-medium">{addon.name}</span>
                    </div>
                    <span className="font-semibold text-[#E67E22]">+${addon.price}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 flex gap-4">
              <button
                onClick={() => goToStep(2)}
                className="flex items-center gap-2 rounded-xl border-2 border-gray-200 bg-transparent px-8 py-4 text-base font-semibold text-gray-500 transition-all hover:border-gray-300 hover:text-gray-900"
              >
                <ChevronLeftIcon className="h-5 w-5" />
                Adjust
              </button>
              <button
                onClick={() => goToStep(4)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E67E22] px-8 py-4 text-base font-semibold text-white transition-all hover:bg-[#D35400] hover:shadow-lg hover:shadow-[#E67E22]/40"
              >
                Book This Quote
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Contact */}
        {currentStep === 4 && !isSuccess && (
          <div className="animate-slideUp rounded-2xl bg-white p-12 shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
            <h1 className="font-outfit text-4xl font-bold tracking-tight">Almost there!</h1>
            <p className="mt-3 text-[17px] leading-relaxed text-gray-500">
              Enter your contact details and we&apos;ll reach out to confirm your appointment.
            </p>

            <div className="relative mt-8 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a1a1a] to-[#2d2d2d] px-10 py-6 text-center text-white">
              <div className="relative">
                <div className="text-sm uppercase tracking-[2px] opacity-70">Your Quote</div>
                <div className="font-outfit mt-2 text-5xl font-bold">
                  <sup className="mr-1 align-super text-2xl">$</sup>
                  {totalPrice}
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First Name"
                className="w-full rounded-xl border-2 border-gray-200 bg-white px-5 py-4 text-base transition-all placeholder:text-gray-400 focus:border-[#E67E22] focus:outline-none focus:ring-4 focus:ring-[#E67E22]/10"
              />
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last Name"
                className="w-full rounded-xl border-2 border-gray-200 bg-white px-5 py-4 text-base transition-all placeholder:text-gray-400 focus:border-[#E67E22] focus:outline-none focus:ring-4 focus:ring-[#E67E22]/10"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number"
                className="w-full rounded-xl border-2 border-gray-200 bg-white px-5 py-4 text-base transition-all placeholder:text-gray-400 focus:border-[#E67E22] focus:outline-none focus:ring-4 focus:ring-[#E67E22]/10"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full rounded-xl border-2 border-gray-200 bg-white px-5 py-4 text-base transition-all placeholder:text-gray-400 focus:border-[#E67E22] focus:outline-none focus:ring-4 focus:ring-[#E67E22]/10"
              />
            </div>

            <div className="mt-4">
              <select
                value={hearAbout}
                onChange={(e) => setHearAbout(e.target.value)}
                className="w-full rounded-xl border-2 border-gray-200 bg-white px-5 py-4 text-base transition-all focus:border-[#E67E22] focus:outline-none focus:ring-4 focus:ring-[#E67E22]/10"
              >
                <option value="">How did you hear about us?</option>
                {REFERRAL_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-8 flex gap-4">
              <button
                onClick={() => goToStep(3)}
                className="flex items-center gap-2 rounded-xl border-2 border-gray-200 bg-transparent px-8 py-4 text-base font-semibold text-gray-500 transition-all hover:border-gray-300 hover:text-gray-900"
              >
                <ChevronLeftIcon className="h-5 w-5" />
                Back
              </button>
              <button
                onClick={handleSubmit}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E67E22] px-8 py-4 text-base font-semibold text-white transition-all hover:bg-[#D35400] hover:shadow-lg hover:shadow-[#E67E22]/40"
              >
                Get My Quote
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {/* Success */}
        {isSuccess && (
          <div className="animate-slideUp rounded-2xl bg-white p-16 text-center shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
            <div className="mx-auto flex h-20 w-20 animate-scaleIn items-center justify-center rounded-full bg-gradient-to-br from-[#4CAF50] to-[#45a049]">
              <CheckIcon className="h-10 w-10 text-white" />
            </div>
            <h1 className="font-outfit mt-6 text-[32px] font-bold">You&apos;re all set!</h1>
            <p className="mx-auto mt-3 max-w-[400px] text-[17px] leading-relaxed text-gray-500">
              We&apos;ve received your quote request. A member of our team will reach out within 2 hours
              to confirm your appointment.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
