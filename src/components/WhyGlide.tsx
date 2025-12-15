import Image from 'next/image'

interface WhyGlideProps {
  title: string
  description: React.ReactNode
  image: string
  imageAlt: string
}

export function WhyGlide({ title, description, image, imageAlt }: WhyGlideProps) {
  return (
    <section className="bg-[#1e2028] py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-[5%] text-center">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {title}
        </h2>
        <div className="mt-6 text-lg leading-relaxed text-gray-300">
          {description}
        </div>
        <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-2xl">
          <Image
            src={image}
            alt={imageAlt}
            fill
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}

// Example usage with pressure washing content
export function WhyGlidePressureWash() {
  return (
    <WhyGlide
      title="Why Glide stands out from the rest"
      description={
        <>
          <p>
            At Glide Cleaners, we understand that some surfaces require extra
            care during pressure washing. Many home and business owners try to
            tackle DIY pressure washing projects and end up causing costly
            repairs due to damage to delicate building materials like wood,
            stucco, and roofing systems.
          </p>
          <p className="mt-4">
            Our pressure washing services in Salt Lake City are available for
            both residential and commercial clients. Whether you need a one-time
            deep clean or routine maintenance for your driveways, sidewalks,
            siding, or brick, we have you covered.
          </p>
        </>
      }
      image="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65ba259325713b605fc809d0_glide-truck-photo.jpg"
      imageAlt="Glide truck"
    />
  )
}
