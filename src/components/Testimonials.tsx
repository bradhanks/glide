'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/20/solid'

const testimonials = [
  {
    quote:
      'Parker did a great job on my windows. He went the extra mile climbed over my fence to insure my back windows out done because I forgot to unlock the gate. He was so kind and understanding about the gate. I would highly recommend them for window washing',
    author: 'Kori P.',
    avatar:
      'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b9ae7ebce21f648e5802aa_review-k.svg',
  },
  {
    quote:
      'Great company! Kace, the technician was super friendly and a fast worker. His work was high quality and professional. The company is very communicative and responds quickly to any requests. I would recommend having your windows cleaned by Glide for sure!',
    author: 'Kamren N.',
    avatar:
      'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b9aeb4fca3ab1eaa203b42_review-kamren.svg',
  },
  {
    quote:
      'Bryan did a great job on our windows. I love this company and not having to worry about cleaning windows. I would recommend them to anyone who likes to enjoy the out of doors while inside.',
    author: 'Jerry F.',
    avatar:
      'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b9aef755fb7325c3292de7_review-j.svg',
  },
]

export function Testimonials() {
  const [currentSlide, setCurrentSlide] = useState(0)

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % testimonials.length)
  }

  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + testimonials.length) % testimonials.length,
    )
  }

  return (
    <section id="testimonials" className="bg-[#12141d] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-[5%]">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Testimonials
          </h2>
          <p className="mt-4 text-lg text-gray-400">
            Our customers are Glide&apos;s greatest advocates
          </p>
        </div>

        {/* Slider */}
        <div className="relative mt-12">
          {/* Desktop: Show all cards */}
          <div className="hidden gap-6 lg:grid lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.author} {...testimonial} />
            ))}
          </div>

          {/* Mobile: Single card slider */}
          <div className="lg:hidden">
            <div className="relative overflow-hidden">
              <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${currentSlide * 100}%)` }}
              >
                {testimonials.map((testimonial) => (
                  <div
                    key={testimonial.author}
                    className="w-full flex-shrink-0 px-2"
                  >
                    <TestimonialCard {...testimonial} />
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation Arrows */}
            <div className="mt-6 flex justify-center gap-4">
              <button
                onClick={prevSlide}
                className="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
                aria-label="Previous testimonial"
              >
                <ChevronLeftIcon className="h-6 w-6" />
              </button>
              <button
                onClick={nextSlide}
                className="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
                aria-label="Next testimonial"
              >
                <ChevronRightIcon className="h-6 w-6" />
              </button>
            </div>

            {/* Dots */}
            <div className="mt-4 flex justify-center gap-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`h-2 w-2 rounded-full transition ${
                    currentSlide === index ? 'bg-white' : 'bg-white/30'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-lg text-gray-400">
            Experience Glide&apos;s service &amp; care for yourself today. Call
            now.
          </p>
          <Link
            href="tel:3853833132"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3 text-sm font-medium text-white transition hover:bg-white/20"
          >
            <Image
              src="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b8877f37777e39a604e350_phone-icon.svg"
              alt="Phone icon"
              width={20}
              height={20}
              className="h-5 w-5"
            />
            <span>(385) 383-3132</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

function TestimonialCard({
  quote,
  author,
  avatar,
}: {
  quote: string
  author: string
  avatar: string
}) {
  return (
    <div className="rounded-2xl bg-[#1e2028] p-6">
      <Image
        src="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b99313ac5811046c2b8195_stars.svg"
        alt="5 stars"
        width={100}
        height={20}
        className="h-5 w-auto"
      />
      <p className="mt-4 text-gray-300">&ldquo;{quote}&rdquo;</p>
      <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-6">
        <Image
          src={avatar}
          alt={author}
          width={40}
          height={40}
          className="h-10 w-10 rounded-full"
        />
        <span className="font-medium text-white">{author}</span>
      </div>
    </div>
  )
}
