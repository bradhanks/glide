'use client'

import { useEffect, useState } from 'react'
import { MapPinIcon, ChevronRightIcon, ChevronLeftIcon, CheckIcon } from '@heroicons/react/20/solid'
import { useAddressLookup } from '@/hooks/useAddressLookup'
import { useSearchParams } from 'next/navigation'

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
  initialAddress?: string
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

export function QuoteCalculator({ onSubmit, initialAddress }: QuoteCalculatorProps) {
  const searchParams = useSearchParams()
  const [currentStep, setCurrentStep] = useState(1)
  const [address, setAddress] = useState(initialAddress ?? '')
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
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([])
  const DEMO_SUGGESTIONS = [
    '8195 N 9550 W, Lehi, UT 84043',
    '8197 N 9550 W, Lehi, UT 84043',
    '8193 N 9550 W, Lehi, UT 84043',
    '8195 N 9552 W, Lehi, UT 84043',
    '8195 N 9548 W, Lehi, UT 84043',
    '8199 N 9550 W, Lehi, UT 84043',
    '8189 N 9550 W, Lehi, UT 84043',
    '8201 N 9550 W, Lehi, UT 84043',
    '8195 N 9560 W, Lehi, UT 84043',
    '8195 N 9540 W, Lehi, UT 84043',
    '8195 N 9550 W, Lehi, UT',
    '8195 N 9550 W, Lehi',
  ]
  const [showEditFields, setShowEditFields] = useState(false)
  const [showAIAssistant, setShowAIAssistant] = useState(false)
  const [isRequestingQuote, setIsRequestingQuote] = useState(false)
  const [verificationPending, setVerificationPending] = useState(false)
  const [verificationError, setVerificationError] = useState<string | null>(null)

  // Property lookup hook
  const { isLookingUp } = useAddressLookup({
    address,
    propertyTypes: PROPERTY_TYPES,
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
  })

  // Prefill address from query string if provided (e.g., ?address=123 Main St)
  useEffect(() => {
    const prefill = searchParams.get('address') || searchParams.get('addr')
    if (prefill && !address) {
      setAddress(prefill)
    }
  }, [address, searchParams])

  // Simple local suggestions (demo) to mimic Google-style dropdown
  const handleAddressChange = (value: string) => {
    setAddress(value)
    if (value.trim().length < 2) {
      setFilteredSuggestions([])
      return
    }
    const query = value.toLowerCase()
    const matches = DEMO_SUGGESTIONS.filter((s) => s.toLowerCase().includes(query)).slice(0, 6)
    setFilteredSuggestions(matches)
  }

  const applySuggestion = (value: string) => {
    setAddress(value)
    setFilteredSuggestions([])
  }

  const requestQuote = async () => {
    setVerificationError(null)
    setIsRequestingQuote(true)
    setVerificationPending(true)

    try {
      const res = await fetch('/api/quote/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          address,
          turnstileToken: 'demo-turnstile-token',
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to request quote')
      }

      if (data?.token) {
        const verifyRes = await fetch('/api/quote/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: data.token }),
        })
        const verifyData = await verifyRes.json()
        if (!verifyRes.ok || !verifyData.verified) {
          throw new Error(verifyData.error || 'Verification failed')
        }
      }

      setVerificationPending(false)
      goToStep(3)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong'
      setVerificationError(message)
      setVerificationPending(false)
    } finally {
      setIsRequestingQuote(false)
    }
  }

  // Calculate prices
  const basePrice = windowCount * PRICE_PER_WINDOW
  const addonsTotal = selectedAddons.reduce((sum, addonId) => {
    const addon = ADDONS.find((a) => a.id === addonId)
    return sum + (addon?.price || 0)
  }, 0)
  const totalPrice = basePrice + addonsTotal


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
  const canProceedStep2 = firstName && lastName && email && phone
  const totalSteps = 3
  const progressWidth = isSuccess ? 100 : ((currentStep - 1) / (totalSteps - 1)) * 100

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

      {/* Floating "I Can't Wait" Button */}
      <button
        onClick={() => setShowAIAssistant(true)}
        className="fixed bottom-8 right-8 z-50 flex items-center gap-3 rounded-full bg-[#E67E22] px-6 py-4 text-base font-semibold text-white shadow-2xl transition-all hover:bg-[#D35400] hover:shadow-[#E67E22]/40 hover:scale-105"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
        I Can&apos;t Wait
      </button>

      {/* AI Assistant Modal */}
      {showAIAssistant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="relative w-full max-w-md animate-slideUp rounded-2xl bg-white p-8 shadow-2xl">
            <button
              onClick={() => setShowAIAssistant(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#E67E22] to-[#D35400]">
                <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>

              <h2 className="font-outfit mt-6 text-2xl font-bold">Talk to Our AI Assistant</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-gray-600">
                Get instant answers to your questions about our services, pricing, or scheduling.
              </p>

              <a
                href="tel:+18015551234"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#E67E22] px-8 py-4 text-base font-semibold text-white transition-all hover:bg-[#D35400] hover:shadow-lg"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                Call Now: (801) 555-1234
              </a>

              <p className="mt-4 text-xs text-gray-500">Available 24/7 • AI-powered assistance</p>
            </div>
          </div>
        </div>
      )}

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
              { num: 2, label: 'Contact' },
              { num: 3, label: 'Your Quote' },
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
                  onChange={(e) => handleAddressChange(e.target.value)}
                  placeholder="Start typing your address..."
                  className="w-full rounded-xl border-2 border-gray-200 bg-white py-4 pl-[52px] pr-5 text-base transition-all placeholder:text-gray-400 focus:border-[#E67E22] focus:outline-none focus:ring-4 focus:ring-[#E67E22]/10"
                />
                {filteredSuggestions.length > 0 && (
                  <ul className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                    {filteredSuggestions.map((s) => (
                      <li key={s}>
                        <button
                          type="button"
                          onClick={() => applySuggestion(s)}
                          className="flex w-full items-start px-4 py-3 text-left text-sm hover:bg-[#FFF5E6]"
                        >
                          {s}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {propertyDetected && (
              <div className="mt-6 flex animate-fadeIn flex-col gap-3 rounded-xl border-2 border-[#E67E22]/20 bg-gradient-to-br from-[#FFF9F0] to-[#FFF5E6] px-6 py-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">
                    {isLookingUp ? (
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#E67E22] border-t-transparent" />
                    ) : (
                      propertyType.icon
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="text-[13px] text-gray-500">
                      {isLookingUp ? 'Looking up property...' : 'Detected property'}
                    </div>
                    <div className="text-[17px] font-semibold">{propertyType.name}</div>
                    {!isLookingUp && (city || state || zip) && (
                      <div className="text-[13px] text-gray-600">
                        {[city, state, zip].filter(Boolean).join(', ')}
                      </div>
                    )}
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
                    onClick={() => setShowEditFields((prev) => !prev)}
                    className="text-sm font-medium text-[#E67E22] transition-all hover:underline"
                  >
                    {showEditFields ? 'Close' : 'Change'}
                  </button>
                </div>

                {showEditFields && (
                  <div className="mt-4 space-y-6">
                    {/* Property Details */}
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                      <label className="text-sm font-medium text-gray-700">
                        City
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#E67E22] focus:outline-none focus:ring-2 focus:ring-[#E67E22]/20"
                        />
                      </label>
                      <label className="text-sm font-medium text-gray-700">
                        State
                        <input
                          type="text"
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#E67E22] focus:outline-none focus:ring-2 focus:ring-[#E67E22]/20"
                        />
                      </label>
                      <label className="text-sm font-medium text-gray-700">
                        ZIP
                        <input
                          type="text"
                          value={zip}
                          onChange={(e) => setZip(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#E67E22] focus:outline-none focus:ring-2 focus:ring-[#E67E22]/20"
                        />
                      </label>
                      <label className="text-sm font-medium text-gray-700">
                        Sq Ft
                        <input
                          type="number"
                          value={sqft ?? ''}
                          onChange={(e) => setSqft(e.target.value ? Number(e.target.value) : null)}
                          className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#E67E22] focus:outline-none focus:ring-2 focus:ring-[#E67E22]/20"
                        />
                      </label>
                      <label className="text-sm font-medium text-gray-700">
                        Property Type
                        <select
                          value={propertyType.name}
                          onChange={(e) => {
                            const found = PROPERTY_TYPES.find((p) => p.name === e.target.value) || PROPERTY_TYPES[0]
                            setPropertyType(found)
                          }}
                          className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#E67E22] focus:outline-none focus:ring-2 focus:ring-[#E67E22]/20"
                        >
                          {PROPERTY_TYPES.map((p) => (
                            <option key={p.name} value={p.name}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    {/* Home Size Selection */}
                    <div>
                      <h3 className="mb-3 text-sm font-semibold text-gray-900">Home Size</h3>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {HOME_SIZES.map((size) => (
                          <button
                            key={size.id}
                            onClick={() => selectHomeSize(size.id)}
                            className={`rounded-lg border-2 p-4 text-center transition-all hover:border-[#E67E22] ${
                              homeSize === size.id
                                ? 'border-[#E67E22] bg-gradient-to-br from-[#FFF9F0] to-[#FFF5E6]'
                                : 'border-gray-200 bg-white'
                            }`}
                          >
                            <div className="text-[24px]">{size.icon}</div>
                            <div className="mt-2 text-sm font-semibold">{size.name}</div>
                            <div className="mt-1 text-[11px] text-gray-500">{size.sqft}</div>
                            <div className="mt-1 text-[11px] font-medium text-[#E67E22]">{size.windows}</div>
                          </button>
                        ))}
                      </div>

                      {homeSize && (
                        <div className="mt-4 rounded-lg bg-[#f5f2ed] p-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold">Fine-tune window count</span>
                            <span className="font-outfit text-[24px] font-bold text-[#E67E22]">{windowCount}</span>
                          </div>
                          <input
                            type="range"
                            min={sliderMin}
                            max={sliderMax}
                            value={windowCount}
                            onChange={(e) => setWindowCount(parseInt(e.target.value))}
                            className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-300 accent-[#E67E22]"
                          />
                          <div className="mt-1 flex justify-between text-[10px] text-gray-500">
                            <span>{sliderMin} windows</span>
                            <span>{sliderMax}+ windows</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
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

        {/* Step 2: Contact Information */}
        {currentStep === 2 && !isSuccess && (
          <div className="animate-slideUp rounded-2xl bg-white p-12 shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
            <h1 className="font-outfit text-4xl font-bold tracking-tight">Your Contact Info</h1>
            <p className="mt-3 text-[17px] leading-relaxed text-gray-500">
              We&apos;ll use this to send you your personalized quote.
            </p>

            <div className="mt-8">
              <div className="grid grid-cols-2 gap-4">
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
            </div>

            <div className="mt-8 flex gap-4">
              <button
                onClick={() => goToStep(1)}
                className="flex items-center gap-2 rounded-xl border-2 border-gray-200 bg-transparent px-8 py-4 text-base font-semibold text-gray-500 transition-all hover:border-gray-300 hover:text-gray-900"
              >
                <ChevronLeftIcon className="h-5 w-5" />
                Back
              </button>
              <button
                onClick={requestQuote}
                disabled={isRequestingQuote || !canProceedStep2}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E67E22] px-8 py-4 text-base font-semibold text-white transition-all hover:bg-[#D35400] hover:shadow-lg hover:shadow-[#E67E22]/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRequestingQuote ? 'Verifying...' : 'See My Quote'}
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>

            {verificationPending && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Check your email to verify. (Demo: auto-verifying...)
              </div>
            )}
            {verificationError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {verificationError}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Your Quote + Scheduling */}
        {currentStep === 3 && (
          <div className="animate-slideUp rounded-2xl bg-white p-12 shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
            {!isSuccess ? (
              <>
                <h1 className="font-outfit text-4xl font-bold tracking-tight">Your Quote</h1>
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

                {/* Scheduling */}
                <div className="mt-8">
                  <h3 className="mb-4 text-lg font-semibold">Schedule Your Service</h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <input
                      type="date"
                      className="w-full rounded-xl border-2 border-gray-200 bg-white px-5 py-4 text-base transition-all focus:border-[#E67E22] focus:outline-none focus:ring-4 focus:ring-[#E67E22]/10"
                      min={new Date().toISOString().split('T')[0]}
                    />
                    <select className="w-full rounded-xl border-2 border-gray-200 bg-white px-5 py-4 text-base transition-all focus:border-[#E67E22] focus:outline-none focus:ring-4 focus:ring-[#E67E22]/10">
                      <option value="">Select time</option>
                      <option value="morning">Morning (8am - 12pm)</option>
                      <option value="afternoon">Afternoon (12pm - 5pm)</option>
                      <option value="flexible">Flexible</option>
                    </select>
                  </div>

                  <div className="mt-4">
                    <textarea
                      placeholder="Any special notes or requests? (optional)"
                      rows={3}
                      className="w-full rounded-xl border-2 border-gray-200 bg-white px-5 py-4 text-base transition-all placeholder:text-gray-400 focus:border-[#E67E22] focus:outline-none focus:ring-4 focus:ring-[#E67E22]/10"
                    />
                  </div>
                </div>

                <div className="mt-8 flex gap-4">
                  <button
                    onClick={() => goToStep(2)}
                    className="flex items-center gap-2 rounded-xl border-2 border-gray-200 bg-transparent px-8 py-4 text-base font-semibold text-gray-500 transition-all hover:border-gray-300 hover:text-gray-900"
                  >
                    <ChevronLeftIcon className="h-5 w-5" />
                    Back
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E67E22] px-8 py-4 text-base font-semibold text-white transition-all hover:bg-[#D35400] hover:shadow-lg hover:shadow-[#E67E22]/40"
                  >
                    Confirm Booking
                    <ChevronRightIcon className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Inline Success/Confirmation */}
                <div className="mx-auto flex h-20 w-20 animate-scaleIn items-center justify-center rounded-full bg-gradient-to-br from-[#4CAF50] to-[#45a049]">
                  <CheckIcon className="h-10 w-10 text-white" />
                </div>
                <h1 className="font-outfit mt-6 text-center text-[32px] font-bold">
                  You&apos;re all set!
                </h1>
                <p className="mx-auto mt-3 max-w-[400px] text-center text-[17px] leading-relaxed text-gray-500">
                  We&apos;ve received your quote request. A member of our team will reach out within 2 hours
                  to confirm your appointment.
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
