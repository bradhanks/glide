import Image from 'next/image'
import Link from 'next/link'

interface StorytellingStepData {
  title: string
  description: React.ReactNode
  backgroundImage: string
}

interface StorytellingStepProps extends StorytellingStepData {
  ctaText?: string
  ctaHref?: string
  imagePosition?: 'left' | 'right'
}

interface StorytellingProps {
  steps: StorytellingStepData[]
  ctaText?: string
  ctaHref?: string
}

export function Storytelling({
  steps,
  ctaText = 'Get started',
  ctaHref = '#form-section',
}: StorytellingProps) {
  return (
    <div>
      {steps.map((step, index) => (
        <StorytellingStep
          key={index}
          {...step}
          ctaText={ctaText}
          ctaHref={ctaHref}
          imagePosition={index % 2 === 0 ? 'right' : 'left'}
        />
      ))}
    </div>
  )
}

export function StorytellingStep({
  title,
  description,
  backgroundImage,
  ctaText = 'Get started',
  ctaHref = '#form-section',
  imagePosition = 'right',
}: StorytellingStepProps) {
  const contentOrder = imagePosition === 'right' ? 'order-1' : 'order-2'
  const imageOrder = imagePosition === 'right' ? 'order-2' : 'order-1'

  return (
    <section className="bg-[#12141d]">
      <div className="grid min-h-[500px] grid-cols-1 lg:grid-cols-2">
        {/* Text Content */}
        <div
          className={`flex flex-col justify-center px-[5%] py-16 lg:py-24 ${contentOrder}`}
        >
          <div className="mx-auto max-w-xl">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {title}
            </h2>
            <div className="mt-6 text-lg leading-relaxed text-gray-300">
              {description}
            </div>
            <Link
              href={ctaHref}
              className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-[#42dc2a] px-6 py-3 text-sm font-semibold text-[#12141d] transition hover:bg-[#3bc926]"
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

        {/* Background Image */}
        <div
          className={`relative min-h-[300px] lg:min-h-full ${imageOrder}`}
        >
          <Image
            src={backgroundImage}
            alt=""
            fill
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}

// Example usage with pressure washing content
export function StorytellingPressureWash() {
  const steps = [
    {
      title: "Utah's premiere pressure & soft washing",
      description: (
        <>
          <p>
            When it comes to rejuvenating and reviving the hardscapes and
            exteriors of your home or business, nothing beats a comprehensive
            and skilled pressure wash.
          </p>
          <p className="mt-4">
            Embrace excellence by choosing the proficient team at Glide Cleaners
            for a fast and cost-effective pressure washing in Utah today!
          </p>
        </>
      ),
      backgroundImage:
        'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65ba1e6f55fb7325c32d73b3_pressure-washing-hero.jpg',
    },
    {
      title: 'Salt Lake City pressure washing services',
      description: (
        <>
          <p>
            <strong>Hard Water Removal</strong> - Safely removes hard water
            stains from delicate building materials such as wood, stucco, and
            roofing systems.
          </p>
          <p className="mt-4">
            <strong>Driveway and Parking Lot Cleaning</strong> - Eliminate dirt,
            grime, and tough stains from driveways and walkways.
          </p>
          <p className="mt-4">
            <strong>Siding and Brick Cleaning</strong> - Tackles dirt, grime,
            mildew, and other hazardous materials on siding, extending their
            lifespan.
          </p>
        </>
      ),
      backgroundImage:
        'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65ba1e6f55fb7325c32d73b3_pressure-washing-hero.jpg',
    },
    {
      title: 'Expert Hard Water Removal',
      description: (
        <p>
          For tasks such as hard water removal on wood and other delicate
          materials, we utilize a unique soft washing process. This method
          combines strong, yet environmentally safe, cleaners and low water
          pressure to penetrate the materials without causing damage to your
          property&apos;s surfaces or landscaping. This specialized approach
          ensures thorough cleaning without compromising the integrity of your
          home or business.
        </p>
      ),
      backgroundImage:
        'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65ba1e6f55fb7325c32d73b3_pressure-washing-hero.jpg',
    },
  ]

  return <Storytelling steps={steps} />
}
