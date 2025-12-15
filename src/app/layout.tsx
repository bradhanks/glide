import { type Metadata } from 'next'
import { Inter, Lexend, Outfit } from 'next/font/google'
import clsx from 'clsx'

import '@/styles/tailwind.css'

export const metadata: Metadata = {
  title: {
    template: '%s - Glide Window Cleaning',
    default: 'Glide Window Cleaning - Professional Window Cleaning Services',
  },
  description:
    'Professional window cleaning services in Utah. Get a free quote today!',
}

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

const lexend = Lexend({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-lexend',
})

const outfit = Outfit({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-outfit',
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={clsx(
        'h-full scroll-smooth bg-white antialiased',
        inter.variable,
        lexend.variable,
        outfit.variable,
      )}
    >
       <head>
        <link
          href="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/63a2421f0a677e99405c64f3_Untitled%20design%20(1).png"
          rel="shortcut icon"
          type="image/x-icon"
        />
        <link
          href="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/678ffab63c75df94333233c7_Glide%20Logo%20Webclip.png"
          rel="apple-touch-icon"
        />
      </head>
      <body className="flex h-full flex-col">{children}</body>
    </html>
  )
}
