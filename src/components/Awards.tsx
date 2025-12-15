import Image from 'next/image'

const awards = [
  {
    icon: 'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b89625d0f8359be7fc6588_heart-icon.svg',
    alt: 'Heart icon',
    text: '97% customer satisfaction',
  },
  {
    icon: 'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b896880109719697387cc2_clean-icon.svg',
    alt: 'Clean icon',
    text: 'Over 1 million windows cleaned',
  },
  {
    icon: 'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b8976b677fb9746947e5c0_guarantee-icon.svg',
    alt: 'Guarantee icon',
    text: '7-day Weather Guarantee',
  },
  {
    icon: 'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65ba1424d2e2d0068df4927a_easy-icon.svg',
    alt: 'Easy icon',
    text: 'Convenient subscription service',
  },
]

export function Awards() {
  return (
    <section className="bg-[#1e2028] py-16">
      <div className="mx-auto max-w-7xl px-[5%]">
        <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Why Glide?
        </h2>
        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {awards.map((award) => (
            <div
              key={award.text}
              className="flex flex-col items-center text-center"
            >
              <Image
                src={award.icon}
                alt={award.alt}
                width={60}
                height={60}
                className="h-14 w-auto"
              />
              <p className="mt-4 text-lg font-medium text-white">{award.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
