'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/20/solid'

interface Step {
  image: string
  imageAlt: string
  description: React.ReactNode
  stepIcon: string
}

interface ThreeStepsProps {
  title: string
  steps: Step[]
  ctaText?: string
  ctaHref?: string
}

const stepIcons = [
  'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b9cee68f0dd4261bb43a38_steps-1.svg',
  'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b9cf1304b5e169c9ecf3b9_steps-2.svg',
  'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b9cf1df3805ab420e3a658_steps-3.svg',
]

export function ThreeSteps({
  title,
  steps,
  ctaText = 'Get started',
  ctaHref = '#form-section',
}: ThreeStepsProps) {
  const [currentSlide, setCurrentSlide] = useState(0)

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % steps.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + steps.length) % steps.length)
  }

  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-[5%]">
        <h2 className="text-center text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          {title}
        </h2>

        {/* Desktop: Show all steps */}
        <div className="mt-12 hidden gap-8 lg:grid lg:grid-cols-3">
          {steps.map((step, index) => (
            <StepCard key={index} step={step} />
          ))}
        </div>

        {/* Mobile: Slider */}
        <div className="mt-12 lg:hidden">
          <div className="relative overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {steps.map((step, index) => (
                <div key={index} className="w-full flex-shrink-0 px-2">
                  <StepCard step={step} />
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Arrows */}
          <div className="mt-6 flex justify-center gap-4">
            <button
              onClick={prevSlide}
              className="rounded-full bg-gray-100 p-2 text-gray-600 transition hover:bg-gray-200"
              aria-label="Previous step"
            >
              <ChevronLeftIcon className="h-6 w-6" />
            </button>
            <button
              onClick={nextSlide}
              className="rounded-full bg-gray-100 p-2 text-gray-600 transition hover:bg-gray-200"
              aria-label="Next step"
            >
              <ChevronRightIcon className="h-6 w-6" />
            </button>
          </div>

          {/* Dots */}
          <div className="mt-4 flex justify-center gap-2">
            {steps.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`h-2 w-2 rounded-full transition ${
                  currentSlide === index ? 'bg-gray-900' : 'bg-gray-300'
                }`}
                aria-label={`Go to step ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* CTA Button */}
        <div className="mt-12 flex justify-center">
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 rounded-full bg-[#42dc2a] px-6 py-3 text-sm font-semibold text-[#12141d] transition hover:bg-[#3bc926]"
          >
            <span>{ctaText}</span>
            <Image
              src="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b89ac12a1d4dc249afd9d5_cta-arrow.svg"
              alt="Arrow"
              width={16}
              height={16}
              className="h-4 w-4"
            />
          </Link>
        </div>
      </div>
    </section>
  )
}

function StepCard({ step }: { step: Step }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
        <Image
          src={step.image}
          alt={step.imageAlt}
          fill
          className="object-cover"
        />
      </div>
      <p className="mt-4 text-lg text-gray-700">{step.description}</p>
      <Image
        src={step.stepIcon}
        alt={`Step indicator`}
        width={60}
        height={60}
        className="mt-4 h-12 w-auto"
      />
    </div>
  )
}

// Example usage with pressure washing content
export function PressureWashSteps() {
  const steps: Step[] = [
    {
      image:
        'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b9b6453e57a30b922d7338_call-step-1.jpg',
      imageAlt: 'Call Expert',
      description: (
        <>
          Call us at{' '}
          <Link
            href="tel:3853833132"
            className="font-semibold text-[#12141d] hover:underline"
          >
            (385) 383-3132
          </Link>{' '}
          for a free quote tailored to your property.
        </>
      ),
      stepIcon: stepIcons[0],
    },
    {
      image:
        'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b9b659c239f5553badefc1_schedule-step-2.jpg',
      imageAlt: 'Glide service car',
      description:
        'Schedule your service with our professionally-trained technicians.',
      stepIcon: stepIcons[1],
    },
    {
      image:
        'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/64f8b0e5cb03881bbfdcc33a_087e5a30e53b4aeab2e5fbac7a7d2571_Glide%20Cleaners_4-min%20%281%29.avif',
      imageAlt: 'Clean driveway',
      description: 'Sit back and enjoy your perfect walls or driveways.',
      stepIcon: stepIcons[2],
    },
  ]

  return <ThreeSteps title="Pressure wash in 3 steps" steps={steps} />
}
