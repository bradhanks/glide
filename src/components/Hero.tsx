import Image from 'next/image'
import Link from 'next/link'

export function Hero() {
  return (
    <section className="bg-[#12141d]">
      <div className="mx-auto max-w-7xl px-[5%]">
        <div className="grid grid-cols-1 gap-8 py-12 lg:grid-cols-12 lg:gap-12 lg:py-0">
          {/* Left Column - Text Content */}
          <div className="flex flex-col justify-center lg:col-span-5 lg:py-20">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              St. George&apos;s Best Window Cleaners
            </h1>
            <p className="mt-6 text-lg text-gray-300">
              New Glide customers get $150 off their first subscription window
              cleaning service.
            </p>
            <Link
              href="/window-cleaning-quote"
              className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-[#42dc2a] px-6 py-3 text-sm font-semibold text-[#12141d] transition hover:bg-[#3bc926]"
            >
              <span>Get started</span>
              <Image
                src="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b89ac12a1d4dc249afd9d5_cta-arrow.svg"
                alt="Arrow"
                width={16}
                height={16}
                className="h-4 w-4"
              />
            </Link>
          </div>

          {/* Right Column - Video */}
          <div className="relative lg:col-span-7">
            <div className="relative aspect-video overflow-hidden rounded-2xl lg:aspect-auto lg:h-full lg:min-h-[500px] lg:rounded-none">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 h-full w-full object-cover"
                poster="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b88e1624498a8176c6790c_home-video-poster-00001.jpg"
              >
                <source
                  src="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b88e1624498a8176c6790c_home-video-transcode.mp4"
                  type="video/mp4"
                />
                <source
                  src="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b88e1624498a8176c6790c_home-video-transcode.webm"
                  type="video/webm"
                />
              </video>
              {/* Google Review Badge */}
              <Link
                href="/reviews"
                className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 shadow-lg backdrop-blur-sm transition hover:bg-white"
              >
                <Image
                  src="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b894ab905a35105394fd21_google-review-icon.png"
                  alt="Google review icon"
                  width={103}
                  height={20}
                  className="h-5 w-auto"
                />
                <span className="text-sm font-semibold text-gray-900">4.8</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
