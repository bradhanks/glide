import Link from 'next/link'
import Image from 'next/image'

const companyLinks = [
  { href: '/about', label: 'About' },
  { href: '/careers', label: 'Careers' },
  { href: '/blog', label: 'Blog' },
  { href: '/nominate-a-home', label: 'Nominate' },
  { href: '/reviews', label: 'Reviews' },
]

const customerLinks = [
  { href: '/services', label: 'Services' },
  { href: '/contact', label: 'Contact Us', extra: '(385) 383-3132' },
  { href: '/faqs', label: 'FAQs' },
]

const legalLinks = [
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms-and-conditions', label: 'Terms of Use' },
]

const locationLinks = [
  { href: '/', label: 'Utah' },
  { href: '/phoenix', label: 'Phoenix' },
  { href: '/st-george', label: 'St. George' },
  { href: '#', label: 'Denver' },
]

const socialLinks = [
  {
    href: 'https://www.instagram.com/glidewindowcleaning/',
    label: 'Instagram',
    icon: 'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b8a665bc8bae0c1fafe0b5_instagram-icon.svg',
  },
  {
    href: 'https://www.facebook.com/glidewindowcleaner/',
    label: 'Facebook',
    icon: 'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b8a6721ddb78a20471dc8e_facebook-icon.svg',
  },
  {
    href: 'https://maps.app.goo.gl/D1PjpfJVTLNFmRf36',
    label: 'Google Maps',
    icon: 'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b8a67c26fac19837c37169_maps-icon.svg',
  },
  {
    href: 'https://www.linkedin.com/company/glide-cleaners/',
    label: 'LinkedIn',
    icon: 'https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b8a68aa49754e35034e43a_linkedin-icon.svg',
  },
]

function FooterLinkGroup({
  title,
  links,
}: {
  title: string
  links: { href: string; label: string; extra?: string }[]
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <ul role="list" className="mt-4 space-y-2">
        {links.map((link) => (
          <li key={link.href + link.label}>
            <Link
              href={link.href}
              className="text-sm text-gray-400 transition hover:text-white"
            >
              {link.label}
            </Link>
            {link.extra && (
              <span className="block text-sm text-gray-400">{link.extra}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="bg-[#12141d]">
      <div className="mx-auto max-w-7xl px-[5%] py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Logo and Social Links */}
          <div>
            <Image
              src="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b88ce20996f4161ab5f6f1_glide-logo.svg"
              alt="Glide Logo"
              width={120}
              height={40}
              className="h-10 w-auto"
            />
            <ul role="list" className="mt-6 flex gap-4">
              {socialLinks.map((social) => (
                <li key={social.href}>
                  <Link
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block transition hover:opacity-80"
                    aria-label={social.label}
                  >
                    <Image
                      src={social.icon}
                      alt={`${social.label} icon`}
                      width={24}
                      height={24}
                      className="h-6 w-6"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Link Groups */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            <FooterLinkGroup title="Company" links={companyLinks} />
            <FooterLinkGroup title="Customer" links={customerLinks} />
            <FooterLinkGroup title="Legal" links={legalLinks} />
            <FooterLinkGroup title="Locations" links={locationLinks} />
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 border-t border-white/10 pt-8">
          <p className="text-sm text-gray-400">
            © {new Date().getFullYear()} Copyright Glide Window Cleaning
          </p>
        </div>
      </div>
    </footer>
  )
}
