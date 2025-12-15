'use client'

import { useState } from 'react'
import Link from 'next/link'

interface QuoteFormProps {
  title?: string
  description?: React.ReactNode
  serviceName?: string
  referralOptions?: string[]
}

const defaultReferralOptions = [
  'Google Search',
  'Facebook',
  'Instagram',
  'Referral from a friend',
  'Nextdoor',
  'Saw a Glide vehicle',
  'Other',
]

export function QuoteForm({
  title = 'Get a free quote',
  description,
  serviceName = 'power washing',
  referralOptions = defaultReferralOptions,
}: QuoteFormProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    referralSource: '',
    smsConsent: false,
    marketingConsent: false,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle form submission
    console.log('Form submitted:', formData)
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const defaultDescription = (
    <>
      Ready to get expert {serviceName}? Call now{' '}
      <Link
        href="tel:3853833132"
        className="font-semibold text-[#1b4870] hover:underline"
      >
        (385) 383-3132
      </Link>{' '}
      or fill out the form to get started.
    </>
  )

  return (
    <section id="form-section" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-2xl px-[5%]">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#1b4870] sm:text-4xl">
            {title}
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            {description || defaultDescription}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          {/* Full Name */}
          <div>
            <label
              htmlFor="fullName"
              className="block text-sm font-medium text-gray-900"
            >
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              placeholder="Full Name"
              required
              value={formData.fullName}
              onChange={handleChange}
              className="mt-2 block w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-[#1b4870] focus:outline-none focus:ring-1 focus:ring-[#1b4870]"
            />
          </div>

          {/* Phone */}
          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-gray-900"
            >
              Phone <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              placeholder="Phone"
              required
              value={formData.phone}
              onChange={handleChange}
              className="mt-2 block w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-[#1b4870] focus:outline-none focus:ring-1 focus:ring-[#1b4870]"
            />
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-900"
            >
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Email"
              required
              value={formData.email}
              onChange={handleChange}
              className="mt-2 block w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-[#1b4870] focus:outline-none focus:ring-1 focus:ring-[#1b4870]"
            />
          </div>

          {/* How did you hear about us */}
          <div>
            <label
              htmlFor="referralSource"
              className="block text-sm font-medium text-gray-900"
            >
              How did you hear about us? <span className="text-red-500">*</span>
            </label>
            <div className="relative mt-2">
              <select
                id="referralSource"
                name="referralSource"
                required
                value={formData.referralSource}
                onChange={handleChange}
                className="block w-full appearance-none rounded-lg border border-gray-300 bg-white px-4 py-3 pr-10 text-gray-900 focus:border-[#1b4870] focus:outline-none focus:ring-1 focus:ring-[#1b4870]"
              >
                <option value="" disabled>
                  Select an option
                </option>
                {referralOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                <svg
                  className="h-5 w-5 text-gray-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* SMS Consent */}
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="smsConsent"
              name="smsConsent"
              checked={formData.smsConsent}
              onChange={handleChange}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-[#1b4870] focus:ring-[#1b4870]"
            />
            <label htmlFor="smsConsent" className="text-sm text-gray-600">
              I consent to receive SMS notifications, alerts from Glide
              Cleaners. Message frequency varies. Message & data rates may
              apply. Text HELP to (385) 383-3132 for help. Reply STOP to
              unsubscribe.
            </label>
          </div>

          {/* Marketing Consent */}
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="marketingConsent"
              name="marketingConsent"
              checked={formData.marketingConsent}
              onChange={handleChange}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-[#1b4870] focus:ring-[#1b4870]"
            />
            <label htmlFor="marketingConsent" className="text-sm text-gray-600">
              By checking this box, I agree to receive occasional marketing
              messages from Glide Cleaners.
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full rounded-lg bg-[#d14124] px-6 py-4 text-base font-semibold text-white transition hover:bg-[#b83920] focus:outline-none focus:ring-2 focus:ring-[#d14124] focus:ring-offset-2"
          >
            Get started →
          </button>
        </form>
      </div>
    </section>
  )
}
